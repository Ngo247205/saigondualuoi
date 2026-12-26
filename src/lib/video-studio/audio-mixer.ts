import { US_PER_SECOND, type MediaAsset, type TimelineClip, type VideoProject } from "./schema";
import { computeEnvelope, getProjectDurationUs } from "./timeline";

export interface DecodedAudioAsset {
  sampleRate: number;
  channels: [Float32Array, Float32Array];
  length: number;
}

/**
 * Decodes an audio or video asset blob into stereo Float32 PCM arrays at its native sampleRate.
 * Uses Web Audio `decodeAudioData` first and falls back to `mediabunny` `AudioBufferSink` for video containers.
 */
export async function decodeAssetAudio(
  asset: MediaAsset,
  blob: Blob,
): Promise<DecodedAudioAsset | null> {
  if (!asset.hasAudio && asset.kind !== "audio") return null;

  // Primary path: Web Audio decodeAudioData (fast, handles WAV/MP3/AAC/OGG/MP4 in Chrome/Safari/Firefox)
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      try {
        const buf = await blob.arrayBuffer();
        const decoded = await ctx.decodeAudioData(buf.slice(0));
        const left = new Float32Array(decoded.getChannelData(0));
        const right =
          decoded.numberOfChannels > 1
            ? new Float32Array(decoded.getChannelData(1))
            : new Float32Array(left);
        return {
          sampleRate: decoded.sampleRate,
          channels: [left, right],
          length: decoded.length,
        };
      } finally {
        await ctx.close().catch(() => {});
      }
    }
  } catch {
    // Fall through to mediabunny AudioBufferSink
  }

  // Fallback path: mediabunny AudioBufferSink
  try {
    const MB = await import("mediabunny");
    const input = new MB.Input({
      source: new MB.BlobSource(blob),
      formats: MB.ALL_FORMATS,
    });
    try {
      const audioTrack = await input.getPrimaryAudioTrack();
      if (!audioTrack || !(await audioTrack.canDecode())) return null;
      const sink = new MB.AudioBufferSink(audioTrack);
      const chunksL: Float32Array[] = [];
      const chunksR: Float32Array[] = [];
      let total = 0;
      let sr = audioTrack.sampleRate || 48000;

      for await (const wrapped of sink.buffers()) {
        const b = wrapped.buffer;
        sr = b.sampleRate;
        const l = new Float32Array(b.getChannelData(0));
        const r =
          b.numberOfChannels > 1
            ? new Float32Array(b.getChannelData(1))
            : new Float32Array(l);
        chunksL.push(l);
        chunksR.push(r);
        total += l.length;
      }
      if (total === 0) return null;
      const left = new Float32Array(total);
      const right = new Float32Array(total);
      let offset = 0;
      for (let i = 0; i < chunksL.length; i++) {
        left.set(chunksL[i], offset);
        right.set(chunksR[i], offset);
        offset += chunksL[i].length;
      }
      return { sampleRate: sr, channels: [left, right], length: total };
    } finally {
      input.dispose();
    }
  } catch {
    return null;
  }
}

export interface MixedTimelineAudio {
  sampleRate: number;
  channels: [Float32Array, Float32Array];
  totalSamples: number;
  hasAnyAudio: boolean;
}

/**
 * Mixes all active unmuted audio clips (including audio tracks from video clips)
 * across the entire project timeline into a 48 kHz stereo PCM buffer.
 * Applies exact microsecond startUs, inUs, durationUs, gain, fadeInUs, fadeOutUs, and speed.
 * Never stretches audio past source end (leaves silence cleanly if clip holds last video frame).
 */
export async function mixProjectAudio(
  project: VideoProject,
  assetBlobs: ReadonlyMap<string, Blob>,
  targetSampleRate = 48000,
): Promise<MixedTimelineAudio> {
  const durationUs = getProjectDurationUs(project);
  const totalSamples = Math.max(
    1,
    Math.ceil((durationUs / US_PER_SECOND) * targetSampleRate),
  );
  const outL = new Float32Array(totalSamples);
  const outR = new Float32Array(totalSamples);

  const assetMap = new Map(project.assets.map((a) => [a.id, a]));
  const audioClips: { clip: TimelineClip; asset: MediaAsset }[] = [];

  for (const track of project.tracks) {
    if (track.muted) continue;
    for (const clip of track.clips) {
      if (clip.muted || clip.gain <= 0 || !clip.assetId) continue;
      const asset = assetMap.get(clip.assetId);
      if (!asset) continue;
      if (track.type === "audio" || (track.type === "video" && asset.hasAudio)) {
        audioClips.push({ clip, asset });
      }
    }
  }

  if (audioClips.length === 0) {
    return {
      sampleRate: targetSampleRate,
      channels: [outL, outR],
      totalSamples,
      hasAnyAudio: false,
    };
  }

  // Decode each referenced asset once
  const decodedCache = new Map<string, DecodedAudioAsset | null>();
  for (const { asset } of audioClips) {
    if (decodedCache.has(asset.id)) continue;
    const blob = assetBlobs.get(asset.id);
    if (!blob) {
      decodedCache.set(asset.id, null);
      continue;
    }
    decodedCache.set(asset.id, await decodeAssetAudio(asset, blob));
  }

  let hasAnyAudio = false;

  for (const { clip, asset } of audioClips) {
    const decoded = decodedCache.get(asset.id);
    if (!decoded || decoded.length === 0) continue;
    hasAnyAudio = true;

    const startOutSample = Math.max(
      0,
      Math.round((clip.startUs / US_PER_SECOND) * targetSampleRate),
    );
    const clipOutSamples = Math.round(
      (clip.durationUs / US_PER_SECOND) * targetSampleRate,
    );
    const endOutSample = Math.min(totalSamples, startOutSample + clipOutSamples);

    const srcRate = decoded.sampleRate;
    const [srcL, srcR] = decoded.channels;
    const srcLen = decoded.length;
    const inSec = clip.inUs / US_PER_SECOND;

    for (let outIdx = startOutSample; outIdx < endOutSample; outIdx++) {
      const localSamples = outIdx - startOutSample;
      const localSec = localSamples / targetSampleRate;
      const localUs = localSec * US_PER_SECOND;

      // Exact source time without stretching beyond source duration
      const srcSec = inSec + localSec * clip.speed;
      const srcPos = srcSec * srcRate;
      const i0 = Math.floor(srcPos);
      if (i0 < 0 || i0 >= srcLen) continue;
      const i1 = Math.min(srcLen - 1, i0 + 1);
      const frac = srcPos - i0;

      const env = computeEnvelope(
        localUs,
        clip.durationUs,
        clip.fadeInUs,
        clip.fadeOutUs,
      );
      const gain = clip.gain * env;

      const sL = srcL[i0] * (1 - frac) + srcL[i1] * frac;
      const sR = srcR[i0] * (1 - frac) + srcR[i1] * frac;

      outL[outIdx] += sL * gain;
      outR[outIdx] += sR * gain;
    }
  }

  // Soft-clip master bus to prevent digital clipping distortion
  if (hasAnyAudio) {
    for (let i = 0; i < totalSamples; i++) {
      if (outL[i] > 0.98) outL[i] = 0.98;
      else if (outL[i] < -0.98) outL[i] = -0.98;
      if (outR[i] > 0.98) outR[i] = 0.98;
      else if (outR[i] < -0.98) outR[i] = -0.98;
    }
  }

  return {
    sampleRate: targetSampleRate,
    channels: [outL, outR],
    totalSamples,
    hasAnyAudio,
  };
}
