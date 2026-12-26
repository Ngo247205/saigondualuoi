import { mixProjectAudio } from "./audio-mixer";
import { renderFrameStateToCanvas, type DrawableMedia } from "./renderer";
import {
  US_PER_SECOND,
  dimensionsForAspect,
  type ResolutionPreset,
  type VideoProject,
} from "./schema";
import { computeFrameState, getProjectDurationUs } from "./timeline";

export interface ExportCapabilities {
  webCodecsAvailable: boolean;
  mp4Supported: boolean;
  mp4AudioSupported: boolean;
  webmSupported: boolean;
  webmVideoCodec: "vp9" | "vp8" | null;
  webmAudioSupported: boolean;
  recommendedFormat: "mp4" | "webm" | null;
  supports1080p: boolean;
  reasonIfUnavailable: string | null;
}

export interface ExportProgress {
  phase: "preparing" | "encoding_video" | "encoding_audio" | "finalizing";
  currentFrame: number;
  totalFrames: number;
  percent: number;
  elapsedMs: number;
}

export interface ExportOptions {
  preset: ResolutionPreset;
  preferredFormat: "auto" | "mp4" | "webm";
  includeAudio: boolean;
}

export interface ExportResult {
  blob: Blob;
  mimeType: "video/mp4" | "video/webm";
  extension: "mp4" | "webm";
  filename: string;
  width: number;
  height: number;
  fps: number;
  durationUs: number;
  totalFrames: number;
  videoCodec: string;
  audioCodec: string | null;
  byteLength: number;
}

/**
 * Checks real browser WebCodecs + Mediabunny encoder support BEFORE starting render.
 */
export async function probeExportCapabilities(
  width = 720,
  height = 1280,
): Promise<ExportCapabilities> {
  const webCodecsAvailable =
    typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined";

  if (!webCodecsAvailable) {
    return {
      webCodecsAvailable: false,
      mp4Supported: false,
      mp4AudioSupported: false,
      webmSupported: false,
      webmVideoCodec: null,
      webmAudioSupported: false,
      recommendedFormat: null,
      supports1080p: false,
      reasonIfUnavailable:
        "Trình duyệt này chưa bật WebCodecs API (VideoEncoder). Hãy dùng Chrome, Edge hoặc Safari bản mới để xuất video MP4/WebM trực tiếp.",
    };
  }

  const MB = await import("mediabunny");
  const bitrate = width * height >= 1080 * 1920 ? 6_000_000 : 3_200_000;

  const [avc, vp9, vp8, aac, opus, avc1080, vp91080] = await Promise.all([
    MB.canEncodeVideo("avc", { width, height, bitrate }).catch(() => false),
    MB.canEncodeVideo("vp9", { width, height, bitrate }).catch(() => false),
    MB.canEncodeVideo("vp8", { width, height, bitrate }).catch(() => false),
    typeof AudioEncoder !== "undefined"
      ? MB.canEncodeAudio("aac", { sampleRate: 48000, numberOfChannels: 2, bitrate: 128_000 }).catch(() => false)
      : Promise.resolve(false),
    typeof AudioEncoder !== "undefined"
      ? MB.canEncodeAudio("opus", { sampleRate: 48000, numberOfChannels: 2, bitrate: 128_000 }).catch(() => false)
      : Promise.resolve(false),
    MB.canEncodeVideo("avc", { width: 1080, height: 1920, bitrate: 6_000_000 }).catch(() => false),
    MB.canEncodeVideo("vp9", { width: 1080, height: 1920, bitrate: 6_000_000 }).catch(() => false),
  ]);

  const webmVideoCodec: "vp9" | "vp8" | null = vp9 ? "vp9" : vp8 ? "vp8" : null;
  const mp4Supported = Boolean(avc);
  const webmSupported = Boolean(webmVideoCodec);
  const recommendedFormat = mp4Supported ? "mp4" : webmSupported ? "webm" : null;

  return {
    webCodecsAvailable: true,
    mp4Supported,
    mp4AudioSupported: Boolean(aac),
    webmSupported,
    webmVideoCodec,
    webmAudioSupported: Boolean(opus),
    recommendedFormat,
    supports1080p: Boolean(avc1080 || vp91080),
    reasonIfUnavailable: recommendedFormat
      ? null
      : "Thiết bị chưa có bộ mã hóa H.264, VP9 hoặc VP8 khả dụng cho WebCodecs.",
  };
}

function safeFileSlug(name: string): string {
  return (
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "video-studio-export"
  );
}

/**
 * Exports a VideoProject into a real, playable MP4 (H.264/AAC) or WebM (VP9/VP8 + Opus) Blob.
 * Uses the exact same `computeFrameState` + `renderFrameStateToCanvas` compositor as live preview.
 */
export async function exportProjectVideo(
  project: VideoProject,
  assetBlobs: ReadonlyMap<string, Blob>,
  options: ExportOptions,
  onProgress?: (progress: ExportProgress) => void,
  signal?: AbortSignal,
): Promise<ExportResult> {
  const startedAt = performance.now();
  const durationUs = getProjectDurationUs(project);
  if (durationUs <= 0) {
    throw new Error("Timeline đang trống. Hãy thêm ít nhất một cảnh trước khi xuất.");
  }

  const dims = dimensionsForAspect(project.canvas.aspectRatio, options.preset);
  const caps = await probeExportCapabilities(dims.width, dims.height);
  if (!caps.recommendedFormat) {
    throw new Error(
      caps.reasonIfUnavailable || "Thiết bị không hỗ trợ mã hóa video trong trình duyệt.",
    );
  }

  let formatChoice: "mp4" | "webm";
  if (options.preferredFormat === "mp4") {
    if (!caps.mp4Supported) {
      throw new Error("Trình duyệt không hỗ trợ mã hóa MP4 (H.264). Hãy chọn WebM.");
    }
    formatChoice = "mp4";
  } else if (options.preferredFormat === "webm") {
    if (!caps.webmSupported) {
      throw new Error("Trình duyệt không hỗ trợ mã hóa WebM (VP9/VP8). Hãy chọn MP4.");
    }
    formatChoice = "webm";
  } else {
    // Auto: prefer MP4 H.264/AAC when supported, otherwise clean WebM fallback
    formatChoice = caps.mp4Supported ? "mp4" : "webm";
  }

  const fps = project.fps || 30;
  const totalFrames = Math.max(1, Math.round((durationUs / US_PER_SECOND) * fps));
  const frameDurationSec = 1 / fps;

  onProgress?.({
    phase: "preparing",
    currentFrame: 0,
    totalFrames,
    percent: 2,
    elapsedMs: performance.now() - startedAt,
  });

  const MB = await import("mediabunny");

  // Prepare decoded media handles for export (images + Mediabunny CanvasSinks for video clips)
  const imageBitmaps = new Map<string, ImageBitmap>();
  const videoInputs = new Map<
    string,
    {
      input: InstanceType<typeof MB.Input>;
      sink: InstanceType<typeof MB.CanvasSink>;
      lastTimestamp: number;
      lastCanvas: HTMLCanvasElement | OffscreenCanvas | null;
    }
  >();

  const cleanupMedia = () => {
    for (const bmp of imageBitmaps.values()) {
      try {
        bmp.close();
      } catch {
        // ignore
      }
    }
    imageBitmaps.clear();
    for (const v of videoInputs.values()) {
      try {
        v.input.dispose();
      } catch {
        // ignore
      }
    }
    videoInputs.clear();
  };

  let output: InstanceType<typeof MB.Output> | null = null;

  try {
    // Load only assets referenced by active visual clips
    const referencedVisualIds = new Set<string>();
    for (const track of project.tracks) {
      if (track.type !== "video" || track.hidden) continue;
      for (const clip of track.clips) {
        if (clip.assetId) referencedVisualIds.add(clip.assetId);
        if (clip.compareAssetId) referencedVisualIds.add(clip.compareAssetId);
      }
    }

    for (const assetId of referencedVisualIds) {
      if (signal?.aborted) throw new DOMException("Export canceled", "AbortError");
      const asset = project.assets.find((a) => a.id === assetId);
      const blob = assetBlobs.get(assetId);
      if (!asset || !blob) continue;

      if (asset.kind === "image") {
        const bmp = await createImageBitmap(blob);
        imageBitmaps.set(assetId, bmp);
      } else if (asset.kind === "video") {
        const input = new MB.Input({
          source: new MB.BlobSource(blob),
          formats: MB.ALL_FORMATS,
        });
        const vTrack = await input.getPrimaryVideoTrack();
        if (vTrack && (await vTrack.canDecode())) {
          const sink = new MB.CanvasSink(vTrack);
          videoInputs.set(assetId, {
            input,
            sink,
            lastTimestamp: -1,
            lastCanvas: null,
          });
        } else {
          input.dispose();
        }
      }
    }

    // Mix audio upfront so we know whether an audio track should be added
    const mixedAudio = options.includeAudio
      ? await mixProjectAudio(project, assetBlobs, 48000)
      : {
          sampleRate: 48000,
          channels: [new Float32Array(0), new Float32Array(0)] as [Float32Array, Float32Array],
          totalSamples: 0,
          hasAnyAudio: false,
        };

    if (signal?.aborted) throw new DOMException("Export canceled", "AbortError");

    const format =
      formatChoice === "mp4" ? new MB.Mp4OutputFormat() : new MB.WebMOutputFormat();
    const target = new MB.BufferTarget();
    output = new MB.Output({ format, target });

    const canvas = document.createElement("canvas");
    canvas.width = dims.width;
    canvas.height = dims.height;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Không khởi tạo được Canvas 2D để xuất video.");

    const vCodec: "avc" | "vp9" | "vp8" =
      formatChoice === "mp4" ? "avc" : (caps.webmVideoCodec ?? "vp8");
    const bitrate = options.preset === "1080p" ? 6_000_000 : 3_200_000;

    const videoSource = new MB.CanvasSource(canvas, {
      codec: vCodec,
      bitrate,
    });
    output.addVideoTrack(videoSource, { frameRate: fps });

    const aCodec: "aac" | "opus" | null =
      mixedAudio.hasAnyAudio
        ? formatChoice === "mp4"
          ? caps.mp4AudioSupported
            ? "aac"
            : null
          : caps.webmAudioSupported
            ? "opus"
            : null
        : null;

    let audioSource: InstanceType<typeof MB.AudioSampleSource> | null = null;
    if (aCodec) {
      audioSource = new MB.AudioSampleSource({
        codec: aCodec,
        bitrate: 128_000,
      });
      output.addAudioTrack(audioSource);
    }

    await output.start();

    // Frame-by-frame render loop using computeFrameState + renderFrameStateToCanvas
    const frameCache = new Map<string, DrawableMedia | null>();

    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
      if (signal?.aborted) {
        await output.cancel().catch(() => {});
        throw new DOMException("Đã hủy xuất video.", "AbortError");
      }

      const timestampSec = frameIdx / fps;
      const timeUs = Math.round(timestampSec * US_PER_SECOND);
      const state = computeFrameState(project, timeUs);

      // Fetch exact decoded frames for any active video clips at this timestamp
      frameCache.clear();
      for (const layer of state.visualLayers) {
        const idsToResolve = [layer.clip.assetId, layer.clip.compareAssetId].filter(
          (id): id is string => Boolean(id),
        );
        for (const assetId of idsToResolve) {
          if (imageBitmaps.has(assetId)) {
            frameCache.set(assetId, imageBitmaps.get(assetId)!);
            continue;
          }
          const vHandle = videoInputs.get(assetId);
          if (vHandle) {
            const srcSec = layer.sourceTimeUs / US_PER_SECOND;
            // Reuse cached canvas if timestamp delta is negligible (< 1ms)
            if (
              vHandle.lastCanvas &&
              Math.abs(srcSec - vHandle.lastTimestamp) < 0.001
            ) {
              frameCache.set(assetId, vHandle.lastCanvas);
            } else {
              const wrapped = await vHandle.sink.getCanvas(srcSec);
              vHandle.lastTimestamp = srcSec;
              vHandle.lastCanvas = wrapped?.canvas ?? vHandle.lastCanvas;
              frameCache.set(assetId, vHandle.lastCanvas);
            }
          }
        }
      }

      renderFrameStateToCanvas(
        ctx,
        project,
        state,
        (assetId) => frameCache.get(assetId) ?? null,
        {
          width: dims.width,
          height: dims.height,
          showSafeZone: false,
        },
      );

      await videoSource.add(timestampSec, frameDurationSec);

      if (frameIdx % 2 === 0 || frameIdx === totalFrames - 1) {
        const videoProgress = Math.round(((frameIdx + 1) / totalFrames) * (audioSource ? 82 : 94));
        onProgress?.({
          phase: "encoding_video",
          currentFrame: frameIdx + 1,
          totalFrames,
          percent: Math.min(95, Math.max(3, videoProgress)),
          elapsedMs: performance.now() - startedAt,
        });
      }
    }

    videoSource.close();

    // Encode mixed stereo PCM audio in 100ms chunks
    if (audioSource && mixedAudio.hasAnyAudio) {
      onProgress?.({
        phase: "encoding_audio",
        currentFrame: totalFrames,
        totalFrames,
        percent: 85,
        elapsedMs: performance.now() - startedAt,
      });

      const sampleRate = mixedAudio.sampleRate;
      const chunkSamples = 4800; // 100ms
      const [outL, outR] = mixedAudio.channels;
      const totalSamples = mixedAudio.totalSamples;

      for (let offset = 0; offset < totalSamples; offset += chunkSamples) {
        if (signal?.aborted) {
          await output.cancel().catch(() => {});
          throw new DOMException("Đã hủy xuất video.", "AbortError");
        }
        const count = Math.min(chunkSamples, totalSamples - offset);
        const planar = new Float32Array(count * 2);
        planar.set(outL.subarray(offset, offset + count), 0);
        planar.set(outR.subarray(offset, offset + count), count);

        const audioSample = new MB.AudioSample({
          data: planar,
          format: "f32-planar",
          numberOfChannels: 2,
          sampleRate,
          timestamp: offset / sampleRate,
        });
        await audioSource.add(audioSample);
        audioSample.close();
      }
      audioSource.close();
    }

    onProgress?.({
      phase: "finalizing",
      currentFrame: totalFrames,
      totalFrames,
      percent: 96,
      elapsedMs: performance.now() - startedAt,
    });

    await output.finalize();

    const buffer = target.buffer;
    if (!buffer || buffer.byteLength === 0) {
      throw new Error("Tệp video xuất ra bị rỗng.");
    }

    const mimeType: "video/mp4" | "video/webm" =
      formatChoice === "mp4" ? "video/mp4" : "video/webm";
    const extension: "mp4" | "webm" = formatChoice;
    const blob = new Blob([buffer], { type: mimeType });
    const filename = `${safeFileSlug(project.name)}-${dims.width}x${dims.height}.${extension}`;

    onProgress?.({
      phase: "finalizing",
      currentFrame: totalFrames,
      totalFrames,
      percent: 100,
      elapsedMs: performance.now() - startedAt,
    });

    return {
      blob,
      mimeType,
      extension,
      filename,
      width: dims.width,
      height: dims.height,
      fps,
      durationUs: Math.round((totalFrames / fps) * US_PER_SECOND),
      totalFrames,
      videoCodec: vCodec,
      audioCodec: aCodec,
      byteLength: blob.size,
    };
  } finally {
    cleanupMedia();
  }
}
