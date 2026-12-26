"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Eye,
  EyeOff,
  Magnet,
  Plus,
  Scissors,
  Trash2,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { StudioLang } from "@/lib/video-studio/i18n";
import {
  US_PER_SECOND,
  formatSecondsShort,
  type TimelineClip,
  type VideoProject,
} from "@/lib/video-studio/schema";
import { getProjectDurationUs } from "@/lib/video-studio/timeline";

export function TimelinePanel({
  project,
  playheadUs,
  selectedClipId,
  lang,
  onSelectClip,
  onSeek,
  onSplitAtPlayhead,
  onDuplicateClip,
  onDeleteClip,
  onToggleSnap,
  onToggleTrackMute,
  onToggleTrackHidden,
  onAddTextClip,
  onBeginDrag,
  onMoveClip,
  onTrimStart,
  onTrimEnd,
  onEndDrag,
}: {
  project: VideoProject;
  playheadUs: number;
  selectedClipId: string | null;
  lang: StudioLang;
  onSelectClip: (clipId: string | null) => void;
  onSeek: (us: number) => void;
  onSplitAtPlayhead: () => void;
  onDuplicateClip: (clipId: string) => void;
  onDeleteClip: (clipId: string, ripple: boolean) => void;
  onToggleSnap: () => void;
  onToggleTrackMute: (trackId: string) => void;
  onToggleTrackHidden: (trackId: string) => void;
  onAddTextClip: () => void;
  onBeginDrag: () => void;
  onMoveClip: (clipId: string, startUs: number) => void;
  onTrimStart: (clipId: string, newStartUs: number) => void;
  onTrimEnd: (clipId: string, newEndUs: number) => void;
  onEndDrag: () => void;
}) {
  const [pxPerSec, setPxPerSec] = React.useState(64);
  const [panelHeight, setPanelHeight] = React.useState(230);
  const pinchRef = React.useRef<{ dist: number; startPx: number } | null>(null);
  const tracksScrollRef = React.useRef<HTMLDivElement>(null);

  const durationUs = Math.max(10 * US_PER_SECOND, getProjectDurationUs(project) + 2 * US_PER_SECOND);
  const totalSec = Math.ceil(durationUs / US_PER_SECOND);
  const timelineWidth = Math.max(520, totalSec * pxPerSec);

  const selectedClip: TimelineClip | null = React.useMemo(() => {
    if (!selectedClipId) return null;
    for (const t of project.tracks) {
      const c = t.clips.find((item) => item.id === selectedClipId);
      if (c) return c;
    }
    return null;
  }, [project.tracks, selectedClipId]);

  const assetMap = React.useMemo(
    () => new Map(project.assets.map((a) => [a.id, a])),
    [project.assets],
  );

  const usToPx = (us: number) => (us / US_PER_SECOND) * pxPerSec;
  const pxToUs = (px: number) => Math.max(0, Math.round((px / pxPerSec) * US_PER_SECOND));

  // Pointer drag handler for move / trimLeft / trimRight (commits as 1 single undo transaction!)
  const startClipPointer = (
    e: React.PointerEvent,
    clip: TimelineClip,
    mode: "move" | "trim-start" | "trim-end",
  ) => {
    e.stopPropagation();
    onSelectClip(clip.id);
    onBeginDrag();

    const startX = e.clientX;
    const origStart = clip.startUs;
    const origEnd = clip.startUs + clip.durationUs;

    const handleMove = (ev: PointerEvent) => {
      const dxPx = ev.clientX - startX;
      const deltaUs = Math.round((dxPx / pxPerSec) * US_PER_SECOND);
      if (mode === "move") {
        onMoveClip(clip.id, Math.max(0, origStart + deltaUs));
      } else if (mode === "trim-start") {
        onTrimStart(clip.id, origStart + deltaUs);
      } else {
        onTrimEnd(clip.id, origEnd + deltaUs);
      }
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      onEndDrag();
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  // Resizable timeline height handle (desktop)
  const startResizeHeight = (e: React.PointerEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = panelHeight;
    const onMove = (ev: PointerEvent) => {
      const next = Math.max(170, Math.min(440, startH + (startY - ev.clientY)));
      setPanelHeight(next);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Two-finger pinch zoom on touch screens
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), startPx: pxPerSec };
    }
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const ratio = Math.hypot(dx, dy) / Math.max(1, pinchRef.current.dist);
      setPxPerSec(Math.max(24, Math.min(180, Math.round(pinchRef.current.startPx * ratio))));
    }
  };
  const onTouchEnd = () => {
    pinchRef.current = null;
  };

  const seekFromRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, e.clientX - rect.left);
    onSeek(pxToUs(x));
  };

  return (
    <section
      aria-label="Timeline chỉnh sửa video"
      className="flex flex-col rounded-2xl border bg-card"
      style={{ minHeight: `${panelHeight}px` }}
    >
      {/* Desktop resize grip */}
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Kéo để đổi chiều cao timeline"
        onPointerDown={startResizeHeight}
        className="hidden h-2 cursor-row-resize items-center justify-center rounded-t-2xl hover:bg-primary/15 lg:flex"
      >
        <span className="h-1 w-12 rounded-full bg-border" />
      </div>

      {/* Timeline Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="timeline-split-btn"
            disabled={!selectedClip}
            onClick={onSplitAtPlayhead}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold hover:bg-accent disabled:opacity-40"
          >
            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "en" ? "Split (S)" : "Tách (S)"}
          </button>
          <button
            type="button"
            disabled={!selectedClip}
            onClick={() => selectedClip && onDuplicateClip(selectedClip.id)}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold hover:bg-accent disabled:opacity-40"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "en" ? "Duplicate" : "Nhân đôi"}
          </button>
          <button
            type="button"
            data-testid="timeline-delete-btn"
            disabled={!selectedClip}
            onClick={() => selectedClip && onDeleteClip(selectedClip.id, false)}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold hover:bg-destructive/15 hover:text-destructive disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "en" ? "Delete" : "Xóa"}
          </button>
          <button
            type="button"
            disabled={!selectedClip}
            onClick={() => selectedClip && onDeleteClip(selectedClip.id, true)}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold hover:bg-destructive/15 hover:text-destructive disabled:opacity-40"
          >
            {lang === "en" ? "Ripple Del" : "Xóa & dồn"}
          </button>
          <button
            type="button"
            data-testid="timeline-add-text-btn"
            onClick={onAddTextClip}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "en" ? "Add Text" : "Thêm chữ"}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={project.snapEnabled}
            onClick={onToggleSnap}
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${
              project.snapEnabled
                ? "border-primary bg-primary/15 text-primary"
                : "text-muted-foreground"
            }`}
          >
            <Magnet className="h-3.5 w-3.5" aria-hidden="true" />
            {project.snapEnabled
              ? lang === "en"
                ? "Snap On"
                : "Hút mốc"
              : lang === "en"
                ? "Snap Off"
                : "Tắt hút"}
          </button>

          <button
            type="button"
            aria-label={lang === "en" ? "Zoom out timeline" : "Thu nhỏ timeline"}
            onClick={() => setPxPerSec((p) => Math.max(24, p - 14))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border hover:bg-accent"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={lang === "en" ? "Zoom in timeline" : "Phóng to timeline"}
            onClick={() => setPxPerSec((p) => Math.min(180, p + 14))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border hover:bg-accent"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Accessible / Touch alternative controls for moving & trimming selected clip (no drag-only!) */}
      {selectedClip ? (
        <div className="flex flex-wrap items-center gap-1.5 border-b bg-primary/5 px-3 py-1.5 text-[11px]">
          <span className="max-w-[140px] truncate font-bold text-primary">
            {selectedClip.label}
          </span>
          <button
            type="button"
            onClick={() => {
              onBeginDrag();
              onMoveClip(selectedClip.id, Math.max(0, selectedClip.startUs - 250_000));
              onEndDrag();
            }}
            className="inline-flex items-center gap-0.5 rounded border bg-background px-2 py-1 font-bold hover:bg-accent"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" /> -0.25s
          </button>
          <button
            type="button"
            onClick={() => {
              onBeginDrag();
              onMoveClip(selectedClip.id, selectedClip.startUs + 250_000);
              onEndDrag();
            }}
            className="inline-flex items-center gap-0.5 rounded border bg-background px-2 py-1 font-bold hover:bg-accent"
          >
            +0.25s <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="trim-end-shorter-btn"
            onClick={() => {
              onBeginDrag();
              onTrimEnd(
                selectedClip.id,
                selectedClip.startUs + selectedClip.durationUs - 500_000,
              );
              onEndDrag();
            }}
            className="rounded border bg-background px-2 py-1 font-bold hover:bg-accent"
          >
            Cắt đuôi -0.5s
          </button>
          <button
            type="button"
            onClick={() => {
              onBeginDrag();
              onTrimEnd(
                selectedClip.id,
                selectedClip.startUs + selectedClip.durationUs + 500_000,
              );
              onEndDrag();
            }}
            className="rounded border bg-background px-2 py-1 font-bold hover:bg-accent"
          >
            Kéo đuôi +0.5s
          </button>
        </div>
      ) : null}

      {/* Track headers + Scrollable lane canvas */}
      <div
        className="flex flex-1 overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Left Track Headers */}
        <div className="w-[104px] shrink-0 border-r bg-muted/30 sm:w-[132px]">
          <div className="flex h-7 items-center border-b px-2 font-mono text-[10px] font-bold text-muted-foreground">
            TRACKS
          </div>
          {project.tracks.map((track) => (
            <div
              key={track.id}
              className="flex h-14 items-center justify-between gap-1 border-b px-2 text-[11px] font-bold"
            >
              <span className="truncate">{track.name}</span>
              <div className="flex shrink-0 items-center gap-0.5">
                {track.type !== "overlay" ? (
                  <button
                    type="button"
                    aria-label={`${track.muted ? "Bật tiếng" : "Tắt tiếng"} ${track.name}`}
                    onClick={() => onToggleTrackMute(track.id)}
                    className={`rounded p-1 hover:bg-accent ${track.muted ? "text-rose-500" : "text-muted-foreground"}`}
                  >
                    {track.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                ) : null}
                {track.type !== "audio" ? (
                  <button
                    type="button"
                    aria-label={`${track.hidden ? "Hiện" : "Ẩn"} ${track.name}`}
                    onClick={() => onToggleTrackHidden(track.id)}
                    className={`rounded p-1 hover:bg-accent ${track.hidden ? "text-amber-500" : "text-muted-foreground"}`}
                  >
                    {track.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        {/* Scrollable Ruler + Clip Lanes */}
        <div ref={tracksScrollRef} className="relative flex-1 overflow-x-auto overflow-y-auto">
          <div className="relative" style={{ width: `${timelineWidth}px` }}>
            {/* Time Ruler */}
            <div
              onClick={seekFromRulerClick}
              className="relative h-7 cursor-pointer border-b bg-muted/20 select-none"
            >
              {Array.from({ length: totalSec + 1 }, (_, sec) => (
                <div
                  key={sec}
                  style={{ left: `${sec * pxPerSec}px` }}
                  className="absolute top-0 bottom-0 border-l border-border/70 pl-1 font-mono text-[10px] text-muted-foreground"
                >
                  {sec}s
                </div>
              ))}
            </div>

            {/* Track Lanes */}
            {project.tracks.map((track) => (
              <div
                key={track.id}
                onClick={() => onSelectClip(null)}
                className={`relative h-14 border-b ${
                  track.hidden || track.muted ? "opacity-55" : ""
                }`}
              >
                {track.clips.map((clip) => {
                  const leftPx = usToPx(clip.startUs);
                  const widthPx = Math.max(28, usToPx(clip.durationUs));
                  const isSelected = clip.id === selectedClipId;
                  const asset = clip.assetId ? assetMap.get(clip.assetId) : null;
                  const colorTone =
                    track.type === "video"
                      ? "bg-[#914146] border-[#ffbda3]"
                      : track.type === "overlay"
                        ? "bg-[#704466] border-[#eab4db]"
                        : "bg-[#32615a] border-[#9ed8ca]";

                  return (
                    <div
                      key={clip.id}
                      data-testid={`timeline-clip-${clip.id}`}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectClip(clip.id);
                        }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectClip(clip.id);
                      }}
                      onPointerDown={(e) => startClipPointer(e, clip, "move")}
                      style={{
                        left: `${leftPx}px`,
                        width: `${widthPx}px`,
                      }}
                      className={`absolute top-1.5 bottom-1.5 flex cursor-grab items-center overflow-hidden rounded-lg border-2 text-white shadow-sm select-none active:cursor-grabbing ${colorTone} ${
                        isSelected ? "ring-2 ring-amber-300 ring-offset-1 ring-offset-background" : "border-white/25"
                      }`}
                    >
                      {/* Sparse thumbnail strip or waveform visual */}
                      {asset?.thumbnails && asset.thumbnails.length > 0 ? (
                        <div className="pointer-events-none absolute inset-0 flex opacity-45">
                          {asset.thumbnails.map((src, idx) => (
                            <img
                              key={idx}
                              src={src}
                              alt=""
                              className="h-full flex-1 object-cover"
                            />
                          ))}
                        </div>
                      ) : asset?.waveform && asset.waveform.length > 0 ? (
                        <div className="pointer-events-none absolute inset-0 flex items-end gap-[1px] px-2 pb-1 opacity-45">
                          {asset.waveform.slice(0, 36).map((amp, i) => (
                            <span
                              key={i}
                              className="flex-1 rounded-t bg-white"
                              style={{ height: `${Math.max(12, Math.round(amp * 90))}%` }}
                            />
                          ))}
                        </div>
                      ) : null}

                      {/* Left Trim Handle */}
                      <div
                        role="presentation"
                        title="Kéo cắt đầu clip"
                        onPointerDown={(e) => startClipPointer(e, clip, "trim-start")}
                        className="z-10 h-full w-2.5 shrink-0 cursor-ew-resize bg-black/35 hover:bg-amber-300"
                      />

                      <div className="relative z-10 min-w-0 flex-1 px-1.5">
                        <span className="block truncate text-[11px] font-extrabold drop-shadow">
                          {clip.label}
                        </span>
                        <span className="block font-mono text-[9px] text-white/90">
                          {formatSecondsShort(clip.durationUs)}
                        </span>
                      </div>

                      {/* Right Trim Handle */}
                      <div
                        role="presentation"
                        title="Kéo cắt cuối clip"
                        onPointerDown={(e) => startClipPointer(e, clip, "trim-end")}
                        className="z-10 h-full w-2.5 shrink-0 cursor-ew-resize bg-black/35 hover:bg-amber-300"
                      />
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Playhead Red/Cyan Needle */}
            <div
              aria-hidden="true"
              style={{ left: `${usToPx(playheadUs)}px` }}
              className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
            >
              <div className="-ml-1.5 h-3 w-3.5 rounded-b-sm bg-amber-400" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
