"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import { SlidePreview } from "@/components/studio/slide-preview";
import {
  getStudioTheme,
  layoutNames,
  type StudioProject,
  type StudioSlide,
} from "@/lib/studio-model";

function ButterflySvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 48"
      width="42"
      height="32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 24C24 6 6 2 3 15C1 24 12 31 24 28C14 32 10 42 18 45C24 47 30 38 32 28"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M32 24C40 6 58 2 61 15C63 24 52 31 40 28C50 32 54 42 46 45C40 47 34 38 32 28"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="14" cy="14" r="1.8" fill="#fff" fillOpacity="0.85" />
      <circle cx="50" cy="14" r="1.8" fill="#fff" fillOpacity="0.85" />
      <circle cx="20" cy="38" r="1.4" fill="#fff" fillOpacity="0.75" />
      <circle cx="44" cy="38" r="1.4" fill="#fff" fillOpacity="0.75" />
      <path d="M32 16V34" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

const SLIDE_JEWEL_ACCENTS = [
  { name: "Tím Hoàng Gia", accent: "#a855f7", accent2: "#3b82f6" },
  { name: "Đỏ Ruby", accent: "#f43f5e", accent2: "#fb923c" },
  { name: "Xanh Sapphire", accent: "#38bdf8", accent2: "#6366f1" },
  { name: "Lục Bảo", accent: "#10b981", accent2: "#06b6d4" },
  { name: "Vàng Hoàng Kim", accent: "#f59e0b", accent2: "#ec4899" },
  { name: "Hồng Ngọc", accent: "#ec4899", accent2: "#8b5cf6" },
];

export interface ButterflyShowcaseItem {
  project: StudioProject;
  slide: StudioSlide;
  index: number;
  label?: string;
  accentHex?: string;
  accent2Hex?: string;
}

export function ButterflySlideStage({
  items,
  activeIndex,
  onChangeIndex,
  eyebrow = "SLIDE PRO",
  compact = false,
  fullscreen = false,
  onClose,
  hint,
  extraControls,
}: {
  items: ButterflyShowcaseItem[];
  activeIndex: number;
  onChangeIndex: (next: number) => void;
  eyebrow?: string;
  compact?: boolean;
  fullscreen?: boolean;
  onClose?: () => void;
  hint?: string;
  extraControls?: React.ReactNode;
}) {
  const safeIndex = Math.max(0, Math.min(activeIndex, Math.max(0, items.length - 1)));
  const prevRef = React.useRef(safeIndex);
  const [direction, setDirection] = React.useState<"next" | "prev">("next");
  const [motionMode, setMotionMode] = React.useState<"butterfly" | "silk">("butterfly");
  const touchStartX = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (safeIndex !== prevRef.current) {
      setDirection(safeIndex > prevRef.current ? "next" : "prev");
      prevRef.current = safeIndex;
    }
  }, [safeIndex]);

  const current = items[safeIndex];
  if (!current) return null;

  const prevItem = safeIndex > 0 ? items[safeIndex - 1] : null;
  const nextItem = safeIndex < items.length - 1 ? items[safeIndex + 1] : null;

  const theme = getStudioTheme(current.project.themeId);
  const jewel = SLIDE_JEWEL_ACCENTS[safeIndex % SLIDE_JEWEL_ACCENTS.length];
  const accentColor = current.accentHex ?? (items.length > 1 ? jewel.accent : `#${theme.accent}`);
  const accent2Color = current.accent2Hex ?? jewel.accent2;

  const enterClass =
    motionMode === "silk"
      ? "bf-enter-silk"
      : direction === "next"
        ? "bf-enter-next"
        : "bf-enter-prev";

  const pad2 = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      className={`butterfly-stage ${compact ? "compact" : ""} ${fullscreen ? "fullscreen" : ""}`}
      style={
        {
          "--bf-accent": accentColor,
          "--bf-accent-2": accent2Color,
          "--bf-glow": `${accentColor}66`,
        } as React.CSSProperties
      }
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const delta =
          (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        touchStartX.current = null;
        if (delta < -40 && safeIndex < items.length - 1) onChangeIndex(safeIndex + 1);
        else if (delta > 40 && safeIndex > 0) onChangeIndex(safeIndex - 1);
      }}
    >
      <div className="butterfly-halo-arc" aria-hidden="true" />
      <ButterflySvg className="butterfly-mote m1" />
      <ButterflySvg className="butterfly-mote m2" />
      <ButterflySvg className="butterfly-mote m3" />
      <ButterflySvg className="butterfly-mote m4" />

      <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" style={{ color: accentColor }} aria-hidden="true" />
          <span>Hiệu ứng cánh bướm 3D · Chuyển sắc theo trang</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setMotionMode((mode) => (mode === "butterfly" ? "silk" : "butterfly"))
            }
            className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90 transition hover:bg-white/20"
          >
            Chuyển cảnh: {motionMode === "butterfly" ? "Cánh bướm 3D" : "Lướt lụa"}
          </button>
          {extraControls}
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng trình chiếu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/25"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="butterfly-arena">
        {prevItem ? (
          <button
            type="button"
            className="butterfly-wing wing-left"
            aria-label={`Chuyển về trang ${safeIndex}: ${prevItem.slide.title}`}
            onClick={() => onChangeIndex(safeIndex - 1)}
          >
            <SlidePreview
              project={prevItem.project}
              slide={prevItem.slide}
              index={prevItem.index}
              label={`Xem trước trang ${safeIndex}`}
            />
          </button>
        ) : (
          <div className="butterfly-wing-placeholder" aria-hidden="true" />
        )}

        <div
          key={`${current.slide.id}-${safeIndex}`}
          className={`butterfly-center-wrap ${enterClass}`}
          onClick={() => {
            if (fullscreen && safeIndex < items.length - 1) onChangeIndex(safeIndex + 1);
          }}
        >
          <div className="butterfly-center-inner">
            <SlidePreview
              project={current.project}
              slide={current.slide}
              index={current.index}
              label={`Slide ${safeIndex + 1} — ${current.slide.title}`}
            />
          </div>
        </div>

        {nextItem ? (
          <button
            type="button"
            className="butterfly-wing wing-right"
            aria-label={`Chuyển sang trang ${safeIndex + 2}: ${nextItem.slide.title}`}
            onClick={() => onChangeIndex(safeIndex + 1)}
          >
            <SlidePreview
              project={nextItem.project}
              slide={nextItem.slide}
              index={nextItem.index}
              label={`Xem trước trang ${safeIndex + 2}`}
            />
          </button>
        ) : (
          <div className="butterfly-wing-placeholder" aria-hidden="true" />
        )}
      </div>

      <div className="butterfly-meta">
        <p className="butterfly-eyebrow">
          {eyebrow} · {pad2(safeIndex + 1)} / {pad2(items.length)} ·{" "}
          {layoutNames[current.slide.layout]}
        </p>
        <h3 className="butterfly-title">
          {current.label ?? (current.slide.title || current.project.name)}
        </h3>
      </div>

      <div className="butterfly-dock">
        <button
          type="button"
          className="butterfly-arrow"
          aria-label="Trang trước"
          disabled={safeIndex === 0}
          onClick={() => onChangeIndex(Math.max(0, safeIndex - 1))}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="butterfly-orbs no-scrollbar" role="tablist" aria-label="Chọn nhanh trang slide">
          {items.map((item, idx) => (
            <button
              key={`${item.slide.id}-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === safeIndex}
              aria-label={`Xem trang ${idx + 1}: ${item.label ?? item.slide.title}`}
              className={`butterfly-orb ${idx === safeIndex ? "active" : ""}`}
              onClick={() => onChangeIndex(idx)}
            >
              <SlidePreview
                project={item.project}
                slide={item.slide}
                index={item.index}
                label={`Thu nhỏ trang ${idx + 1}`}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          className="butterfly-arrow"
          aria-label="Trang sau"
          disabled={safeIndex >= items.length - 1}
          onClick={() => onChangeIndex(Math.min(items.length - 1, safeIndex + 1))}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {hint ? (
        <p className="relative z-10 mt-2 text-center text-[11px] text-white/60">{hint}</p>
      ) : null}
    </div>
  );
}
