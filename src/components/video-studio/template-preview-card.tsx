"use client";

import * as React from "react";
import { Clock, Eye, Layers, ArrowRight, BookOpen, Camera, Gamepad2, MonitorPlay, ScanLine, ShoppingBag, Film } from "lucide-react";
import type { StudioLang } from "@/lib/video-studio/i18n";
import type { VideoTemplateSpec } from "@/lib/video-studio/templates";

const thumbnails: Record<string, typeof Film> = {
  "review-15s": ShoppingBag,
  "quick-learn-30s": BookOpen,
  "diary-12s": Camera,
  "before-after-10s": ScanLine,
  "game-highlight-18s": Gamepad2,
  "screen-explainer-24s": MonitorPlay,
};

export function TemplatePreviewCard({
  template,
  lang,
  selected = false,
  onSelect,
}: {
  template: VideoTemplateSpec;
  lang: StudioLang;
  selected?: boolean;
  onSelect: (template: VideoTemplateSpec) => void;
}) {
  const [previewActive, setPreviewActive] = React.useState(false);
  const Thumbnail = thumbnails[template.id] ?? Film;
  const [slotIndex, setSlotIndex] = React.useState(0);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  React.useEffect(() => {
    if (!previewActive || reducedMotion) return;
    const id = window.setTimeout(() => {
      setSlotIndex((prev) => (prev + 1) % template.slots.length);
    }, template.slots[slotIndex].durationSec * 1000);
    return () => window.clearTimeout(id);
  }, [previewActive, reducedMotion, template.slots, slotIndex]);

  const activeSlot = template.slots[slotIndex] ?? template.slots[0];

  return (
    <article
      className={`cut-card group flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors ${
        selected
          ? "border-primary ring-1 ring-primary"
          : "border-border hover:border-primary/60"
      }`}
    >
      {/* Muted visual motion preview (never plays audio automatically) */}
      <div
        className="cut-cover relative flex flex-col justify-between overflow-hidden p-3.5 text-white"
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
          <span className="rounded-md bg-black/45 px-2 py-0.5 font-mono">
            {template.aspectRatio} · {template.totalDurationSec}s
          </span>
          <button
            type="button"
            aria-pressed={reducedMotion ? undefined : previewActive}
            aria-label={
              lang === "en"
                ? `Preview ${template.nameEn} rhythm`
                : `Xem mẫu nhịp ${template.nameVi}`
            }
            onClick={(e) => {
              e.stopPropagation();
              if (!reducedMotion) {
                setPreviewActive((v) => !v);
                setSlotIndex(0);
              }
              if (reducedMotion) {
                setSlotIndex((prev) => (prev + 1) % template.slots.length);
              }
            }}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {reducedMotion ? (lang === "vi" ? "Cảnh tiếp" : "Next scene") : previewActive
              ? lang === "en"
                ? "Stop"
                : "Dừng mẫu"
              : lang === "en"
                ? "Preview"
                : "Xem mẫu"}
          </button>
        </div>

        {/* Dynamic storyboard frame mock reflecting active slot */}
        <div className="my-auto flex items-center gap-4 px-2">
          <Thumbnail size={36} strokeWidth={1.5} className="shrink-0 text-[#ffceb6]" aria-hidden="true" />
          <div>
            <p className="font-mono text-[11px] text-[#ffceb6]">
              {lang === "en" ? activeSlot.roleEn : activeSlot.roleVi} · {activeSlot.durationSec}s
            </p>
            <p className="mt-1 line-clamp-2 text-sm font-bold">
              {activeSlot.overlay
                ? lang === "en" ? activeSlot.overlay.defaultTextEn : activeSlot.overlay.defaultTextVi
                : activeSlot.captionVi}
            </p>
          </div>
        </div>

        {/* Rhythm bar proportional to real slot durations */}
        <div className="flex gap-1" aria-hidden="true">
          {template.slots.map((slot, i) => (
            <div
              key={slot.id}
              style={{ flex: slot.durationSec }}
              className={`h-1.5 rounded-full transition-all ${
                i === slotIndex
                  ? "bg-[#ffba99]"
                  : "bg-white/30"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Metadata & Select button */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5">
            <Layers className="h-3 w-3 text-primary" aria-hidden="true" />
            {template.slots.length} {lang === "en" ? "scenes" : "cảnh"}
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 font-mono">
            <Clock className="h-3 w-3 text-primary" aria-hidden="true" />
            {template.rhythmLabel}
          </span>
        </div>

        <h3 className="mt-2 text-base font-extrabold tracking-tight">
          {lang === "en" ? template.nameEn : template.nameVi}
        </h3>
        <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
          {lang === "en" ? template.taglineEn : template.taglineVi}
        </p>

        <button
          type="button"
          onClick={() => onSelect(template)}
          className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-extrabold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          {selected
            ? lang === "en"
              ? "Selected"
              : "Đang chọn mẫu này"
            : lang === "en"
              ? "Use Template"
              : "Chọn mẫu này"}
        </button>
      </div>
    </article>
  );
}
