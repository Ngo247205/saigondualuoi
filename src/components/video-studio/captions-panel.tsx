"use client";

import * as React from "react";
import { AlertTriangle, Download, Plus, Trash2, Upload, Wand2 } from "lucide-react";
import {
  detectOverlappingCues,
  parseSubtitles,
  resolveOverlappingCues,
  sanitizeCaptionText,
  serializeSrt,
} from "@/lib/video-studio/captions";
import type { StudioLang } from "@/lib/video-studio/i18n";
import { US_PER_SECOND, type CaptionCue, type VideoProject } from "@/lib/video-studio/schema";

export function CaptionsPanel({
  project,
  playheadUs,
  lang,
  onChangeCaptions,
  onToggleBurnCaptions,
  onSeek,
}: {
  project: VideoProject;
  playheadUs: number;
  lang: StudioLang;
  onChangeCaptions: (next: CaptionCue[]) => void;
  onToggleBurnCaptions: (burn: boolean) => void;
  onSeek: (us: number) => void;
}) {
  const [statusMsg, setStatusMsg] = React.useState<string>("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const overlaps = React.useMemo(
    () => detectOverlappingCues(project.captions),
    [project.captions],
  );
  const overlappingIds = React.useMemo(() => {
    const s = new Set<string>();
    for (const o of overlaps) {
      s.add(o.firstId);
      s.add(o.secondId);
    }
    return s;
  }, [overlaps]);

  const handleImportSubtitle = async (file: File | null) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setStatusMsg(
        lang === "en" ? "Subtitle file exceeds 2 MB limit." : "Tệp phụ đề vượt quá giới hạn 2 MB.",
      );
      return;
    }
    const raw = await file.text();
    const parsed = parseSubtitles(raw);
    if (parsed.cues.length === 0) {
      setStatusMsg(
        parsed.errors[0] ||
          (lang === "en" ? "No valid subtitle cues found." : "Không tìm thấy câu phụ đề hợp lệ."),
      );
      return;
    }
    onChangeCaptions(parsed.cues);
    setStatusMsg(
      lang === "en"
        ? `Imported ${parsed.cues.length} ${parsed.format.toUpperCase()} cues (plain text sanitized).`
        : `Đã nhập ${parsed.cues.length} câu phụ đề ${parsed.format.toUpperCase()} (dạng văn bản thuần an toàn).`,
    );
  };

  const handleExportSrt = () => {
    const srt = serializeSrt(project.captions);
    const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name.replace(/[^a-zA-Z0-9_-]+/g, "-") || "subtitles"}.srt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const addCueAtPlayhead = () => {
    const startUs = Math.max(0, Math.round(playheadUs));
    const endUs = startUs + 2 * US_PER_SECOND;
    const cue: CaptionCue = {
      id: `cue_${Date.now().toString(36)}`,
      startUs,
      endUs,
      text: lang === "en" ? "New caption line" : "Phụ đề tiếng Việt mới",
    };
    onChangeCaptions([...project.captions, cue].sort((a, b) => a.startUs - b.startUs));
  };

  const updateCue = (id: string, patch: Partial<CaptionCue>) => {
    const next = project.captions.map((c) => {
      if (c.id !== id) return c;
      const startUs = Math.max(0, Math.round(patch.startUs ?? c.startUs));
      const endUs = Math.max(startUs + 100_000, Math.round(patch.endUs ?? c.endUs));
      const text =
        patch.text !== undefined ? sanitizeCaptionText(patch.text) : c.text;
      return { ...c, startUs, endUs, text };
    });
    onChangeCaptions(next);
  };

  const removeCue = (id: string) => {
    onChangeCaptions(project.captions.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
          <input
            type="checkbox"
            checked={project.burnCaptions}
            onChange={(e) => onToggleBurnCaptions(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          {lang === "en" ? "Burn captions into video" : "Ghi chữ phụ đề vào video xuất"}
        </label>
        <div className="flex flex-wrap gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".srt,.vtt,text/plain,text/vtt"
            className="hidden"
            onChange={(e) => {
              void handleImportSubtitle(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold hover:bg-accent"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            SRT / VTT
          </button>
          <button
            type="button"
            disabled={project.captions.length === 0}
            onClick={handleExportSrt}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold hover:bg-accent disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "en" ? "Export SRT" : "Xuất SRT"}
          </button>
          <button
            type="button"
            onClick={addCueAtPlayhead}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "en" ? "Add cue" : "Thêm câu"}
          </button>
        </div>
      </div>

      {statusMsg ? (
        <p role="status" className="rounded-xl bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
          {statusMsg}
        </p>
      ) : null}

      {overlaps.length > 0 ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200"
        >
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {lang === "en"
              ? `${overlaps.length} overlapping cue pair(s) detected.`
              : `Phát hiện ${overlaps.length} cặp phụ đề chồng thời gian.`}
          </span>
          <button
            type="button"
            onClick={() => onChangeCaptions(resolveOverlappingCues(project.captions))}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-amber-700"
          >
            <Wand2 className="h-3 w-3" aria-hidden="true" />
            {lang === "en" ? "Auto-fix overlaps" : "Tách tự động"}
          </button>
        </div>
      ) : null}

      {project.captions.length === 0 ? (
        <p className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
          {lang === "en"
            ? "No captions yet. Import an .srt/.vtt file or add a cue at the current playhead."
            : "Chưa có phụ đề. Nhập tệp .srt/.vtt hoặc bấm 'Thêm câu' tại vị trí con trỏ."}
        </p>
      ) : (
        <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
          {project.captions.map((cue, idx) => {
            const hasOverlap = overlappingIds.has(cue.id);
            return (
              <div
                key={cue.id}
                className={`space-y-2 rounded-xl border p-2.5 ${
                  hasOverlap ? "border-amber-500/60 bg-amber-500/5" : "bg-background/60"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onSeek(cue.startUs)}
                    className="rounded bg-muted px-2 py-0.5 font-mono font-bold hover:bg-primary/20"
                  >
                    #{idx + 1} · {(cue.startUs / US_PER_SECOND).toFixed(2)}s →{" "}
                    {(cue.endUs / US_PER_SECOND).toFixed(2)}s
                  </button>
                  <div className="flex items-center gap-1">
                    <label className="sr-only" htmlFor={`cue-start-${cue.id}`}>
                      Bắt đầu (giây)
                    </label>
                    <input
                      id={`cue-start-${cue.id}`}
                      type="number"
                      step={0.1}
                      min={0}
                      value={Number((cue.startUs / US_PER_SECOND).toFixed(2))}
                      onChange={(e) =>
                        updateCue(cue.id, {
                          startUs: Math.round(Number(e.target.value) * US_PER_SECOND),
                        })
                      }
                      className="w-16 rounded border bg-background px-1.5 py-0.5 font-mono text-[11px]"
                    />
                    <span>–</span>
                    <label className="sr-only" htmlFor={`cue-end-${cue.id}`}>
                      Kết thúc (giây)
                    </label>
                    <input
                      id={`cue-end-${cue.id}`}
                      type="number"
                      step={0.1}
                      min={0.1}
                      value={Number((cue.endUs / US_PER_SECOND).toFixed(2))}
                      onChange={(e) =>
                        updateCue(cue.id, {
                          endUs: Math.round(Number(e.target.value) * US_PER_SECOND),
                        })
                      }
                      className="w-16 rounded border bg-background px-1.5 py-0.5 font-mono text-[11px]"
                    />
                    <button
                      type="button"
                      aria-label={lang === "en" ? "Delete caption" : "Xóa câu phụ đề"}
                      onClick={() => removeCue(cue.id)}
                      className="rounded p-1 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  aria-label={`${lang === "en" ? "Caption text" : "Nội dung phụ đề"} #${idx + 1}`}
                  value={cue.text}
                  onChange={(e) => updateCue(cue.id, { text: e.target.value })}
                  className="w-full rounded-lg border bg-background p-2 text-xs leading-relaxed"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
