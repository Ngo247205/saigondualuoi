"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Film,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  exportProjectVideo,
  probeExportCapabilities,
  type ExportCapabilities,
  type ExportProgress,
  type ExportResult,
} from "@/lib/video-studio/export";
import type { StudioLang } from "@/lib/video-studio/i18n";
import {
  US_PER_SECOND,
  dimensionsForAspect,
  type ResolutionPreset,
  type VideoProject,
} from "@/lib/video-studio/schema";
import { getProjectDurationUs } from "@/lib/video-studio/timeline";

export function ExportDialog({
  open,
  onOpenChange,
  project,
  assetBlobs,
  lang,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: VideoProject;
  assetBlobs: ReadonlyMap<string, Blob>;
  lang: StudioLang;
}) {
  const [preset, setPreset] = React.useState<ResolutionPreset>("720p");
  const [preferredFormat, setPreferredFormat] = React.useState<"auto" | "mp4" | "webm">("auto");
  const [includeAudio, setIncludeAudio] = React.useState(true);
  const [caps, setCaps] = React.useState<ExportCapabilities | null>(null);
  const [probing, setProbing] = React.useState(false);

  const [exporting, setExporting] = React.useState(false);
  const [progress, setProgress] = React.useState<ExportProgress | null>(null);
  const [result, setResult] = React.useState<ExportResult | null>(null);
  const [resultUrl, setResultUrl] = React.useState<string>("");
  const [error, setError] = React.useState<string>("");
  const abortRef = React.useRef<AbortController | null>(null);

  const dims = dimensionsForAspect(project.canvas.aspectRatio, preset);
  const durationUs = getProjectDurationUs(project);

  // Probe real device codecs before user presses render
  React.useEffect(() => {
    if (!open) return;
    let active = true;
    setProbing(true);
    void probeExportCapabilities(dims.width, dims.height).then((c) => {
      if (active) {
        setCaps(c);
        setProbing(false);
      }
    });
    return () => {
      active = false;
    };
  }, [open, dims.width, dims.height]);

  // Clean up object URL on result change / unmount
  React.useEffect(() => {
    if (!result) {
      setResultUrl("");
      return;
    }
    const url = URL.createObjectURL(result.blob);
    setResultUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [result]);

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const startExport = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setExporting(true);
    setError("");
    setResult(null);
    setProgress({
      phase: "preparing",
      currentFrame: 0,
      totalFrames: Math.max(1, Math.round((durationUs / US_PER_SECOND) * project.fps)),
      percent: 1,
      elapsedMs: 0,
    });

    try {
      const exported = await exportProjectVideo(
        project,
        assetBlobs,
        { preset, preferredFormat, includeAudio },
        (p) => setProgress(p),
        controller.signal,
      );
      setResult(exported);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError(lang === "en" ? "Export canceled." : "Đã hủy quá trình xuất video.");
      } else {
        setError(
          err instanceof Error
            ? err.message
            : lang === "en"
              ? "Video export failed."
              : "Xuất video thất bại.",
        );
      }
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const cancelExport = () => {
    abortRef.current?.abort();
  };

  const phaseLabel = (phase: ExportProgress["phase"]) => {
    if (lang === "en") {
      if (phase === "preparing") return "Preparing media decoders…";
      if (phase === "encoding_video") return "Encoding video frames…";
      if (phase === "encoding_audio") return "Mixing & encoding audio…";
      return "Finalizing container…";
    }
    if (phase === "preparing") return "Đang chuẩn bị giải mã media…";
    if (phase === "encoding_video") return "Đang mã hóa từng khung hình…";
    if (phase === "encoding_audio") return "Đang trộn và mã hóa âm thanh…";
    return "Đang đóng gói tệp video…";
  };

  const cannotExport = Boolean(caps && !caps.recommendedFormat) || durationUs <= 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && exporting) cancelExport();
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="video-dialog max-h-[92dvh] max-w-xl overflow-y-auto">
        <DialogTitle className="flex items-center gap-2 text-lg font-extrabold">
          <Film className="h-5 w-5 text-primary" aria-hidden="true" />
          {lang === "en" ? "Export video" : "Xuất video"}
        </DialogTitle>
        <DialogDescription className="text-xs">
          {lang === "en"
            ? "Keep this tab open until the file is ready to download."
            : "Trình duyệt sẽ xử lý video trên thiết bị này. Giữ tab mở đến khi có nút tải tệp."}
        </DialogDescription>

        {/* Capability check banner */}
        <div className="rounded-xl border bg-muted/40 p-3 text-xs">
          {probing ? (
            <p className="inline-flex items-center gap-2 font-semibold">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {lang === "en" ? "Checking device codecs…" : "Đang kiểm tra codec của thiết bị…"}
            </p>
          ) : caps ? (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                    caps.mp4Supported
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                  }`}
                >
                  MP4 H.264/AAC: {caps.mp4Supported ? (caps.mp4AudioSupported ? "OK" : "Video only") : "Thiếu codec"}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                    caps.webmSupported
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                  }`}
                >
                  WebM {(caps.webmVideoCodec ?? "VP9").toUpperCase()}/Opus:{" "}
                  {caps.webmSupported ? "OK" : "Thiếu codec"}
                </span>
              </div>
              {caps.reasonIfUnavailable ? (
                <p role="alert" className="flex items-start gap-1.5 font-semibold text-destructive">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {caps.reasonIfUnavailable}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Settings */}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-bold">
            <span>{lang === "en" ? "Resolution" : "Độ phân giải"}</span>
            <select
              disabled={exporting}
              value={preset}
              onChange={(e) => setPreset(e.target.value as ResolutionPreset)}
              className="w-full rounded-xl border bg-background px-3 py-2 text-xs font-semibold"
            >
              <option value="720p">
                720p ({dimensionsForAspect(project.canvas.aspectRatio, "720p").width}×
                {dimensionsForAspect(project.canvas.aspectRatio, "720p").height}) · Nhanh
              </option>
              <option value="1080p" disabled={caps ? !caps.supports1080p : false}>
                1080p ({dimensionsForAspect(project.canvas.aspectRatio, "1080p").width}×
                {dimensionsForAspect(project.canvas.aspectRatio, "1080p").height}) · Nét cao
              </option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-bold">
            <span>{lang === "en" ? "Container & Codec" : "Định dạng xuất"}</span>
            <select
              disabled={exporting}
              value={preferredFormat}
              onChange={(e) =>
                setPreferredFormat(e.target.value as "auto" | "mp4" | "webm")
              }
              className="w-full rounded-xl border bg-background px-3 py-2 text-xs font-semibold"
            >
              <option value="auto">
                {lang === "en"
                  ? "Auto (prefer MP4)"
                  : "Tự động (ưu tiên MP4)"}
              </option>
              <option value="mp4" disabled={caps ? !caps.mp4Supported : false}>
                MP4 (H.264 + AAC)
              </option>
              <option value="webm" disabled={caps ? !caps.webmSupported : false}>
                WebM ({(caps?.webmVideoCodec ?? "vp9").toUpperCase()} + Opus)
              </option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 font-semibold">
            <input
              type="checkbox"
              disabled={exporting}
              checked={includeAudio}
              onChange={(e) => setIncludeAudio(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            {lang === "en" ? "Include mixed audio track" : "Kèm âm thanh đã trộn"}
          </label>
          <span className="font-mono text-muted-foreground">
            {dims.width}×{dims.height} · {project.fps} FPS · {(durationUs / US_PER_SECOND).toFixed(2)}s
          </span>
        </div>

        {/* Progress Bar */}
        {exporting && progress ? (
          <div className="space-y-2 rounded-xl border border-primary/40 bg-primary/10 p-3.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>{phaseLabel(progress.phase)}</span>
              <span className="font-mono">
                {progress.currentFrame}/{progress.totalFrames} frame · {progress.percent}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={cancelExport}
                className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-3 py-1 text-xs font-bold text-destructive hover:bg-destructive/10"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === "en" ? "Cancel export" : "Hủy xuất"}
              </button>
            </div>
          </div>
        ) : null}

        {/* Error */}
        {error ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs font-semibold text-destructive"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void startExport()}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-destructive px-2.5 py-1 text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === "en" ? "Retry" : "Thử lại"}
            </button>
          </div>
        ) : null}

        {/* Completed Playback & Download */}
        {result && resultUrl ? (
          <div className="space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {lang === "en" ? "Export complete!" : "Xuất video thành công!"}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {result.extension.toUpperCase()} ({result.videoCodec}
                {result.audioCodec ? `/${result.audioCodec}` : ""}) ·{" "}
                {(result.byteLength / 1024).toFixed(0)} KB ·{" "}
                {(result.durationUs / US_PER_SECOND).toFixed(2)}s
              </span>
            </div>

            <video
              data-testid="exported-video-preview"
              src={resultUrl}
              controls
              playsInline
              className="mx-auto max-h-[320px] w-full rounded-xl bg-black"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="truncate font-mono text-[11px] text-muted-foreground">
                {result.filename} ({result.mimeType})
              </span>
              <a
                data-testid="exported-video-download"
                href={resultUrl}
                download={result.filename}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {lang === "en" ? `Download .${result.extension}` : `Tải tệp .${result.extension}`}
              </a>
            </div>
          </div>
        ) : null}

        {/* Action Footer */}
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border px-4 py-2 text-xs font-bold hover:bg-accent"
          >
            {lang === "en" ? "Close" : "Đóng"}
          </button>
          <button
            type="button"
            data-testid="start-export-btn"
            disabled={exporting || probing || cannotExport}
            onClick={() => void startExport()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-extrabold text-primary-foreground hover:bg-primary/90 disabled:opacity-45"
          >
            <Film className="h-4 w-4" aria-hidden="true" />
            {result
              ? lang === "en"
                ? "Export Again"
                : "Xuất lại"
              : lang === "en"
                ? "Start Render"
                : "Bắt đầu xuất video"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
