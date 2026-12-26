import {
  MIN_CLIP_DURATION_US,
  US_PER_SECOND,
  type CaptionCue,
  type MediaAsset,
  type ShortMediaPolicy,
  type TimelineClip,
  type TimelineTrack,
  type VideoProject,
} from "./schema";

export interface ActiveVisualLayer {
  clip: TimelineClip;
  track: TimelineTrack;
  asset: MediaAsset | null;
  compareAsset: MediaAsset | null;
  localTimeUs: number;
  sourceTimeUs: number;
  effectiveOpacity: number;
  transitionProgress: number; // 0..1 (1 = fully transitioned in)
}

export interface ActiveAudioLayer {
  clip: TimelineClip;
  track: TimelineTrack;
  asset: MediaAsset | null;
  localTimeUs: number;
  sourceTimeUs: number;
  effectiveGain: number;
}

export interface FrameState {
  timeUs: number;
  durationUs: number;
  visualLayers: ActiveVisualLayer[];
  textLayers: ActiveVisualLayer[];
  audioLayers: ActiveAudioLayer[];
  activeCaptions: CaptionCue[];
}

export function getClipEndUs(clip: TimelineClip): number {
  return clip.startUs + clip.durationUs;
}

export function getProjectDurationUs(project: VideoProject): number {
  let maxEnd = 0;
  for (const track of project.tracks) {
    for (const clip of track.clips) {
      const end = clip.startUs + clip.durationUs;
      if (end > maxEnd) maxEnd = end;
    }
  }
  for (const cue of project.captions) {
    if (cue.endUs > maxEnd) maxEnd = cue.endUs;
  }
  return maxEnd;
}

export function computeEnvelope(
  localTimeUs: number,
  durationUs: number,
  fadeInUs: number,
  fadeOutUs: number,
): number {
  let factor = 1;
  if (fadeInUs > 0 && localTimeUs < fadeInUs) {
    factor = Math.min(factor, Math.max(0, localTimeUs / fadeInUs));
  }
  const timeToEnd = durationUs - localTimeUs;
  if (fadeOutUs > 0 && timeToEnd < fadeOutUs) {
    factor = Math.min(factor, Math.max(0, timeToEnd / fadeOutUs));
  }
  return Math.max(0, Math.min(1, factor));
}

/**
 * Single deterministic state evaluator at timestamp `timeUs` (microseconds, half-open [startUs, endUs)).
 * Used by BOTH live preview AND frame-by-frame export so output matches preview.
 */
export function computeFrameState(project: VideoProject, rawTimeUs: number): FrameState {
  const timeUs = Math.max(0, Math.floor(rawTimeUs));
  const durationUs = getProjectDurationUs(project);
  const assetMap = new Map(project.assets.map((a) => [a.id, a]));

  const visualLayers: ActiveVisualLayer[] = [];
  const textLayers: ActiveVisualLayer[] = [];
  const audioLayers: ActiveAudioLayer[] = [];

  for (const track of project.tracks) {
    for (const clip of track.clips) {
      const clipEnd = clip.startUs + clip.durationUs;
      // Half-open interval [startUs, startUs + durationUs)
      if (timeUs < clip.startUs || timeUs >= clipEnd) continue;

      const localTimeUs = timeUs - clip.startUs;
      const asset = clip.assetId ? (assetMap.get(clip.assetId) ?? null) : null;
      const compareAsset = clip.compareAssetId
        ? (assetMap.get(clip.compareAssetId) ?? null)
        : null;

      let sourceTimeUs = clip.inUs + Math.round(localTimeUs * clip.speed);
      if (
        asset &&
        typeof asset.durationUs === "number" &&
        asset.durationUs > 0 &&
        sourceTimeUs >= asset.durationUs
      ) {
        // Clamp to last valid frame when holding last frame
        sourceTimeUs = Math.max(0, asset.durationUs - 1);
      }

      const env = computeEnvelope(
        localTimeUs,
        clip.durationUs,
        clip.fadeInUs,
        clip.fadeOutUs,
      );

      const transitionDur = clip.transitionIn?.durationUs ?? 0;
      const transitionProgress =
        clip.transitionIn && clip.transitionIn.type !== "none" && transitionDur > 0
          ? Math.max(0, Math.min(1, localTimeUs / transitionDur))
          : 1;

      const effectiveOpacity = Math.max(
        0,
        Math.min(
          1,
          clip.opacity *
            env *
            (clip.transitionIn?.type === "fade" ? transitionProgress : 1),
        ),
      );

      if (track.type === "video" && !track.hidden) {
        visualLayers.push({
          clip,
          track,
          asset,
          compareAsset,
          localTimeUs,
          sourceTimeUs,
          effectiveOpacity,
          transitionProgress,
        });
        // Video clips with audio also contribute to audio mix unless muted
        if (
          clip.kind === "video" &&
          asset?.hasAudio &&
          !track.muted &&
          !clip.muted &&
          clip.gain > 0
        ) {
          // Do not stretch audio past source duration
          const rawAudioPos = clip.inUs + Math.round(localTimeUs * clip.speed);
          if (!asset.durationUs || rawAudioPos < asset.durationUs) {
            audioLayers.push({
              clip,
              track,
              asset,
              localTimeUs,
              sourceTimeUs: rawAudioPos,
              effectiveGain: clip.gain * env,
            });
          }
        }
      } else if (track.type === "overlay" && !track.hidden) {
        textLayers.push({
          clip,
          track,
          asset,
          compareAsset: null,
          localTimeUs,
          sourceTimeUs,
          effectiveOpacity,
          transitionProgress,
        });
      } else if (track.type === "audio" && !track.muted && !clip.muted && clip.gain > 0) {
        const rawAudioPos = clip.inUs + Math.round(localTimeUs * clip.speed);
        if (!asset?.durationUs || rawAudioPos < asset.durationUs) {
          audioLayers.push({
            clip,
            track,
            asset,
            localTimeUs,
            sourceTimeUs: rawAudioPos,
            effectiveGain: clip.gain * env,
          });
        }
      }
    }
  }

  // Active captions under half-open [startUs, endUs)
  const activeCaptions = project.captions
    .filter((cue) => timeUs >= cue.startUs && timeUs < cue.endUs)
    .sort((a, b) => a.startUs - b.startUs || a.id.localeCompare(b.id));

  return {
    timeUs,
    durationUs,
    visualLayers,
    textLayers,
    audioLayers,
    activeCaptions,
  };
}

function mapTracks(
  project: VideoProject,
  fn: (track: TimelineTrack) => TimelineTrack,
): VideoProject {
  return {
    ...project,
    updatedAt: new Date().toISOString(),
    tracks: project.tracks.map(fn),
  };
}

export function findClip(
  project: VideoProject,
  clipId: string,
): { track: TimelineTrack; clip: TimelineClip } | null {
  for (const track of project.tracks) {
    const clip = track.clips.find((c) => c.id === clipId);
    if (clip) return { track, clip };
  }
  return null;
}

export function addClip(project: VideoProject, clip: TimelineClip): VideoProject {
  const safeClip: TimelineClip = {
    ...clip,
    startUs: Math.max(0, Math.round(clip.startUs)),
    inUs: Math.max(0, Math.round(clip.inUs)),
    durationUs: Math.max(MIN_CLIP_DURATION_US, Math.round(clip.durationUs)),
  };
  return mapTracks(project, (track) => {
    if (track.id !== safeClip.trackId) return track;
    const next = [...track.clips, safeClip].sort((a, b) => a.startUs - b.startUs);
    return { ...track, clips: next };
  });
}

export function updateClip(
  project: VideoProject,
  clipId: string,
  patch: Partial<TimelineClip>,
): VideoProject {
  return mapTracks(project, (track) => {
    if (!track.clips.some((c) => c.id === clipId)) return track;
    const nextClips = track.clips
      .map((c) => {
        if (c.id !== clipId) return c;
        const merged: TimelineClip = {
          ...c,
          ...patch,
          startUs: Math.max(0, Math.round(patch.startUs ?? c.startUs)),
          inUs: Math.max(0, Math.round(patch.inUs ?? c.inUs)),
          durationUs: Math.max(
            MIN_CLIP_DURATION_US,
            Math.round(patch.durationUs ?? c.durationUs),
          ),
        };
        return merged;
      })
      .sort((a, b) => a.startUs - b.startUs);
    return { ...track, clips: nextClips };
  });
}

export function snapTimeUs(
  project: VideoProject,
  candidateUs: number,
  options?: {
    playheadUs?: number;
    excludeClipId?: string;
    thresholdUs?: number;
  },
): number {
  const clamped = Math.max(0, Math.round(candidateUs));
  if (!project.snapEnabled) return clamped;

  const thresholdUs = options?.thresholdUs ?? 150_000; // 150ms snap radius
  const snapPoints: number[] = [0];
  if (typeof options?.playheadUs === "number") {
    snapPoints.push(Math.round(options.playheadUs));
  }
  for (const track of project.tracks) {
    for (const clip of track.clips) {
      if (clip.id === options?.excludeClipId) continue;
      snapPoints.push(clip.startUs, clip.startUs + clip.durationUs);
    }
  }

  let best = clamped;
  let bestDiff = thresholdUs + 1;
  for (const pt of snapPoints) {
    const diff = Math.abs(clamped - pt);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = pt;
    }
  }
  return best;
}

export function moveClip(
  project: VideoProject,
  clipId: string,
  targetStartUs: number,
  options?: { playheadUs?: number; snap?: boolean },
): VideoProject {
  const snapped =
    options?.snap === false
      ? Math.max(0, Math.round(targetStartUs))
      : snapTimeUs(project, targetStartUs, {
          playheadUs: options?.playheadUs,
          excludeClipId: clipId,
        });
  return updateClip(project, clipId, { startUs: snapped });
}

/**
 * Splits a clip at `splitUs`.
 * Guarantees:
 * - First segment keeps original `inUs` and `durationUs = splitUs - clip.startUs`
 * - Second segment advances source offset cleanly: `inUs = clip.inUs + Math.round(firstDur * clip.speed)`
 * - Rejects splits that would produce segments shorter than MIN_CLIP_DURATION_US
 */
export function splitClipAt(
  project: VideoProject,
  clipId: string,
  rawSplitUs: number,
): { project: VideoProject; rightClipId: string | null } {
  const found = findClip(project, clipId);
  if (!found) return { project, rightClipId: null };

  const { clip } = found;
  const splitUs = Math.round(rawSplitUs);
  const firstDur = splitUs - clip.startUs;
  const secondDur = clip.startUs + clip.durationUs - splitUs;

  if (firstDur < MIN_CLIP_DURATION_US || secondDur < MIN_CLIP_DURATION_US) {
    return { project, rightClipId: null };
  }

  const rightClipId = `${clip.id}_r${Math.random().toString(36).slice(2, 6)}`;
  const leftClip: TimelineClip = {
    ...clip,
    durationUs: firstDur,
    fadeOutUs: Math.min(clip.fadeOutUs, Math.floor(firstDur / 2)),
  };
  const rightClip: TimelineClip = {
    ...clip,
    id: rightClipId,
    startUs: splitUs,
    inUs: clip.inUs + Math.round(firstDur * clip.speed),
    durationUs: secondDur,
    fadeInUs: 0,
    fadeOutUs: Math.min(clip.fadeOutUs, Math.floor(secondDur / 2)),
    transitionIn: { type: "none", durationUs: 0 },
  };

  const next = mapTracks(project, (track) => {
    if (track.id !== clip.trackId) return track;
    const replaced = track.clips
      .flatMap((c) => (c.id === clipId ? [leftClip, rightClip] : [c]))
      .sort((a, b) => a.startUs - b.startUs);
    return { ...track, clips: replaced };
  });

  return { project: next, rightClipId };
}

/**
 * Trims the start edge of a clip while shifting `inUs` proportionally to `speed`.
 * Prevents negative duration, negative `startUs`, or negative `inUs`.
 */
export function trimClipStart(
  project: VideoProject,
  clipId: string,
  rawNewStartUs: number,
): VideoProject {
  const found = findClip(project, clipId);
  if (!found) return project;
  const { clip } = found;

  const oldEnd = clip.startUs + clip.durationUs;
  const minAllowedByInUs =
    clip.kind === "video" || clip.kind === "audio"
      ? clip.startUs - Math.floor(clip.inUs / clip.speed)
      : 0;

  const minStart = Math.max(0, minAllowedByInUs);
  const maxStart = oldEnd - MIN_CLIP_DURATION_US;
  const newStartUs = Math.max(minStart, Math.min(maxStart, Math.round(rawNewStartUs)));

  const deltaUs = newStartUs - clip.startUs;
  const newInUs = Math.max(0, clip.inUs + Math.round(deltaUs * clip.speed));
  const newDurationUs = oldEnd - newStartUs;

  return updateClip(project, clipId, {
    startUs: newStartUs,
    inUs: newInUs,
    durationUs: newDurationUs,
    fadeInUs: Math.min(clip.fadeInUs, Math.floor(newDurationUs / 2)),
    fadeOutUs: Math.min(clip.fadeOutUs, Math.floor(newDurationUs / 2)),
  });
}

/**
 * Trims the end edge of a clip. Prevents negative duration and respects source media bounds for audio.
 */
export function trimClipEnd(
  project: VideoProject,
  clipId: string,
  rawNewEndUs: number,
): VideoProject {
  const found = findClip(project, clipId);
  if (!found) return project;
  const { clip } = found;
  const asset = clip.assetId
    ? project.assets.find((a) => a.id === clip.assetId)
    : undefined;

  let maxDuration = Number.MAX_SAFE_INTEGER;
  if (
    asset &&
    typeof asset.durationUs === "number" &&
    asset.durationUs > 0 &&
    (clip.kind === "audio" ||
      (clip.kind === "video" && clip.shortMediaPolicy === "trim-slot"))
  ) {
    const remainingSourceUs = Math.max(MIN_CLIP_DURATION_US, asset.durationUs - clip.inUs);
    maxDuration = Math.max(
      MIN_CLIP_DURATION_US,
      Math.floor(remainingSourceUs / clip.speed),
    );
  }

  const desiredDuration = Math.round(rawNewEndUs) - clip.startUs;
  const clampedDuration = Math.max(
    MIN_CLIP_DURATION_US,
    Math.min(maxDuration, desiredDuration),
  );

  return updateClip(project, clipId, {
    durationUs: clampedDuration,
    fadeInUs: Math.min(clip.fadeInUs, Math.floor(clampedDuration / 2)),
    fadeOutUs: Math.min(clip.fadeOutUs, Math.floor(clampedDuration / 2)),
  });
}

export function duplicateClip(
  project: VideoProject,
  clipId: string,
): { project: VideoProject; copyId: string | null } {
  const found = findClip(project, clipId);
  if (!found) return { project, copyId: null };
  const { clip } = found;
  const copyId = `${clip.id}_dup_${Math.random().toString(36).slice(2, 6)}`;
  const copy: TimelineClip = {
    ...clip,
    id: copyId,
    label: `${clip.label} (bản sao)`,
    startUs: clip.startUs + clip.durationUs,
  };
  return { project: addClip(project, copy), copyId };
}

/**
 * Deletes a clip. When `ripple` is true, shifts all later clips on the same track earlier by the deleted clip's duration.
 */
export function deleteClip(
  project: VideoProject,
  clipId: string,
  ripple = false,
): VideoProject {
  const found = findClip(project, clipId);
  if (!found) return project;
  const { clip: target } = found;

  return mapTracks(project, (track) => {
    if (track.id !== target.trackId) return track;
    const remaining = track.clips.filter((c) => c.id !== clipId);
    if (!ripple) return { ...track, clips: remaining };
    const shifted = remaining.map((c) => {
      if (c.startUs >= target.startUs + target.durationUs) {
        return { ...c, startUs: Math.max(0, c.startUs - target.durationUs) };
      }
      return c;
    });
    return { ...track, clips: shifted };
  });
}

export function toggleTrackMute(project: VideoProject, trackId: string): VideoProject {
  return mapTracks(project, (track) =>
    track.id === trackId ? { ...track, muted: !track.muted } : track,
  );
}

export function toggleTrackHidden(project: VideoProject, trackId: string): VideoProject {
  return mapTracks(project, (track) =>
    track.id === trackId ? { ...track, hidden: !track.hidden } : track,
  );
}

/**
 * Applies user's chosen policy when replacing a slot with a video clip shorter than the slot duration:
 * - "hold-last-frame": keeps slot duration; renderer freezes last frame while audio stops naturally (no pitch distortion!)
 * - "trim-slot": trims clip to source duration and ripples subsequent clips on the main video track
 */
export function applyShortMediaToClip(
  project: VideoProject,
  clipId: string,
  asset: MediaAsset,
  policy: ShortMediaPolicy,
): VideoProject {
  const found = findClip(project, clipId);
  if (!found) return project;
  const { clip } = found;

  const isShortVideo =
    asset.kind === "video" &&
    typeof asset.durationUs === "number" &&
    asset.durationUs > 0 &&
    asset.durationUs < clip.durationUs;

  const targetDurationUs =
    isShortVideo && policy === "trim-slot"
      ? Math.max(MIN_CLIP_DURATION_US, asset.durationUs!)
      : clip.durationUs;
  const deltaUs = clip.durationUs - targetDurationUs;

  return mapTracks(project, (track) => {
    if (track.id !== clip.trackId) return track;
    const nextClips = track.clips.map((c) => {
      if (c.id === clipId) {
        return {
          ...c,
          assetId: asset.id,
          kind: asset.kind,
          label: asset.name,
          inUs: 0,
          durationUs: targetDurationUs,
          shortMediaPolicy: policy,
        };
      }
      if (deltaUs > 0 && c.startUs >= clip.startUs + clip.durationUs) {
        return { ...c, startUs: Math.max(0, c.startUs - deltaUs) };
      }
      return c;
    });
    return { ...track, clips: nextClips };
  });
}

/**
 * Recalculates sequential clip start times on a track when overlap transitions are enabled,
 * returning the updated project with accurate total duration.
 */
export function packTrackWithOverlapTransitions(
  project: VideoProject,
  trackId: string,
): VideoProject {
  return mapTracks(project, (track) => {
    if (track.id !== trackId) return track;
    const sorted = [...track.clips].sort((a, b) => a.startUs - b.startUs);
    let cursorUs = 0;
    const packed = sorted.map((clip, index) => {
      const overlapUs =
        index > 0 && clip.transitionIn.type !== "none"
          ? Math.min(
              clip.transitionIn.durationUs,
              Math.floor(sorted[index - 1].durationUs / 2),
              Math.floor(clip.durationUs / 2),
            )
          : 0;
      const startUs = Math.max(0, cursorUs - overlapUs);
      cursorUs = startUs + clip.durationUs;
      return { ...clip, startUs };
    });
    return { ...track, clips: packed };
  });
}

export function secondsToUs(sec: number): number {
  return Math.max(0, Math.round(sec * US_PER_SECOND));
}
