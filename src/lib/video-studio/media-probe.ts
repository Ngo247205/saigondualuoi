import { US_PER_SECOND, type MediaAsset } from "./schema";

export const LARGE_FILE_WARNING_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_LOCAL_FILE_BYTES = 500 * 1024 * 1024; // 500 MB safety cap

export interface ProbeFileResult {
  ok: true;
  asset: MediaAsset;
  blob: Blob;
  warning?: string;
}

export interface ProbeFileError {
  ok: false;
  fileName: string;
  error: string;
}

function makeAssetId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function inferFileCategory(file: File): "image" | "video" | "audio" | "unknown" {
  const mime = (file.type || "").toLowerCase();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (mime.startsWith("image/") || ["jpg", "jpeg", "png", "webp"].includes(ext)) {
    return "image";
  }
  if (mime.startsWith("video/") || ["mp4", "webm", "mov", "mkv", "m4v"].includes(ext)) {
    return "video";
  }
  if (mime.startsWith("audio/") || ["wav", "mp3", "m4a", "ogg", "opus", "aac", "flac"].includes(ext)) {
    return "audio";
  }
  return "unknown";
}

async function probeImageFile(
  file: File,
  existingId?: string,
): Promise<ProbeFileResult | ProbeFileError> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const width = img.naturalWidth;
    const height = img.naturalHeight;
    if (!width || !height) {
      return { ok: false, fileName: file.name, error: "Ảnh rỗng hoặc không giải mã được." };
    }

    // Create compact thumbnail
    const maxDim = 160;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const tw = Math.max(16, Math.round(width * scale));
    const th = Math.max(16, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext("2d");
    ctx?.drawImage(img, 0, 0, tw, th);
    const thumb = canvas.toDataURL("image/jpeg", 0.72);

    const asset: MediaAsset = {
      id: existingId ?? makeAssetId("img"),
      name: file.name,
      kind: "image",
      mimeType: file.type || "image/png",
      sizeBytes: file.size,
      width,
      height,
      rotation: 0,
      hasAudio: false,
      codec: (file.type || "image").replace("image/", ""),
      thumbnails: [thumb],
      waveform: [],
      missing: false,
      isSample: false,
    };
    return { ok: true, asset, blob: file };
  } catch {
    return {
      ok: false,
      fileName: file.name,
      error: "Không thể giải mã tệp ảnh. Chỉ hỗ trợ JPEG, PNG hoặc WebP hợp lệ.",
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function computeWaveformFromChannel(channel: Float32Array, bars = 72): number[] {
  if (channel.length === 0) return [];
  const step = Math.max(1, Math.floor(channel.length / bars));
  const peaks: number[] = [];
  for (let i = 0; i < bars; i++) {
    const start = i * step;
    if (start >= channel.length) break;
    const end = Math.min(channel.length, start + step);
    let maxVal = 0;
    // Stride inside block for speed on long clips
    const stride = Math.max(1, Math.floor((end - start) / 256));
    for (let j = start; j < end; j += stride) {
      const a = Math.abs(channel[j]);
      if (a > maxVal) maxVal = a;
    }
    peaks.push(Number(Math.min(1, maxVal).toFixed(3)));
  }
  return peaks;
}

async function probeAudioWithWebAudio(
  file: File,
  existingId?: string,
): Promise<ProbeFileResult | ProbeFileError> {
  try {
    const arrayBuf = await file.arrayBuffer();
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return {
        ok: false,
        fileName: file.name,
        error: "Trình duyệt không hỗ trợ Web Audio API để giải mã âm thanh.",
      };
    }
    const ctx = new AudioCtx();
    try {
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      const durationUs = Math.round(decoded.duration * US_PER_SECOND);
      if (durationUs <= 0) {
        return { ok: false, fileName: file.name, error: "Tệp âm thanh có thời lượng bằng 0." };
      }
      const ch0 = decoded.getChannelData(0);
      const waveform = computeWaveformFromChannel(ch0, 72);
      const asset: MediaAsset = {
        id: existingId ?? makeAssetId("aud"),
        name: file.name,
        kind: "audio",
        mimeType: file.type || "audio/wav",
        sizeBytes: file.size,
        durationUs,
        hasAudio: true,
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
        codec: (file.type || "audio").replace("audio/", ""),
        thumbnails: [],
        waveform,
        missing: false,
        isSample: false,
      };
      return { ok: true, asset, blob: file };
    } finally {
      await ctx.close().catch(() => {});
    }
  } catch {
    return {
      ok: false,
      fileName: file.name,
      error: "Không thể giải mã tệp âm thanh. Thử WAV, MP3 hoặc AAC hợp lệ.",
    };
  }
}

async function probeVideoOrAudioWithMediabunny(
  file: File,
  category: "video" | "audio",
  existingId?: string,
): Promise<ProbeFileResult | ProbeFileError> {
  const warning =
    file.size > LARGE_FILE_WARNING_BYTES
      ? `Tệp "${file.name}" lớn (${Math.round(file.size / (1024 * 1024))} MB). Nên cắt ngắn để xuất nhanh hơn.`
      : undefined;

  // Dynamic import so mediabunny stays completely isolated to /video-studio bundle
  const MB = await import("mediabunny");
  const input = new MB.Input({
    source: new MB.BlobSource(file),
    formats: MB.ALL_FORMATS,
  });

  try {
    const durationSec = await input.computeDuration();
    if (!Number.isFinite(durationSec) || durationSec <= 0) {
      return {
        ok: false,
        fileName: file.name,
        error: "Không đọc được thời lượng hợp lệ của tệp media.",
      };
    }
    const durationUs = Math.round(durationSec * US_PER_SECOND);
    const videoTrack = await input.getPrimaryVideoTrack();
    const audioTrack = await input.getPrimaryAudioTrack();

    if (category === "video" && videoTrack) {
      const canDecodeV = await videoTrack.canDecode();
      if (!canDecodeV) {
        return {
          ok: false,
          fileName: file.name,
          error: `Thiết bị này chưa hỗ trợ giải mã codec video "${videoTrack.codec ?? "không rõ"}".`,
        };
      }

      const width = videoTrack.displayWidth;
      const height = videoTrack.displayHeight;
      const rotation = videoTrack.rotation;
      const codec = videoTrack.codec ?? "unknown";

      // Sparse thumbnails (up to 4 frames) so we never decode the entire movie into RAM!
      const thumbnails: string[] = [];
      try {
        const thumbWidth = 128;
        const thumbHeight = Math.max(
          72,
          Math.round((height / Math.max(1, width)) * thumbWidth),
        );
        const sink = new MB.CanvasSink(videoTrack, {
          width: thumbWidth,
          height: thumbHeight,
          fit: "contain",
        });
        const sampleCount = Math.min(4, Math.max(1, Math.ceil(durationSec / 2)));
        for (let i = 0; i < sampleCount; i++) {
          const ts = Math.min(
            Math.max(0, durationSec - 0.05),
            (i / Math.max(1, sampleCount)) * durationSec + 0.05,
          );
          const wrapped = await sink.getCanvas(ts);
          if (wrapped?.canvas) {
            if (wrapped.canvas instanceof HTMLCanvasElement) {
              thumbnails.push(wrapped.canvas.toDataURL("image/jpeg", 0.68));
            } else {
              const tmp = document.createElement("canvas");
              tmp.width = wrapped.canvas.width;
              tmp.height = wrapped.canvas.height;
              tmp.getContext("2d")?.drawImage(wrapped.canvas, 0, 0);
              thumbnails.push(tmp.toDataURL("image/jpeg", 0.68));
            }
          }
        }
      } catch {
        // Thumbnails are progressive enhancement; keep probing metadata
      }

      // Sparse block-sampled waveform if video has audio
      const waveform: number[] = [];
      let hasAudio = false;
      let sampleRate: number | undefined;
      let channels: number | undefined;

      if (audioTrack) {
        hasAudio = true;
        sampleRate = audioTrack.sampleRate;
        channels = audioTrack.numberOfChannels;
        try {
          if (await audioTrack.canDecode()) {
            const aSink = new MB.AudioBufferSink(audioTrack);
            const barCount = 48;
            for (let i = 0; i < barCount; i++) {
              const startSec = (i / barCount) * durationSec;
              const endSec = Math.min(durationSec, startSec + 0.04);
              let peak = 0;
              for await (const item of aSink.buffers(startSec, endSec)) {
                const ch = item.buffer.getChannelData(0);
                const stride = Math.max(1, Math.floor(ch.length / 64));
                for (let k = 0; k < ch.length; k += stride) {
                  const a = Math.abs(ch[k]);
                  if (a > peak) peak = a;
                }
                break;
              }
              waveform.push(Number(Math.min(1, peak).toFixed(3)));
            }
          }
        } catch {
          // Waveform optional
        }
      }

      const asset: MediaAsset = {
        id: existingId ?? makeAssetId("vid"),
        name: file.name,
        kind: "video",
        mimeType: file.type || "video/mp4",
        sizeBytes: file.size,
        width,
        height,
        rotation,
        durationUs,
        hasAudio,
        sampleRate,
        channels,
        codec: audioTrack?.codec ? `${codec}/${audioTrack.codec}` : codec,
        thumbnails,
        waveform,
        missing: false,
        isSample: false,
      };
      return { ok: true, asset, blob: file, warning };
    }

    if (audioTrack) {
      const canDecodeA = await audioTrack.canDecode();
      if (!canDecodeA) {
        return await probeAudioWithWebAudio(file, existingId);
      }
      const waveform: number[] = [];
      try {
        const aSink = new MB.AudioBufferSink(audioTrack);
        const barCount = 64;
        for (let i = 0; i < barCount; i++) {
          const startSec = (i / barCount) * durationSec;
          const endSec = Math.min(durationSec, startSec + 0.04);
          let peak = 0;
          for await (const item of aSink.buffers(startSec, endSec)) {
            const ch = item.buffer.getChannelData(0);
            const stride = Math.max(1, Math.floor(ch.length / 64));
            for (let k = 0; k < ch.length; k += stride) {
              const a = Math.abs(ch[k]);
              if (a > peak) peak = a;
            }
            break;
          }
          waveform.push(Number(Math.min(1, peak).toFixed(3)));
        }
      } catch {
        // fallback waveform empty
      }

      const asset: MediaAsset = {
        id: existingId ?? makeAssetId("aud"),
        name: file.name,
        kind: "audio",
        mimeType: file.type || "audio/wav",
        sizeBytes: file.size,
        durationUs,
        hasAudio: true,
        sampleRate: audioTrack.sampleRate,
        channels: audioTrack.numberOfChannels,
        codec: audioTrack.codec ?? "audio",
        thumbnails: [],
        waveform,
        missing: false,
        isSample: false,
      };
      return { ok: true, asset, blob: file, warning };
    }

    return {
      ok: false,
      fileName: file.name,
      error: "Tệp không chứa luồng video hoặc âm thanh hợp lệ.",
    };
  } catch {
    if (category === "audio") {
      return await probeAudioWithWebAudio(file, existingId);
    }
    return {
      ok: false,
      fileName: file.name,
      error: `Không thể giải mã "${file.name}". Tệp bị hỏng hoặc codec không được trình duyệt hỗ trợ.`,
    };
  } finally {
    input.dispose();
  }
}

/**
 * Validates and probes a single local file. Never throws; returns structured ok/error.
 */
export async function probeLocalMediaFile(
  file: File,
  existingId?: string,
): Promise<ProbeFileResult | ProbeFileError> {
  if (file.size === 0) {
    return { ok: false, fileName: file.name, error: "Tệp rỗng (0 byte)." };
  }
  if (file.size > MAX_LOCAL_FILE_BYTES) {
    return {
      ok: false,
      fileName: file.name,
      error: `Tệp vượt quá giới hạn an toàn ${Math.round(MAX_LOCAL_FILE_BYTES / (1024 * 1024))} MB trên trình duyệt.`,
    };
  }

  const category = inferFileCategory(file);
  if (category === "unknown") {
    return {
      ok: false,
      fileName: file.name,
      error: "Định dạng không được hỗ trợ. Hãy chọn ảnh (JPG/PNG/WebP), video (MP4/WebM) hoặc âm thanh (WAV/MP3).",
    };
  }

  if (category === "image") {
    return await probeImageFile(file, existingId);
  }
  return await probeVideoOrAudioWithMediabunny(file, category, existingId);
}
