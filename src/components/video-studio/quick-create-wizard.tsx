"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Film,
  Sparkles,
  Upload,
} from "lucide-react";
import type { StudioLang } from "@/lib/video-studio/i18n";
import { probeLocalMediaFile } from "@/lib/video-studio/media-probe";
import { generateSampleBundle } from "@/lib/video-studio/sample-media";
import {
  US_PER_SECOND,
  type MediaAsset,
  type ShortMediaPolicy,
  type VideoProject,
} from "@/lib/video-studio/schema";
import {
  VIDEO_TEMPLATES,
  instantiateTemplate,
  type VideoTemplateSpec,
} from "@/lib/video-studio/templates";
import { TemplatePreviewCard } from "./template-preview-card";

export function QuickCreateWizard({
  lang,
  initialTemplateId,
  onCancel,
  onComplete,
}: {
  lang: StudioLang;
  initialTemplateId?: string;
  onCancel: () => void;
  onComplete: (
    project: VideoProject,
    blobs: Map<string, Blob>,
    openExportImmediately: boolean,
  ) => void;
}) {
  const [step, setStep] = React.useState<1 | 2 | 3>(initialTemplateId ? 2 : 1);
  const [template, setTemplate] = React.useState<VideoTemplateSpec>(
    () =>
      VIDEO_TEMPLATES.find((t) => t.id === initialTemplateId) ??
      VIDEO_TEMPLATES[0],
  );
  const [assets, setAssets] = React.useState<MediaAsset[]>([]);
  const [blobs, setBlobs] = React.useState<Map<string, Blob>>(new Map());
  const [audioAsset, setAudioAsset] = React.useState<MediaAsset | null>(null);
  const [shortPolicy, setShortPolicy] =
    React.useState<ShortMediaPolicy>("hold-last-frame");
  const [headline, setHeadline] = React.useState("");
  const [cta, setCta] = React.useState("");
  const [errors, setErrors] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setBusy(true);
    const nextErrors: string[] = [];
    const addedAssets: MediaAsset[] = [];
    const nextBlobs = new Map(blobs);
    let nextAudio = audioAsset;

    for (const file of Array.from(fileList)) {
      const res = await probeLocalMediaFile(file);
      if (!res.ok) {
        nextErrors.push(`${res.fileName}: ${res.error}`);
      } else {
        if (res.warning) nextErrors.push(res.warning);
        nextBlobs.set(res.asset.id, res.blob);
        if (res.asset.kind === "audio") {
          nextAudio = res.asset;
        } else {
          addedAssets.push(res.asset);
        }
      }
    }

    setBlobs(nextBlobs);
    setAssets((prev) => [...prev, ...addedAssets]);
    setAudioAsset(nextAudio);
    setErrors(nextErrors);
    setBusy(false);
  };

  const loadSampleScenes = async () => {
    setBusy(true);
    setErrors([]);
    try {
      const bundle = await generateSampleBundle();
      setAssets(bundle.visualAssets);
      setAudioAsset(bundle.audioAsset);
      setBlobs(bundle.blobs);
    } finally {
      setBusy(false);
    }
  };

  const moveAsset = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= assets.length) return;
    setAssets((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const buildAndFinish = (openExport: boolean) => {
    const project = instantiateTemplate(template, assets, {
      lang,
      headlineOverride: headline,
      ctaOverride: cta,
      shortMediaPolicy: shortPolicy,
      audioAsset,
    });
    onComplete(project, blobs, openExport);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {lang === "en" ? "Back" : "Quay lại"}
        </button>

        <ol className="flex items-center gap-1 text-[11px] font-bold sm:gap-2 sm:text-xs">
          {[
            [1, lang === "en" ? "1. Template" : "1. Chọn mẫu"],
            [2, lang === "en" ? "2. Media & Order" : "2. Chọn tệp & xếp cảnh"],
            [3, lang === "en" ? "3. Headline & Export" : "3. Sửa chữ & Xuất"],
          ].map(([num, label]) => (
            <li
              key={String(num)}
              className={`rounded-xl px-2 py-1 sm:px-3 ${
                step === num
                  ? "bg-primary text-primary-foreground"
                  : step > Number(num)
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {label}
            </li>
          ))}
        </ol>
      </div>

      {/* Step 1: Pick Template */}
      {step === 1 ? (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold">
              {lang === "en"
                ? "Step 1 · Pick one of 6 rhythmic templates"
                : "Bước 1 · Chọn mẫu dựng"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {lang === "en"
                ? "Each template defines its own scene durations, framing rules, transitions, and text timing."
                : "Xem trước nhịp cắt và thời lượng từng cảnh, sau đó chọn mẫu để thêm tệp."}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VIDEO_TEMPLATES.map((tpl) => (
              <TemplatePreviewCard
                key={tpl.id}
                template={tpl}
                lang={lang}
                selected={template.id === tpl.id}
                onSelect={(chosen) => {
                  setTemplate(chosen);
                  setStep(2);
                }}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Step 2: Import, Reorder, Replace missing & handle short videos */}
      {step === 2 ? (
        <section className="space-y-4 rounded-2xl border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">
                {lang === "en"
                  ? `Step 2 · Add files for "${template.nameEn}" (${template.slots.length} scenes)`
                  : `Bước 2 · Chọn tệp cho "${template.nameVi}" (${template.slots.length} cảnh · ${template.rhythmLabel})`}
              </h2>
              <p className="text-xs text-muted-foreground">
                {lang === "en"
                  ? "Surplus files stay in your media library; missing scenes can be replaced anytime."
                  : "Cảnh thiếu tệp sẽ có nút thay sau; tệp dư vẫn được giữ trong thư viện tài nguyên."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,audio/*"
                className="hidden"
                onChange={(e) => {
                  void handleFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-extrabold text-primary-foreground hover:bg-primary/90"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {lang === "en" ? "Select Files" : "Chọn ảnh / video / nhạc"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void loadSampleScenes()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold hover:bg-accent"
              >
                <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                {lang === "en" ? "Load Sample Scenes" : "Dùng cảnh mẫu cục bộ"}
              </button>
            </div>
          </div>

          {errors.length > 0 ? (
            <div role="alert" className="space-y-1 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
              {errors.map((err, i) => (
                <p key={i}>{err}</p>
              ))}
            </div>
          ) : null}

          {/* Slot assignment preview */}
          <div className="space-y-2">
            {template.slots.map((slot, idx) => {
              const assigned = assets[idx];
              return (
                <div
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 font-mono font-extrabold text-primary">
                      0{idx + 1}
                    </span>
                    <div>
                      <p className="font-bold">
                        {lang === "en" ? slot.roleEn : slot.roleVi} ·{" "}
                        <span className="font-mono text-primary">{slot.durationSec}s</span>
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {assigned
                          ? `${assigned.name} (${assigned.kind}${
                              assigned.durationUs
                                ? ` · ${(assigned.durationUs / US_PER_SECOND).toFixed(1)}s`
                                : ""
                            })`
                          : lang === "en"
                            ? "Empty slot — color card until replaced"
                            : "Chưa gán tệp — dùng khung màu mẫu, có thể thay bất cứ lúc nào"}
                      </p>
                    </div>
                  </div>

                  {assigned ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label="Đưa cảnh lên"
                        onClick={() => moveAsset(idx, -1)}
                        className="rounded-lg border p-1.5 hover:bg-accent disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx >= assets.length - 1}
                        aria-label="Đưa cảnh xuống"
                        onClick={() => moveAsset(idx, 1)}
                        className="rounded-lg border p-1.5 hover:bg-accent disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {assets.length > template.slots.length ? (
            <p className="text-xs font-semibold text-primary">
              +{assets.length - template.slots.length} tệp dư sẽ được giữ sẵn trong Thư viện tài nguyên.
            </p>
          ) : null}

          {/* Short-video handling rule */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/30 p-3 text-xs">
            <span className="font-bold">
              {lang === "en"
                ? "If a video is shorter than its template slot:"
                : "Khi video ngắn hơn thời lượng cảnh mẫu:"}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                aria-pressed={shortPolicy === "hold-last-frame"}
                onClick={() => setShortPolicy("hold-last-frame")}
                className={`rounded-lg border px-3 py-1 font-bold ${
                  shortPolicy === "hold-last-frame"
                    ? "border-primary bg-primary/15 text-primary"
                    : ""
                }`}
              >
                Giữ khung cuối (không méo tiếng)
              </button>
              <button
                type="button"
                aria-pressed={shortPolicy === "trim-slot"}
                onClick={() => setShortPolicy("trim-slot")}
                className={`rounded-lg border px-3 py-1 font-bold ${
                  shortPolicy === "trim-slot"
                    ? "border-primary bg-primary/15 text-primary"
                    : ""
                }`}
              >
                Rút ngắn timeline
              </button>
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-xl border px-4 py-2 text-xs font-bold hover:bg-accent"
            >
              ← Đổi mẫu
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-primary px-5 text-xs font-extrabold text-primary-foreground hover:bg-primary/90"
            >
              Tiếp tục sửa tiêu đề <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 3: Edit Headline & CTA, enter Timeline or Export */}
      {step === 3 ? (
        <section className="space-y-4 rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-extrabold">
            {lang === "en"
              ? "Step 3 · Customize Headline & CTA"
              : "Bước 3 · Sửa tiêu đề mở đầu và lời kêu gọi CTA"}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-bold">
              <span>{lang === "en" ? "Opening Headline" : "Tiêu đề cảnh mở đầu"}</span>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={template.slots[0]?.overlay?.defaultTextVi ?? "Tiêu đề mở đầu"}
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm font-normal"
              />
            </label>
            <label className="space-y-1 text-xs font-bold">
              <span>{lang === "en" ? "Closing CTA" : "Lời kêu gọi cuối clip (CTA)"}</span>
              <input
                type="text"
                value={cta}
                onChange={(e) => setCta(e.target.value)}
                placeholder={
                  template.slots[template.slots.length - 1]?.overlay?.defaultTextVi ??
                  "Lưu lại & thực hành ngay →"
                }
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm font-normal"
              />
            </label>
          </div>

          <div className="rounded-xl border bg-muted/30 p-3.5 text-xs text-muted-foreground">
            <strong className="text-foreground">
              {template.nameVi} ({template.rhythmLabel} · {template.aspectRatio})
            </strong>
            <p className="mt-1">
              Đã ghép {Math.min(assets.length, template.slots.length)}/{template.slots.length} cảnh
              {audioAsset ? ` · Nhạc nền: ${audioAsset.name}` : ""}. Bạn có thể chuyển sang giao diện
              nâng cao (giữ toàn bộ chỉnh sửa) hoặc xuất video ngay.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-xl border px-4 py-2 text-xs font-bold hover:bg-accent"
            >
              ← Quay lại xếp tệp
            </button>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => buildAndFinish(false)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-primary/60 bg-primary/10 px-4 text-xs font-extrabold text-primary hover:bg-primary/20"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Mở bản dựng nâng cao (Timeline)
              </button>
              <button
                type="button"
                onClick={() => buildAndFinish(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-primary px-5 text-xs font-extrabold text-primary-foreground hover:bg-primary/90"
              >
                <Film className="h-4 w-4" aria-hidden="true" />
                Xem &amp; Xuất video ngay
              </button>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
