"use client";

import * as React from "react";
import Link from "next/link";
import { AudioLines, CheckCircle2, FileJson, Sparkles, Wand2 } from "lucide-react";
import type { StudioLang } from "@/lib/video-studio/i18n";
import type { MediaAsset, TransitionType, VideoProject } from "@/lib/video-studio/schema";
import {
  parsePromptToStoryboard,
  storyboardToProject,
  type StoryboardPlan,
} from "@/lib/video-studio/storyboard";

export function StoryboardPanel({
  lang,
  assets,
  onApplyProject,
}: {
  lang: StudioLang;
  assets: MediaAsset[];
  onApplyProject: (project: VideoProject) => void;
}) {
  const [prompt, setPrompt] = React.useState("Giới thiệu khóa CSS 15 giây, 4 cảnh");
  const [plan, setPlan] = React.useState<StoryboardPlan>(() =>
    parsePromptToStoryboard("Giới thiệu khóa CSS 15 giây, 4 cảnh"),
  );
  const [attached, setAttached] = React.useState<Record<number, string>>({});
  const [showJson, setShowJson] = React.useState(false);

  const visualAssets = assets.filter((a) => a.kind === "image" || a.kind === "video");

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    setPlan(parsePromptToStoryboard(prompt));
  };

  const updateScene = (
    index: number,
    patch: Partial<StoryboardPlan["scenes"][number]>,
  ) => {
    setPlan((prev) => {
      const scenes = prev.scenes.map((s) =>
        s.index === index ? { ...s, ...patch } : s,
      );
      const totalDurationSec = scenes.reduce((sum, s) => sum + s.durationSec, 0);
      return { ...prev, scenes, totalDurationSec };
    });
  };

  const handleBuildProject = () => {
    const assetMap: Record<number, MediaAsset | undefined> = {};
    for (const s of plan.scenes) {
      const id = attached[s.index];
      if (id) assetMap[s.index] = visualAssets.find((a) => a.id === id);
    }
    const project = storyboardToProject(plan, assetMap);
    onApplyProject(project);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {lang === "en" ? plan.engineLabelEn : plan.engineLabelVi}
        </span>
        <Link
          href="/music/voice"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary underline"
        >
          <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />
          {lang === "en" ? "Open VoiceStudio (optional)" : "Mở VoiceStudio (tùy chọn)"}
        </Link>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-2">
        <label className="block text-xs font-bold">
          {lang === "en"
            ? "Describe your video (topic, duration, scene count)"
            : "Mô tả clip muốn dựng (chủ đề, số giây, số cảnh)"}
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={300}
            placeholder="Ví dụ: Giới thiệu khóa CSS 15 giây, 4 cảnh"
            className="min-w-0 flex-1 rounded-xl border bg-background px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-primary px-3.5 text-xs font-extrabold text-primary-foreground hover:bg-primary/90"
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "en" ? "Parse" : "Tạo phân cảnh"}
          </button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          {lang === "en"
            ? "Runs 100% locally via validated JSON schema rules. Never executes prompt text or sends content to external AI."
            : "Phân tích hoàn toàn cục bộ ra JSON chuẩn kiểm tra bằng Zod. Không gửi dữ liệu ra ngoài và không thực thi lệnh từ mô tả."}
        </p>
      </form>

      <div className="space-y-2.5">
        {plan.scenes.map((scene) => (
          <div
            key={scene.index}
            className="space-y-2 rounded-xl border bg-background/70 p-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-mono text-primary">
                #{scene.index} · {scene.role}
              </strong>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1 text-[11px]">
                  {lang === "en" ? "Sec" : "Giây"}
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={scene.durationSec}
                    onChange={(e) =>
                      updateScene(scene.index, {
                        durationSec: Math.max(1, Math.min(30, Number(e.target.value) || 2)),
                      })
                    }
                    className="w-14 rounded border bg-background px-1.5 py-0.5 font-mono"
                  />
                </label>
                <select
                  aria-label={`Chuyển cảnh #${scene.index}`}
                  value={scene.transition}
                  onChange={(e) =>
                    updateScene(scene.index, {
                      transition: e.target.value as TransitionType,
                    })
                  }
                  className="rounded border bg-background px-2 py-0.5 text-[11px]"
                >
                  <option value="none">Cut thẳng</option>
                  <option value="fade">Fade</option>
                  <option value="wipe-left">Wipe</option>
                  <option value="zoom">Zoom</option>
                </select>
              </div>
            </div>

            <input
              type="text"
              aria-label={`Tiêu đề cảnh #${scene.index}`}
              value={scene.headline}
              onChange={(e) => updateScene(scene.index, { headline: e.target.value })}
              className="w-full rounded-lg border bg-background px-2.5 py-1.5 font-semibold"
            />
            <input
              type="text"
              aria-label={`Phụ đề cảnh #${scene.index}`}
              value={scene.caption}
              onChange={(e) => updateScene(scene.index, { caption: e.target.value })}
              className="w-full rounded-lg border bg-background px-2.5 py-1.5 text-[11px] text-muted-foreground"
            />
            <select
              aria-label={`Ghép tệp cho cảnh #${scene.index}`}
              value={attached[scene.index] ?? ""}
              onChange={(e) =>
                setAttached((prev) => ({ ...prev, [scene.index]: e.target.value }))
              }
              className="w-full rounded-lg border bg-background px-2 py-1 text-[11px]"
            >
              <option value="">
                {lang === "en"
                  ? "Attach local asset (optional — color placeholder if empty)"
                  : "Ghép tệp cục bộ (để trống sẽ dùng khung màu chờ thay)"}
              </option>
              {visualAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.kind})
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowJson((v) => !v)}
          className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold hover:bg-accent"
        >
          <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
          {showJson ? "Ẩn JSON" : "Xem JSON phân cảnh"}
        </button>
        <button
          type="button"
          onClick={handleBuildProject}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {lang === "en"
            ? `Build ${plan.totalDurationSec}s Timeline`
            : `Đưa ${plan.scenes.length} cảnh (${plan.totalDurationSec}s) vào Timeline`}
        </button>
      </div>

      {showJson ? (
        <pre className="max-h-56 overflow-auto rounded-xl bg-[#160f16] p-3 font-mono text-[11px] text-primary">
          {JSON.stringify(plan, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}
