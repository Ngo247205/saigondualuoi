"use client";

import * as React from "react";
import { RefreshCw, Sliders, Type, Volume2 } from "lucide-react";
import type { StudioLang } from "@/lib/video-studio/i18n";
import {
  US_PER_SECOND,
  dimensionsForAspect,
  type AspectRatio,
  type FitMode,
  type MediaAsset,
  type ShortMediaPolicy,
  type TimelineClip,
  type TransitionType,
  type VideoProject,
} from "@/lib/video-studio/schema";

export function InspectorPanel({
  project,
  selectedClip,
  lang,
  onUpdateClip,
  onReplaceClipAsset,
  onUpdateProjectCanvas,
}: {
  project: VideoProject;
  selectedClip: TimelineClip | null;
  lang: StudioLang;
  onUpdateClip: (clipId: string, patch: Partial<TimelineClip>) => void;
  onReplaceClipAsset: (
    clipId: string,
    asset: MediaAsset,
    policy: ShortMediaPolicy,
  ) => void;
  onUpdateProjectCanvas: (patch: {
    aspectRatio?: AspectRatio;
    background?: string;
    fps?: 24 | 30 | 60;
  }) => void;
}) {
  if (!selectedClip) {
    return (
      <div className="space-y-4 text-xs">
        <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
          <Sliders className="h-4 w-4 text-primary" aria-hidden="true" />
          {lang === "en" ? "Canvas & Project Settings" : "Khung hình & Dự án"}
        </h3>

        <div className="space-y-1.5">
          <span className="block font-bold">
            {lang === "en" ? "Aspect Ratio" : "Tỷ lệ khung hình"}
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(["9:16", "1:1", "16:9"] as AspectRatio[]).map((ratio) => {
              const d = dimensionsForAspect(ratio, "720p");
              const active = project.canvas.aspectRatio === ratio;
              return (
                <button
                  key={ratio}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateProjectCanvas({ aspectRatio: ratio })}
                  className={`rounded-xl border px-2 py-2 text-center font-bold transition-colors ${
                    active
                      ? "border-primary bg-primary/15 text-primary"
                      : "hover:bg-accent"
                  }`}
                >
                  <span className="block font-mono">{ratio}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {d.width}×{d.height}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="block space-y-1">
          <span className="font-bold">FPS</span>
          <select
            value={project.fps}
            onChange={(e) =>
              onUpdateProjectCanvas({ fps: Number(e.target.value) as 24 | 30 | 60 })
            }
            className="w-full rounded-xl border bg-background px-3 py-2 text-xs font-semibold"
          >
            <option value={24}>24 FPS (Điện ảnh)</option>
            <option value={30}>30 FPS (Mặc định mượt)</option>
            <option value={60}>60 FPS (Game highlight)</option>
          </select>
        </label>

        <label className="flex items-center justify-between gap-2 rounded-xl border p-2.5">
          <span className="font-bold">{lang === "en" ? "Background Color" : "Màu nền khung"}</span>
          <input
            type="color"
            value={project.canvas.background}
            onChange={(e) => onUpdateProjectCanvas({ background: e.target.value })}
            className="h-7 w-12 cursor-pointer rounded border-0 bg-transparent"
          />
        </label>

        <p className="rounded-xl border border-dashed p-3 text-[11px] text-muted-foreground">
          {lang === "en"
            ? "Select any clip on the timeline to adjust crop, scale, rotation, fades, volume, or text styling."
            : "Bấm chọn một clip bất kỳ trên timeline để chỉnh vừa khung, crop, xoay, phóng, mờ dần, âm lượng hoặc kiểu chữ."}
        </p>
      </div>
    );
  }

  const visualAssets = project.assets.filter(
    (a) => a.kind === "image" || a.kind === "video",
  );
  const currentAsset = selectedClip.assetId
    ? project.assets.find((a) => a.id === selectedClip.assetId)
    : null;

  return (
    <div className="space-y-4 text-xs">
      <div className="flex items-center justify-between gap-2 border-b pb-2">
        <div className="min-w-0">
          <span className="block font-mono text-[10px] font-bold uppercase text-primary">
            {selectedClip.kind}
          </span>
          <h3 className="truncate text-sm font-extrabold">{selectedClip.label}</h3>
        </div>
        <span className="shrink-0 rounded bg-muted px-2 py-0.5 font-mono text-[11px] font-bold">
          {(selectedClip.durationUs / US_PER_SECOND).toFixed(2)}s
        </span>
      </div>

      {/* Text Overlay Controls */}
      {selectedClip.kind === "text" && selectedClip.text ? (
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="flex items-center gap-1 font-bold">
              <Type className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {lang === "en" ? "Text content (UTF-8 Vietnamese)" : "Nội dung chữ (hỗ trợ dấu tiếng Việt)"}
            </span>
            <textarea
              data-testid="inspector-text-content"
              rows={3}
              value={selectedClip.text.content}
              onChange={(e) =>
                onUpdateClip(selectedClip.id, {
                  label: e.target.value.slice(0, 32) || "Chữ",
                  text: { ...selectedClip.text!, content: e.target.value },
                })
              }
              className="w-full rounded-xl border bg-background p-2.5 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-bold">{lang === "en" ? "Badge Pill" : "Nhãn góc (tùy chọn)"}</span>
            <input
              type="text"
              maxLength={32}
              value={selectedClip.text.badge ?? ""}
              onChange={(e) =>
                onUpdateClip(selectedClip.id, {
                  text: { ...selectedClip.text!, badge: e.target.value || undefined },
                })
              }
              placeholder="Ví dụ: BƯỚC 1, REVIEW..."
              className="w-full rounded-xl border bg-background px-2.5 py-1.5 text-xs"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">Cỡ chữ ({selectedClip.text.fontSize}px)</span>
              <input
                type="range"
                min={20}
                max={96}
                value={selectedClip.text.fontSize}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    text: { ...selectedClip.text!, fontSize: Number(e.target.value) },
                  })
                }
                className="w-full accent-primary"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">Căn lề</span>
              <select
                value={selectedClip.text.align}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    text: {
                      ...selectedClip.text!,
                      align: e.target.value as "left" | "center" | "right",
                    },
                  })
                }
                className="w-full rounded-lg border bg-background px-2 py-1 text-xs"
              >
                <option value="left">Trái</option>
                <option value="center">Giữa</option>
                <option value="right">Phải</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">Vị trí X ({Math.round(selectedClip.text.x * 100)}%)</span>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.02}
                value={selectedClip.text.x}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    text: { ...selectedClip.text!, x: Number(e.target.value) },
                  })
                }
                className="w-full accent-primary"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">Vị trí Y ({Math.round(selectedClip.text.y * 100)}%)</span>
              <input
                type="range"
                min={0.1}
                max={0.88}
                step={0.02}
                value={selectedClip.text.y}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    text: { ...selectedClip.text!, y: Number(e.target.value) },
                  })
                }
                className="w-full accent-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="flex flex-col items-center gap-1 rounded-lg border p-1.5">
              <span className="text-[10px] font-bold">Màu chữ</span>
              <input
                type="color"
                value={selectedClip.text.color}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    text: { ...selectedClip.text!, color: e.target.value },
                  })
                }
                className="h-6 w-10 cursor-pointer bg-transparent"
              />
            </label>
            <label className="flex flex-col items-center gap-1 rounded-lg border p-1.5">
              <span className="text-[10px] font-bold">Viền chữ</span>
              <input
                type="color"
                value={selectedClip.text.strokeColor}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    text: { ...selectedClip.text!, strokeColor: e.target.value },
                  })
                }
                className="h-6 w-10 cursor-pointer bg-transparent"
              />
            </label>
            <label className="flex flex-col items-center gap-1 rounded-lg border p-1.5">
              <span className="text-[10px] font-bold">Độ dày viền</span>
              <input
                type="number"
                min={0}
                max={10}
                value={selectedClip.text.strokeWidth}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    text: { ...selectedClip.text!, strokeWidth: Number(e.target.value) || 0 },
                  })
                }
                className="w-12 rounded border bg-background px-1 text-center font-mono"
              />
            </label>
          </div>
        </div>
      ) : null}

      {/* Visual Clip Controls */}
      {selectedClip.kind === "video" ||
      selectedClip.kind === "image" ||
      selectedClip.kind === "color" ? (
        <div className="space-y-3">
          {/* Replace slot media + short video policy */}
          {visualAssets.length > 0 ? (
            <div className="space-y-2 rounded-xl border bg-muted/30 p-2.5">
              <span className="flex items-center gap-1 font-bold">
                <RefreshCw className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {lang === "en" ? "Assign / Replace Media" : "Gán / Thay tệp cho cảnh"}
              </span>
              <select
                aria-label="Chọn tệp thay cho cảnh"
                value={selectedClip.assetId ?? ""}
                onChange={(e) => {
                  const chosen = visualAssets.find((a) => a.id === e.target.value);
                  if (chosen) {
                    onReplaceClipAsset(
                      selectedClip.id,
                      chosen,
                      selectedClip.shortMediaPolicy,
                    );
                  }
                }}
                className="w-full rounded-lg border bg-background px-2 py-1.5 text-xs"
              >
                <option value="">— Khung màu mẫu —</option>
                {visualAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.kind}
                    {a.durationUs ? ` · ${(a.durationUs / US_PER_SECOND).toFixed(1)}s` : ""})
                  </option>
                ))}
              </select>

              {currentAsset?.kind === "video" &&
              currentAsset.durationUs &&
              currentAsset.durationUs < selectedClip.durationUs ? (
                <div className="space-y-1">
                  <span className="block text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    Video ngắn hơn thời lượng cảnh ({(currentAsset.durationUs / US_PER_SECOND).toFixed(1)}s):
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onReplaceClipAsset(selectedClip.id, currentAsset, "hold-last-frame")
                      }
                      className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${
                        selectedClip.shortMediaPolicy === "hold-last-frame"
                          ? "border-primary bg-primary/15"
                          : ""
                      }`}
                    >
                      Giữ khung cuối
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onReplaceClipAsset(selectedClip.id, currentAsset, "trim-slot")
                      }
                      className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${
                        selectedClip.shortMediaPolicy === "trim-slot"
                          ? "border-primary bg-primary/15"
                          : ""
                      }`}
                    >
                      Rút ngắn timeline
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["cover", "Đầy khung"],
                ["contain", "Vừa khung"],
                ["fill", "Kéo khít"],
              ] as [FitMode, string][]
            ).map(([fit, label]) => (
              <button
                key={fit}
                type="button"
                aria-pressed={selectedClip.transform.fit === fit}
                onClick={() =>
                  onUpdateClip(selectedClip.id, {
                    transform: { ...selectedClip.transform, fit },
                  })
                }
                className={`rounded-lg border py-1.5 text-[11px] font-bold ${
                  selectedClip.transform.fit === fit
                    ? "border-primary bg-primary/15 text-primary"
                    : "hover:bg-accent"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">Phóng ({selectedClip.transform.scale.toFixed(2)}×)</span>
              <input
                type="range"
                min={0.4}
                max={2.5}
                step={0.05}
                value={selectedClip.transform.scale}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    transform: { ...selectedClip.transform, scale: Number(e.target.value) },
                  })
                }
                className="w-full accent-primary"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">Xoay ({selectedClip.transform.rotationDeg}°)</span>
              <input
                type="range"
                min={-180}
                max={180}
                step={5}
                value={selectedClip.transform.rotationDeg}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    transform: { ...selectedClip.transform, rotationDeg: Number(e.target.value) },
                  })
                }
                className="w-full accent-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">Dịch X ({Math.round(selectedClip.transform.x * 100)}%)</span>
              <input
                type="range"
                min={-0.5}
                max={0.5}
                step={0.02}
                value={selectedClip.transform.x}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    transform: { ...selectedClip.transform, x: Number(e.target.value) },
                  })
                }
                className="w-full accent-primary"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">Dịch Y ({Math.round(selectedClip.transform.y * 100)}%)</span>
              <input
                type="range"
                min={-0.5}
                max={0.5}
                step={0.02}
                value={selectedClip.transform.y}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, {
                    transform: { ...selectedClip.transform, y: Number(e.target.value) },
                  })
                }
                className="w-full accent-primary"
              />
            </label>
          </div>

          <details className="rounded-xl border p-2.5">
            <summary className="cursor-pointer font-bold">Cắt viền (Crop 4 cạnh)</summary>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["top", "bottom", "left", "right"] as const).map((side) => (
                <label key={side} className="space-y-0.5 text-[11px]">
                  <span>
                    {side}: {Math.round(selectedClip.transform.crop[side] * 100)}%
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={0.4}
                    step={0.02}
                    value={selectedClip.transform.crop[side]}
                    onChange={(e) =>
                      onUpdateClip(selectedClip.id, {
                        transform: {
                          ...selectedClip.transform,
                          crop: {
                            ...selectedClip.transform.crop,
                            [side]: Number(e.target.value),
                          },
                        },
                      })
                    }
                    className="w-full accent-primary"
                  />
                </label>
              ))}
            </div>
          </details>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">Chuyển cảnh vào</span>
              <select
                value={selectedClip.transitionIn.type}
                onChange={(e) => {
                  const type = e.target.value as TransitionType;
                  onUpdateClip(selectedClip.id, {
                    transitionIn: {
                      type,
                      durationUs:
                        type === "none"
                          ? 0
                          : selectedClip.transitionIn.durationUs || 300_000,
                    },
                  });
                }}
                className="w-full rounded-lg border bg-background px-2 py-1.5 text-xs"
              >
                <option value="none">Không</option>
                <option value="fade">Fade mờ</option>
                <option value="wipe-left">Wipe lướt</option>
                <option value="zoom">Zoom nhẹ</option>
                <option value="split-reveal">Kéo màn Trước/Sau</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-bold">Độ mờ ({Math.round(selectedClip.opacity * 100)}%)</span>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={selectedClip.opacity}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, { opacity: Number(e.target.value) })
                }
                className="w-full accent-primary"
              />
            </label>
          </div>
        </div>
      ) : null}

      {/* Fade & Audio Controls */}
      <div className="space-y-2.5 border-t pt-3">
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="font-bold">
              Fade vào ({(selectedClip.fadeInUs / US_PER_SECOND).toFixed(2)}s)
            </span>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={selectedClip.fadeInUs / US_PER_SECOND}
              onChange={(e) =>
                onUpdateClip(selectedClip.id, {
                  fadeInUs: Math.round(Number(e.target.value) * US_PER_SECOND),
                })
              }
              className="w-full accent-primary"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold">
              Fade ra ({(selectedClip.fadeOutUs / US_PER_SECOND).toFixed(2)}s)
            </span>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={selectedClip.fadeOutUs / US_PER_SECOND}
              onChange={(e) =>
                onUpdateClip(selectedClip.id, {
                  fadeOutUs: Math.round(Number(e.target.value) * US_PER_SECOND),
                })
              }
              className="w-full accent-primary"
            />
          </label>
        </div>

        {selectedClip.kind === "audio" || selectedClip.kind === "video" ? (
          <div className="space-y-2 rounded-xl border p-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 font-bold">
                <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Âm lượng ({Math.round(selectedClip.gain * 100)}%)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold">
                <input
                  type="checkbox"
                  checked={selectedClip.muted}
                  onChange={(e) =>
                    onUpdateClip(selectedClip.id, { muted: e.target.checked })
                  }
                  className="accent-primary"
                />
                Tắt tiếng
              </label>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              disabled={selectedClip.muted}
              value={selectedClip.gain}
              onChange={(e) =>
                onUpdateClip(selectedClip.id, { gain: Number(e.target.value) })
              }
              className="w-full accent-primary"
            />
            <label className="block space-y-1">
              <span className="font-bold">Tốc độ ({selectedClip.speed.toFixed(2)}×)</span>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.25}
                value={selectedClip.speed}
                onChange={(e) =>
                  onUpdateClip(selectedClip.id, { speed: Number(e.target.value) })
                }
                className="w-full accent-primary"
              />
            </label>
          </div>
        ) : null}
      </div>
    </div>
  );
}
