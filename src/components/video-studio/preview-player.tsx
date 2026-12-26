"use client";

import * as React from "react";
import {
  Maximize2,
  Pause,
  Play,
  Shield,
  SkipBack,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { StudioLang } from "@/lib/video-studio/i18n";
import { renderFrameStateToCanvas, type DrawableMedia } from "@/lib/video-studio/renderer";
import {
  US_PER_SECOND,
  formatTimecode,
  type VideoProject,
} from "@/lib/video-studio/schema";
import { computeFrameState, getProjectDurationUs } from "@/lib/video-studio/timeline";

interface MediaEntry {
  kind: "image" | "video" | "audio";
  url: string;
  el: HTMLImageElement | HTMLVideoElement | HTMLAudioElement;
}

export function PreviewPlayer({
  project,
  assetBlobs,
  playheadUs,
  playing,
  lang,
  onPlayheadChange,
  onPlayingChange,
}: {
  project: VideoProject;
  assetBlobs: ReadonlyMap<string, Blob>;
  playheadUs: number;
  playing: boolean;
  lang: StudioLang;
  onPlayheadChange: (us: number) => void;
  onPlayingChange: (next: boolean) => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [volume, setVolume] = React.useState(0.85);
  const [muted, setMuted] = React.useState(false);
  const [showSafeZone, setShowSafeZone] = React.useState(true);
  const mediaMapRef = React.useRef<Map<string, MediaEntry>>(new Map());
  const [mediaRevision, setMediaRevision] = React.useState(0);

  const durationUs = Math.max(US_PER_SECOND, getProjectDurationUs(project));
  const playheadRef = React.useRef(playheadUs);
  playheadRef.current = playheadUs;

  // Sync HTML media elements & Object URLs cleanly whenever assetBlobs change; revoke old URLs immediately!
  React.useEffect(() => {
    const currentMap = mediaMapRef.current;
    const validIds = new Set(project.assets.map((a) => a.id));

    // Remove stale entries
    for (const [id, entry] of currentMap.entries()) {
      if (!validIds.has(id) || !assetBlobs.has(id)) {
        if (entry.el instanceof HTMLMediaElement) {
          entry.el.pause();
          entry.el.removeAttribute("src");
          entry.el.load();
        }
        URL.revokeObjectURL(entry.url);
        currentMap.delete(id);
      }
    }

    // Add missing entries
    for (const asset of project.assets) {
      if (currentMap.has(asset.id)) continue;
      const blob = assetBlobs.get(asset.id);
      if (!blob) continue;

      const url = URL.createObjectURL(blob);
      if (asset.kind === "image") {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => setMediaRevision((r) => r + 1);
        img.src = url;
        currentMap.set(asset.id, { kind: "image", url, el: img });
      } else if (asset.kind === "video") {
        const vid = document.createElement("video");
        vid.preload = "auto";
        vid.playsInline = true;
        vid.muted = true; // Audio handled explicitly during play
        vid.onloadeddata = () => setMediaRevision((r) => r + 1);
        vid.onseeked = () => setMediaRevision((r) => r + 1);
        vid.src = url;
        currentMap.set(asset.id, { kind: "video", url, el: vid });
      } else {
        const aud = document.createElement("audio");
        aud.preload = "auto";
        aud.src = url;
        currentMap.set(asset.id, { kind: "audio", url, el: aud });
      }
    }
    setMediaRevision((r) => r + 1);
  }, [project.assets, assetBlobs]);

  // Revoke all Object URLs & pause all media on unmount
  React.useEffect(() => {
    const map = mediaMapRef.current;
    return () => {
      for (const entry of map.values()) {
        if (entry.el instanceof HTMLMediaElement) {
          entry.el.pause();
          entry.el.removeAttribute("src");
          entry.el.load();
        }
        URL.revokeObjectURL(entry.url);
      }
      map.clear();
    };
  }, []);

  // Draw current playhead frame onto canvas
  const drawAt = React.useCallback(
    (timeUs: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const state = computeFrameState(project, timeUs);

      // Sync video elements to their exact sourceTimeUs when scrubbing or playing
      for (const layer of state.visualLayers) {
        for (const id of [layer.clip.assetId, layer.clip.compareAssetId]) {
          if (!id) continue;
          const entry = mediaMapRef.current.get(id);
          if (entry && entry.el instanceof HTMLVideoElement && entry.el.readyState >= 1) {
            const targetSec = Math.min(
              Math.max(0, (entry.el.duration || 0) - 0.02),
              layer.sourceTimeUs / US_PER_SECOND,
            );
            if (Math.abs(entry.el.currentTime - targetSec) > (playing ? 0.18 : 0.04)) {
              try {
                entry.el.currentTime = targetSec;
              } catch {
                // ignore seek before metadata
              }
            }
          }
        }
      }

      renderFrameStateToCanvas(
        ctx,
        project,
        state,
        (assetId): DrawableMedia | null => {
          const entry = mediaMapRef.current.get(assetId);
          if (!entry) return null;
          if (entry.el instanceof HTMLImageElement) {
            return entry.el.complete && entry.el.naturalWidth > 0 ? entry.el : null;
          }
          if (entry.el instanceof HTMLVideoElement) {
            return entry.el.readyState >= 2 ? entry.el : null;
          }
          return null;
        },
        {
          width: canvas.width,
          height: canvas.height,
          showSafeZone,
        },
      );
    },
    [project, playing, showSafeZone],
  );

  // Redraw whenever project, playhead, media, or safeZone changes
  React.useEffect(() => {
    drawAt(playheadUs);
  }, [drawAt, playheadUs, mediaRevision]);

  // Playback loop + synced live audio (ONLY runs when user explicitly presses Play!)
  React.useEffect(() => {
    const entries = mediaMapRef.current;
    if (!playing) {
      for (const entry of entries.values()) {
        if (entry.el instanceof HTMLMediaElement && !entry.el.paused) {
          entry.el.pause();
        }
      }
      return;
    }

    let rafId = 0;
    let lastPerf = performance.now();
    let currentUs = playheadRef.current >= durationUs ? 0 : playheadRef.current;

    const tick = (now: number) => {
      const dtMs = Math.min(100, now - lastPerf);
      lastPerf = now;
      currentUs += Math.round(dtMs * 1000);

      if (currentUs >= durationUs) {
        currentUs = durationUs;
        onPlayheadChange(currentUs);
        onPlayingChange(false);
        return;
      }

      // Sync audible elements
      const state = computeFrameState(project, currentUs);
      const activeAudioIds = new Set<string>();
      for (const aLayer of state.audioLayers) {
        if (!aLayer.clip.assetId) continue;
        activeAudioIds.add(aLayer.clip.assetId);
        const entry = entries.get(aLayer.clip.assetId);
        if (entry && entry.el instanceof HTMLMediaElement) {
          const targetSec = aLayer.sourceTimeUs / US_PER_SECOND;
          entry.el.muted = muted;
          entry.el.volume = Math.max(0, Math.min(1, aLayer.effectiveGain * volume));
          entry.el.playbackRate = Math.max(0.25, Math.min(4, aLayer.clip.speed));
          if (Math.abs(entry.el.currentTime - targetSec) > 0.25) {
            try {
              entry.el.currentTime = targetSec;
            } catch {
              // ignore
            }
          }
          if (entry.el.paused) {
            void entry.el.play().catch(() => {});
          }
        }
      }
      for (const [id, entry] of entries.entries()) {
        if (entry.el instanceof HTMLMediaElement && !activeAudioIds.has(id)) {
          if (!entry.el.paused) entry.el.pause();
        }
      }

      onPlayheadChange(currentUs);
      drawAt(currentUs);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      for (const entry of entries.values()) {
        if (entry.el instanceof HTMLMediaElement && !entry.el.paused) {
          entry.el.pause();
        }
      }
    };
  }, [playing, durationUs, project, muted, volume, onPlayheadChange, onPlayingChange, drawAt]);

  // Preview resolution keeps UI crisp without wasting GPU memory
  const previewDims =
    project.canvas.aspectRatio === "9:16"
      ? { w: 540, h: 960 }
      : project.canvas.aspectRatio === "16:9"
        ? { w: 960, h: 540 }
        : { w: 720, h: 720 };

  return (
    <div className="flex h-full flex-col items-center justify-between gap-2 rounded-2xl border bg-[#160f16] p-3 text-white">
      {/* Top info bar */}
      <div className="flex w-full items-center justify-between gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-0.5 font-mono font-bold text-[#ffbea4]">
          <Maximize2 className="h-3 w-3" aria-hidden="true" />
          {project.canvas.aspectRatio} · {project.fps} FPS
        </span>
        <button
          type="button"
          aria-pressed={showSafeZone}
          onClick={() => setShowSafeZone((v) => !v)}
          className={`inline-flex min-h-[28px] items-center gap-1 rounded-md px-2 py-0.5 font-bold transition-colors ${
            showSafeZone
              ? "bg-primary/25 text-[#ffbea4]"
              : "bg-white/10 text-slate-300 hover:bg-white/20"
          }`}
        >
          <Shield className="h-3 w-3" aria-hidden="true" />
          {lang === "en" ? "Safe Zone" : "Vùng an toàn"}
        </button>
      </div>

      {/* Viewport canvas centered & aspect-preserved */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          data-testid="video-preview-canvas"
          width={previewDims.w}
          height={previewDims.h}
          className="max-h-[44vh] w-auto max-w-full rounded-xl border border-white/15 bg-black shadow-2xl lg:max-h-[48vh]"
          style={{
            aspectRatio: `${previewDims.w} / ${previewDims.h}`,
          }}
        />
      </div>

      {/* Scrub bar & transport controls */}
      <div className="w-full space-y-2">
        <input
          type="range"
          aria-label={lang === "en" ? "Timeline playhead" : "Con trỏ thời gian"}
          min={0}
          max={durationUs}
          step={Math.round(US_PER_SECOND / (project.fps || 30))}
          value={Math.min(playheadUs, durationUs)}
          onChange={(e) => {
            onPlayingChange(false);
            onPlayheadChange(Number(e.target.value));
          }}
          className="h-2 w-full cursor-pointer accent-[#ffb195]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={lang === "en" ? "Jump to start" : "Về đầu clip"}
              onClick={() => {
                onPlayingChange(false);
                onPlayheadChange(0);
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="preview-play-btn"
              aria-label={playing ? (lang === "en" ? "Pause" : "Tạm dừng") : (lang === "en" ? "Play" : "Phát")}
              onClick={() => onPlayingChange(!playing)}
              className="inline-flex h-9 min-w-[84px] items-center justify-center gap-1.5 rounded-xl bg-[#ffb195] px-3 text-xs font-extrabold text-slate-950 hover:bg-[#ffd4c4]"
            >
              {playing ? (
                <>
                  <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  {lang === "en" ? "Pause" : "Dừng"}
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  {lang === "en" ? "Play" : "Phát"}
                </>
              )}
            </button>
          </div>

          <span
            data-testid="preview-timecode"
            className="font-mono text-xs font-bold text-[#ffbea4]"
          >
            {formatTimecode(playheadUs, project.fps)} /{" "}
            {formatTimecode(durationUs, project.fps)}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={muted ? "Bật âm lượng" : "Tắt tiếng xem trước"}
              onClick={() => setMuted((m) => !m)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
            >
              {muted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-rose-300" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              aria-label={lang === "en" ? "Preview volume" : "Âm lượng xem trước"}
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                setMuted(false);
                setVolume(Number(e.target.value));
              }}
              className="w-16 accent-[#ffb195] sm:w-20"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
