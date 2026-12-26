"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  AudioLines,
  CheckCircle2,
  Clapperboard,
  Copy,
  Film,
  FolderOpen,
  HardDrive,
  Image as ImageIcon,
  Languages,
  Layers,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Redo2,
  RefreshCw,
  Save,
  Sliders,
  Sparkles,
  Subtitles,
  Trash2,
  Undo2,
  Upload,
  Wand2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  beginTransaction,
  canRedo,
  canUndo,
  commitEdit,
  createHistory,
  endTransaction,
  redoEdit,
  undoEdit,
  updateTransaction,
  type HistoryState,
} from "@/lib/video-studio/commands";
import { VIDEO_STUDIO_TEXT, type StudioLang } from "@/lib/video-studio/i18n";
import { probeLocalMediaFile } from "@/lib/video-studio/media-probe";
import { generateSampleBundle } from "@/lib/video-studio/sample-media";
import {
  US_PER_SECOND,
  createDefaultTransform,
  createEmptyProject,
  dimensionsForAspect,
  formatSecondsShort,
  type AspectRatio,
  type CaptionCue,
  type MediaAsset,
  type ShortMediaPolicy,
  type TimelineClip,
  type VideoProject,
} from "@/lib/video-studio/schema";
import {
  deleteProjectDraft,
  estimateStudioQuota,
  isQuotaError,
  listProjectDrafts,
  loadProjectWithBlobs,
  resolveDraftNamespace,
  saveAssetBlob,
  saveProjectDraft,
  type StorageQuotaInfo,
} from "@/lib/video-studio/storage";
import {
  VIDEO_TEMPLATES,
  instantiateTemplate,
  type VideoTemplateSpec,
} from "@/lib/video-studio/templates";
import {
  addClip,
  applyShortMediaToClip,
  deleteClip,
  duplicateClip,
  findClip,
  getProjectDurationUs,
  moveClip,
  splitClipAt,
  toggleTrackHidden,
  toggleTrackMute,
  trimClipEnd,
  trimClipStart,
  updateClip,
} from "@/lib/video-studio/timeline";
import { CaptionsPanel } from "./captions-panel";
import { ExportDialog } from "./export-dialog";
import { InspectorPanel } from "./inspector-panel";
import { PreviewPlayer } from "./preview-player";
import { QuickCreateWizard } from "./quick-create-wizard";
import { StoryboardPanel } from "./storyboard-panel";
import { TemplatePreviewCard } from "./template-preview-card";
import { TimelinePanel } from "./timeline-panel";

type StudioView = "home" | "quick" | "editor";
type LeftTab = "assets" | "captions" | "storyboard";
type MobileDrawer = "none" | "assets" | "inspector" | "captions" | "storyboard";

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("[contenteditable='true']"));
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function VideoStudioWorkspace({
  userId,
  initialMode,
  initialDraftId,
}: {
  userId: string | null;
  initialMode?: string;
  initialDraftId?: string;
}) {
  const namespace = React.useMemo(() => resolveDraftNamespace(userId), [userId]);
  const [lang, setLang] = React.useState<StudioLang>("vi");
  const t = VIDEO_STUDIO_TEXT[lang];

  const [view, setView] = React.useState<StudioView>("home");
  const [quickTemplateId, setQuickTemplateId] = React.useState<string | undefined>(
    undefined,
  );

  // Project editing state
  const [history, setHistory] = React.useState<HistoryState>(() =>
    createHistory(createEmptyProject()),
  );
  const project = history.present;
  const [assetBlobs, setAssetBlobs] = React.useState<Map<string, Blob>>(
    () => new Map(),
  );
  const [playheadUs, setPlayheadUs] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [selectedClipId, setSelectedClipId] = React.useState<string | null>(null);

  // Panels & dialogs
  const [leftTab, setLeftTab] = React.useState<LeftTab>("assets");
  const [leftOpen, setLeftOpen] = React.useState(true);
  const [rightOpen, setRightOpen] = React.useState(true);
  const [mobileDrawer, setMobileDrawer] = React.useState<MobileDrawer>("none");
  const [exportOpen, setExportOpen] = React.useState(false);
  const [templateSwitchOpen, setTemplateSwitchOpen] = React.useState(false);
  const [copyBeforeSwitch, setCopyBeforeSwitch] = React.useState(true);
  const [deleteTargetId, setDeleteTargetId] = React.useState<string | null>(null);

  // Persistence & feedback state
  const [drafts, setDrafts] = React.useState<VideoProject[]>([]);
  const [quota, setQuota] = React.useState<StorageQuotaInfo | null>(null);
  const [saveState, setSaveState] = React.useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [saveMessage, setSaveMessage] = React.useState<string>("");
  const [importFeedback, setImportFeedback] = React.useState<string[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = React.useState(false);
  const [busySample, setBusySample] = React.useState(false);
  const [mediaLabExported, setMediaLabExported] = React.useState(false);
  const [relinkAssetId, setRelinkAssetId] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const relinkInputRef = React.useRef<HTMLInputElement>(null);
  const saveTimerRef = React.useRef<number | null>(null);
  const hasLoadedInitialRef = React.useRef(false);

  const isMediaLab = initialMode === "media-lab";

  const refreshDraftsAndQuota = React.useCallback(async () => {
    try {
      const [list, q] = await Promise.all([
        listProjectDrafts(namespace),
        estimateStudioQuota(),
      ]);
      setDrafts(list);
      setQuota(q);
    } catch {
      // IndexedDB unavailable in restricted environments
    }
  }, [namespace]);

  // Sync URL ?draft=<id> so browser reload restores the active draft automatically
  const syncDraftUrl = React.useCallback((draftId: string | null) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (draftId) url.searchParams.set("draft", draftId);
    else url.searchParams.delete("draft");
    window.history.replaceState({}, "", url.toString());
  }, []);

  // Save draft + blobs immediately (used for critical milestones)
  const persistProjectNow = React.useCallback(
    async (proj: VideoProject, blobsToStore?: Map<string, Blob>) => {
      setSaveState("saving");
      try {
        await saveProjectDraft(namespace, proj);
        if (blobsToStore) {
          for (const [assetId, blob] of blobsToStore.entries()) {
            await saveAssetBlob(namespace, assetId, blob);
          }
        }
        setSaveState("saved");
        setSaveMessage("");
        void refreshDraftsAndQuota();
      } catch (err) {
        setSaveState("error");
        if (isQuotaError(err)) {
          setSaveMessage(
            lang === "en"
              ? "Browser storage quota exceeded! Delete old drafts or use smaller clips."
              : "Bộ nhớ trình duyệt (IndexedDB) đã đầy! Hãy xóa bản nháp cũ hoặc dùng tệp nhẹ hơn.",
          );
        } else {
          setSaveMessage(
            lang === "en"
              ? "Unable to save draft locally."
              : "Không thể lưu bản nháp cục bộ.",
          );
        }
      }
    },
    [namespace, lang, refreshDraftsAndQuota],
  );

  // Initial load: read drafts + auto-open ?draft=<id> if present (supports reload recovery!)
  React.useEffect(() => {
    if (hasLoadedInitialRef.current) return;
    hasLoadedInitialRef.current = true;

    void (async () => {
      await refreshDraftsAndQuota();
      const targetId =
        initialDraftId ||
        (typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("draft")
          : null);
      if (targetId) {
        try {
          const loaded = await loadProjectWithBlobs(namespace, targetId);
          if (loaded) {
            setHistory(createHistory(loaded.project));
            setAssetBlobs(loaded.blobs);
            setPlayheadUs(0);
            setSelectedClipId(loaded.project.tracks[0]?.clips[0]?.id ?? null);
            setView("editor");
            setSaveState("saved");
            if (loaded.missingAssetIds.length > 0) {
              setImportFeedback([
                `Phát hiện ${loaded.missingAssetIds.length} tệp media chưa có dữ liệu gốc. Bấm 'Liên kết lại' ở cột Tài nguyên.`,
              ]);
            }
          }
        } catch {
          // Stay on home screen if draft corrupted or not in this namespace
        }
      }
    })();
  }, [namespace, initialDraftId, refreshDraftsAndQuota]);

  // Debounced auto-save whenever project mutates while in editor
  React.useEffect(() => {
    if (view !== "editor") return;
    if (history.transactionBase) return; // Wait until pointer drag transaction finishes
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setSaveState("saving");
    saveTimerRef.current = window.setTimeout(() => {
      void persistProjectNow(project);
    }, 650);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [project, view, history.transactionBase, persistProjectNow]);

  // Keyboard shortcuts (ONLY active outside input/textarea/select/contentEditable!)
  React.useEffect(() => {
    if (view !== "editor") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(e.target)) return;

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          setHistory((h) => redoEdit(h));
        } else {
          setHistory((h) => undoEdit(h));
        }
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        setHistory((h) => redoEdit(h));
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setPlaying((p) => !p);
        return;
      }
      if (e.key.toLowerCase() === "s" && !mod) {
        if (!selectedClipId) return;
        e.preventDefault();
        setHistory((h) => {
          const { project: next, rightClipId } = splitClipAt(
            h.present,
            selectedClipId,
            playheadUs,
          );
          if (!rightClipId) return h;
          setSelectedClipId(rightClipId);
          return commitEdit(h, next);
        });
        return;
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        if (!selectedClipId) return;
        e.preventDefault();
        setHistory((h) => commitEdit(h, deleteClip(h.present, selectedClipId, false)));
        setSelectedClipId(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view, selectedClipId, playheadUs]);

  // Helper to commit a discrete project edit
  const applyEdit = React.useCallback((updater: (curr: VideoProject) => VideoProject) => {
    setHistory((h) => commitEdit(h, updater(h.present)));
  }, []);

  // Open an existing draft from IndexedDB
  const openDraft = async (draftId: string) => {
    const loaded = await loadProjectWithBlobs(namespace, draftId);
    if (!loaded) return;
    setHistory(createHistory(loaded.project));
    setAssetBlobs(loaded.blobs);
    setPlayheadUs(0);
    setPlaying(false);
    setSelectedClipId(loaded.project.tracks[0]?.clips[0]?.id ?? null);
    setView("editor");
    setSaveState("saved");
    syncDraftUrl(loaded.project.id);
    if (loaded.missingAssetIds.length > 0) {
      setImportFeedback([
        `Có ${loaded.missingAssetIds.length} tệp thiếu dữ liệu gốc sau khôi phục. Dùng nút 'Liên kết lại' để chọn lại tệp.`,
      ]);
    } else {
      setImportFeedback([]);
    }
  };

  // Start a blank project
  const startBlankProject = async () => {
    const blank = createEmptyProject({
      name: isMediaLab ? "Bài thực hành Media 15 giây" : "Dự án video mới",
      aspectRatio: "9:16",
      fps: 30,
    });
    setHistory(createHistory(blank));
    setAssetBlobs(new Map());
    setPlayheadUs(0);
    setPlaying(false);
    setSelectedClipId(null);
    setImportFeedback([]);
    setView("editor");
    syncDraftUrl(blank.id);
    await persistProjectNow(blank);
  };

  // Load 5 local copyright-free sample scenes + audio (NEVER auto-plays!)
  const startWithSampleScenes = async (templateSpec?: VideoTemplateSpec) => {
    setBusySample(true);
    try {
      const bundle = await generateSampleBundle();
      const tpl = templateSpec ?? VIDEO_TEMPLATES[0];
      const sampleProject = instantiateTemplate(tpl, bundle.visualAssets, {
        projectName: isMediaLab
          ? "Giải thích 15s · 3 cảnh mẫu"
          : `${tpl.nameVi} (Cảnh mẫu)`,
        lang,
        audioAsset: bundle.audioAsset,
      });
      setHistory(createHistory(sampleProject));
      setAssetBlobs(bundle.blobs);
      setPlayheadUs(0);
      setPlaying(false);
      setSelectedClipId(sampleProject.tracks[0]?.clips[0]?.id ?? null);
      setImportFeedback([]);
      setView("editor");
      syncDraftUrl(sampleProject.id);
      await persistProjectNow(sampleProject, bundle.blobs);
    } finally {
      setBusySample(false);
    }
  };

  // Import local files in editor (validates each file individually, preserves valid files!)
  const handleImportFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const messages: string[] = [];
    const validAssets: MediaAsset[] = [];
    const newBlobs = new Map<string, Blob>();

    for (const file of Array.from(fileList)) {
      const res = await probeLocalMediaFile(file);
      if (!res.ok) {
        messages.push(`Lỗi "${res.fileName}": ${res.error}`);
      } else {
        if (res.warning) messages.push(`Cảnh báo: ${res.warning}`);
        validAssets.push(res.asset);
        newBlobs.set(res.asset.id, res.blob);
      }
    }

    if (validAssets.length > 0) {
      const mergedBlobs = new Map(assetBlobs);
      for (const [id, blob] of newBlobs.entries()) {
        mergedBlobs.set(id, blob);
      }
      setAssetBlobs(mergedBlobs);

      let next: VideoProject = {
        ...project,
        updatedAt: new Date().toISOString(),
        assets: [...project.assets, ...validAssets],
      };
      // Auto-place newly imported files sequentially on matching tracks
      for (const asset of validAssets) {
        const targetTrackId =
          asset.kind === "audio" ? "track-audio-main" : "track-video-main";
        const track = next.tracks.find((tr) => tr.id === targetTrackId);
        const cursorEnd = track
          ? track.clips.reduce((m, c) => Math.max(m, c.startUs + c.durationUs), 0)
          : 0;
        const durUs =
          asset.kind === "image"
            ? 3 * US_PER_SECOND
            : Math.max(100_000, asset.durationUs ?? 3 * US_PER_SECOND);
        const newClip: TimelineClip = {
          id: `clip_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          trackId: targetTrackId,
          assetId: asset.id,
          kind: asset.kind,
          label: asset.name,
          startUs: cursorEnd,
          inUs: 0,
          durationUs: durUs,
          transform: createDefaultTransform({ fit: "cover" }),
          gain: asset.kind === "audio" ? 0.85 : 1,
          opacity: 1,
          speed: 1,
          fadeInUs: 0,
          fadeOutUs: 0,
          muted: false,
          transitionIn: { type: "none", durationUs: 0 },
          shortMediaPolicy: "hold-last-frame",
        };
        next = addClip(next, newClip);
      }
      setHistory((h) => commitEdit(h, next));
      await persistProjectNow(next, newBlobs);
    }

    setImportFeedback(messages);
  };

  // Relink a missing asset after reload
  const handleRelinkFile = async (file: File | null) => {
    if (!file || !relinkAssetId) return;
    const res = await probeLocalMediaFile(file, relinkAssetId);
    if (!res.ok) {
      setImportFeedback([`Liên kết thất bại (${res.fileName}): ${res.error}`]);
      setRelinkAssetId(null);
      return;
    }
    const nextBlobs = new Map(assetBlobs);
    nextBlobs.set(relinkAssetId, res.blob);
    setAssetBlobs(nextBlobs);

    const nextProj: VideoProject = {
      ...project,
      updatedAt: new Date().toISOString(),
      assets: project.assets.map((a) =>
        a.id === relinkAssetId ? { ...res.asset, id: relinkAssetId, missing: false } : a,
      ),
    };
    setHistory((h) => commitEdit(h, nextProj));
    await persistProjectNow(nextProj, new Map([[relinkAssetId, res.blob]]));
    setImportFeedback([`Đã liên kết lại tệp "${res.asset.name}".`]);
    setRelinkAssetId(null);
  };

  // Add an existing library asset onto timeline at playhead
  const appendAssetToTimeline = (asset: MediaAsset) => {
    const targetTrackId =
      asset.kind === "audio" ? "track-audio-main" : "track-video-main";
    const durUs =
      asset.kind === "image"
        ? 3 * US_PER_SECOND
        : Math.max(100_000, asset.durationUs ?? 3 * US_PER_SECOND);
    const clipId = `clip_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    applyEdit((curr) =>
      addClip(curr, {
        id: clipId,
        trackId: targetTrackId,
        assetId: asset.id,
        kind: asset.kind,
        label: asset.name,
        startUs: playheadUs,
        inUs: 0,
        durationUs: durUs,
        transform: createDefaultTransform({ fit: "cover" }),
        gain: asset.kind === "audio" ? 0.85 : 1,
        opacity: 1,
        speed: 1,
        fadeInUs: 0,
        fadeOutUs: 0,
        muted: false,
        transitionIn: { type: "none", durationUs: 0 },
        shortMediaPolicy: "hold-last-frame",
      }),
    );
    setSelectedClipId(clipId);
  };

  // Add a Vietnamese text overlay clip at playhead
  const handleAddTextClip = () => {
    const clipId = `txt_${Date.now().toString(36)}`;
    applyEdit((curr) =>
      addClip(curr, {
        id: clipId,
        trackId: "track-text-overlay",
        assetId: null,
        kind: "text",
        label: "Tiêu đề tiếng Việt",
        startUs: playheadUs,
        inUs: 0,
        durationUs: 3 * US_PER_SECOND,
        transform: createDefaultTransform(),
        gain: 1,
        opacity: 1,
        speed: 1,
        fadeInUs: 120_000,
        fadeOutUs: 120_000,
        muted: false,
        transitionIn: { type: "fade", durationUs: 150_000 },
        text: {
          content: "Tiêu đề tiếng Việt có dấu",
          fontSize: 46,
          fontFamily: "Inter, 'Segoe UI', 'Noto Sans', Arial, sans-serif",
          color: "#ffffff",
          backgroundColor: "rgba(8, 15, 32, 0.8)",
          strokeColor: "#020617",
          strokeWidth: 3,
          align: "center",
          x: 0.5,
          y: 0.2,
          maxWidthPct: 0.84,
          bold: true,
        },
        shortMediaPolicy: "hold-last-frame",
      }),
    );
    setSelectedClipId(clipId);
  };

  // Switch template with optional automatic backup copy!
  const handleSwitchTemplate = async (tpl: VideoTemplateSpec) => {
    if (copyBeforeSwitch) {
      const backupCopy: VideoProject = {
        ...structuredClone(project),
        id: `vp_copy_${Date.now().toString(36)}`,
        name: `${project.name} (Bản sao)`,
        updatedAt: new Date().toISOString(),
      };
      await persistProjectNow(backupCopy);
    }
    const visualAssets = project.assets.filter(
      (a) => a.kind === "image" || a.kind === "video",
    );
    const audioAsset = project.assets.find((a) => a.kind === "audio") ?? null;
    const rebuilt = instantiateTemplate(tpl, visualAssets, {
      projectName: project.name,
      aspectRatio: project.canvas.aspectRatio,
      lang,
      audioAsset,
    });
    rebuilt.id = project.id;
    setHistory((h) => commitEdit(h, rebuilt));
    setSelectedClipId(rebuilt.tracks[0]?.clips[0]?.id ?? null);
    setPlayheadUs(0);
    setTemplateSwitchOpen(false);
    await persistProjectNow(rebuilt);
  };

  const selectedClip = React.useMemo(() => {
    if (!selectedClipId) return null;
    return findClip(project, selectedClipId)?.clip ?? null;
  }, [project, selectedClipId]);

  // Media Lab (Section 5.8) live validation checklist
  const mediaLabCheck = React.useMemo(() => {
    const durSec = getProjectDurationUs(project) / US_PER_SECOND;
    const videoClips = project.tracks
      .filter((tr) => tr.type === "video")
      .flatMap((tr) => tr.clips);
    const has3Scenes = videoClips.length >= 3;
    const is916 = project.canvas.aspectRatio === "9:16";
    const durationOk = durSec >= 14 && durSec <= 16.5;
    const captionsOk =
      project.burnCaptions &&
      project.captions.length >= 1 &&
      project.captions.every((c) => c.text.trim().length > 0 && c.text.length <= 140);
    const hasAudio =
      project.tracks.some(
        (tr) =>
          !tr.muted &&
          tr.clips.some(
            (c) =>
              !c.muted &&
              c.gain > 0 &&
              (tr.type === "audio" ||
                project.assets.find((a) => a.id === c.assetId)?.hasAudio),
          ),
      );
    const score =
      (is916 ? 20 : 0) +
      (has3Scenes ? 20 : 0) +
      (durationOk ? 20 : 0) +
      (captionsOk ? 20 : 0) +
      (hasAudio ? 10 : 0) +
      (mediaLabExported ? 10 : 0);
    return {
      durSec,
      sceneCount: videoClips.length,
      is916,
      has3Scenes,
      durationOk,
      captionsOk,
      hasAudio,
      score,
    };
  }, [project, mediaLabExported]);

  // Reusable Assets Column JSX
  const renderAssetsPanel = () => (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        data-testid="media-file-input"
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,audio/*"
        className="hidden"
        onChange={(e) => {
          void handleImportFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={relinkInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,audio/*"
        className="hidden"
        onChange={(e) => {
          void handleRelinkFile(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFiles(true);
        }}
        onDragLeave={() => setIsDraggingFiles(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFiles(false);
          void handleImportFiles(e.dataTransfer.files);
        }}
        className={`rounded-xl border-2 border-dashed p-3 text-center transition-colors ${
          isDraggingFiles
            ? "border-primary bg-primary/10"
            : "border-border bg-muted/20"
        }`}
      >
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-extrabold text-primary-foreground hover:bg-primary/90"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          {t.importMedia}
        </button>
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
          {t.dropHint}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Link
          href="/music/voice"
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-bold hover:bg-accent"
        >
          <AudioLines className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          {t.voiceStudioLink}
        </Link>
      </div>

      {importFeedback.length > 0 ? (
        <div
          role="alert"
          data-testid="import-feedback"
          className="space-y-1 rounded-xl border border-amber-500/45 bg-amber-500/10 p-2.5 text-[11px] text-amber-900 dark:text-amber-200"
        >
          {importFeedback.map((msg, i) => (
            <p key={i}>{msg}</p>
          ))}
        </div>
      ) : null}

      {project.assets.length === 0 ? (
        <p className="rounded-xl border p-3 text-center text-[11px] text-muted-foreground">
          {lang === "en"
            ? "No media files yet. Import images, videos, or audio above."
            : "Chưa có tệp nào. Chọn tệp cục bộ hoặc kéo thả vào khung trên."}
        </p>
      ) : (
        <ul className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
          {project.assets.map((asset) => {
            const isMissing = asset.missing || !assetBlobs.has(asset.id);
            return (
              <li
                key={asset.id}
                className={`flex items-center gap-2 rounded-xl border p-2 text-xs ${
                  isMissing
                    ? "border-rose-500/50 bg-rose-500/5"
                    : "bg-background/70"
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                  {asset.thumbnails[0] ? (
                    <img
                      src={asset.thumbnails[0]}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : asset.kind === "audio" ? (
                    <Music className="h-5 w-5 text-emerald-500" aria-hidden="true" />
                  ) : asset.kind === "video" ? (
                    <Film className="h-5 w-5 text-primary" aria-hidden="true" />
                  ) : (
                    <ImageIcon className="h-5 w-5 text-primary" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{asset.name}</p>
                  <p className="truncate font-mono text-[10px] text-muted-foreground">
                    {asset.kind}
                    {asset.width && asset.height
                      ? ` · ${asset.width}×${asset.height}`
                      : ""}
                    {asset.durationUs
                      ? ` · ${formatSecondsShort(asset.durationUs)}`
                      : ""}
                    {" · "}
                    {formatBytes(asset.sizeBytes)}
                  </p>
                </div>
                {isMissing ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRelinkAssetId(asset.id);
                      relinkInputRef.current?.click();
                    }}
                    className="shrink-0 rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
                  >
                    {t.relinkMissing}
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={`Thêm ${asset.name} vào timeline`}
                    onClick={() => appendAssetToTimeline(asset)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border hover:bg-primary/15"
                  >
                    <Plus className="h-4 w-4 text-primary" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  // =========================================================================
  // VIEW 1: STUDIO HOME
  // =========================================================================
  if (view === "home") {
    return (
      <div className="mx-auto max-w-[1260px] space-y-6 pb-8">
        <header className="cut-room">
          <div className="cut-intro">
            <div className="flex items-center gap-4 text-xs font-semibold">
              <Clapperboard size={26} className="mr-auto text-primary" aria-hidden="true" />
              <Link href="/music/voice" className="inline-flex items-center gap-2 hover:text-primary">
                <AudioLines size={16} aria-hidden="true" />VoiceStudio
              </Link>
              <button type="button" onClick={() => setLang((l) => l === "vi" ? "en" : "vi")}
                className="inline-flex min-h-9 items-center gap-1.5 hover:text-primary">
                <Languages size={16} aria-hidden="true" />{lang === "vi" ? "EN" : "VI"}
              </button>
            </div>
            <h1>Video <span>Studio</span></h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">{t.subtitle}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" data-testid="home-quick-create-btn"
                onClick={() => { setQuickTemplateId(undefined); setView("quick"); }}
                className="cut-action bg-primary text-primary-foreground">
                <Wand2 size={17} aria-hidden="true"/>{t.quickCreate}
              </button>
              <button type="button" data-testid="home-blank-project-btn"
                onClick={() => void startBlankProject()}
                className="cut-action border border-input bg-background">
                <Plus size={17} aria-hidden="true"/>{t.blankProject}
              </button>
              {drafts.length > 0 && (
                <button type="button" data-testid="home-resume-draft-btn"
                  onClick={() => void openDraft(drafts[0].id)} className="cut-action text-primary">
                  <FolderOpen size={17} aria-hidden="true"/>{t.resumeDraft}
                </button>
              )}
            </div>
          </div>
          <button type="button" data-testid="home-try-sample-btn" className="cut-sample"
            disabled={busySample} onClick={() => void startWithSampleScenes()}>
            <svg viewBox="0 0 480 228" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id="cut-sky" x2="0" y2="1">
                  <stop stopColor="#a05264"/><stop offset=".66" stopColor="#ffb383"/>
                </linearGradient>
              </defs>
              <path fill="url(#cut-sky)" d="M0 0h480v228H0z"/>
              <circle cx="310" cy="83" r="47" fill="#ffdeae"/>
              <path fill="#c56e66" d="M0 109 80 84l32 7 60-21 76 36 29-10 45 17 82-41 76 8v148H0Z"/>
              <path fill="#8e4959" d="M0 66 51 91l22-5 104 44 45-9 64 14 86-31 30 7 78-28v145H0Z"/>
              <path fill="#572e43" d="M0 91 68 108l27 15 23-1 103 37 71-19 33 3 117-24 38-15v124H0Z"/>
              <path fill="#2c1b2a" d="M0 133 80 151l34-4 80 25 130-12 68-22 44 4 44-12v98H0Z"/>
              <path fill="none" stroke="#ffe1ce" strokeWidth="2" d="M19 37V19h19m404 0h19v18M19 191v18h19m404 0h19v-18"/>
              <path d="M131 50q8-2 13 4 1-7 10-9m5 14q6-1 10 3 1-5 8-7" stroke="#572e43" strokeWidth="2" fill="none"/>
            </svg>
            <span className="cut-play"><Film size={24} aria-hidden="true"/></span>
            <span className="cut-caption">
              <Sparkles size={16} aria-hidden="true"/>
              {busySample ? (lang === "vi" ? "Đang tạo cảnh mẫu…" : "Preparing scenes…") : t.trySample}
            </span>
          </button>
          <div className="cut-storage">
            <HardDrive size={16} aria-hidden="true" />
            <span>{t.browserOnlyNote}</span>
            {quota?.usageBytes != null && quota.quotaBytes ? (
              <span className="ml-auto hidden font-mono sm:inline">{formatBytes(quota.usageBytes)} / {formatBytes(quota.quotaBytes)}</span>
            ) : null}
          </div>
        </header>

        {/* Media Lab Assignment Banner when accessed from Academy */}
        {isMediaLab ? (
          <section className="rounded-2xl border-2 border-primary/50 bg-primary/10 p-4 text-xs">
            <h2 className="text-sm font-extrabold text-primary">
              Bài thực hành Media · Dựng clip giải thích 15 giây từ 3 cảnh
            </h2>
            <p className="mt-1 text-muted-foreground">
              Chọn <strong>Dùng thử với cảnh mẫu</strong> hoặc <strong>Dự án trống</strong> để dựng
              clip 9:16 đúng ~15 giây (3+ cảnh), kiểm tra phụ đề không tràn và xuất tệp MP4/WebM thật.
            </p>
          </section>
        ) : null}

        {/* Saved Drafts List */}
        {drafts.length > 0 ? (
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold">
              {lang === "en"
                ? `Local drafts (${drafts.length})`
                : `Bản nháp (${drafts.length})`}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {drafts.map((d) => {
                const dur = getProjectDurationUs(d);
                const sceneCount = d.tracks[0]?.clips.length ?? 0;
                return (
                  <article
                    key={d.id}
                    className="flex flex-col justify-between rounded-2xl border bg-card p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
                        <span>
                          {d.canvas.aspectRatio} · {formatSecondsShort(dur)} · {sceneCount} cảnh
                        </span>
                        <span>{new Date(d.updatedAt).toLocaleDateString("vi-VN")}</span>
                      </div>
                      <h3 className="mt-1 truncate text-sm font-extrabold">{d.name}</h3>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void openDraft(d.id)}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground hover:bg-primary/90"
                      >
                        Mở tiếp
                      </button>
                      <button
                        type="button"
                        aria-label={`Xóa bản nháp ${d.name}`}
                        onClick={() => setDeleteTargetId(d.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border text-muted-foreground hover:border-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* 6 Distinct Rhythmic Templates */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold">
                {lang === "en"
                  ? "Editing templates"
                  : "Mẫu dựng video"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {lang === "en"
                  ? "Preview the scenes before picking a template."
                  : "Chọn Xem mẫu để xem từng cảnh trước khi dựng."}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VIDEO_TEMPLATES.map((tpl) => (
              <TemplatePreviewCard
                key={tpl.id}
                template={tpl}
                lang={lang}
                onSelect={(chosen) => {
                  setQuickTemplateId(chosen.id);
                  setView("quick");
                }}
              />
            ))}
          </div>
        </section>

        {/* Confirm Delete Draft Dialog */}
        <Dialog
          open={Boolean(deleteTargetId)}
          onOpenChange={(o) => !o && setDeleteTargetId(null)}
        >
          <DialogContent className="video-dialog max-w-sm">
            <DialogTitle className="text-base font-extrabold">
              Xác nhận xóa bản nháp
            </DialogTitle>
            <DialogDescription className="text-xs">
              {t.deleteDraftConfirm}
            </DialogDescription>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="rounded-xl border px-4 py-2 text-xs font-bold hover:bg-accent"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!deleteTargetId) return;
                  await deleteProjectDraft(namespace, deleteTargetId);
                  setDeleteTargetId(null);
                  await refreshDraftsAndQuota();
                }}
                className="rounded-xl bg-destructive px-4 py-2 text-xs font-extrabold text-white"
              >
                Xóa vĩnh viễn
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: QUICK CREATE WIZARD
  // =========================================================================
  if (view === "quick") {
    return (
      <div className="py-2 pb-10">
        <QuickCreateWizard
          lang={lang}
          initialTemplateId={quickTemplateId}
          onCancel={() => setView("home")}
          onComplete={(builtProject, blobs, openExportImmediately) => {
            setHistory(createHistory(builtProject));
            setAssetBlobs(blobs);
            setPlayheadUs(0);
            setPlaying(false);
            setSelectedClipId(builtProject.tracks[0]?.clips[0]?.id ?? null);
            setView("editor");
            syncDraftUrl(builtProject.id);
            void persistProjectNow(builtProject, blobs);
            if (openExportImmediately) setExportOpen(true);
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: FULL DESKTOP + MOBILE MULTI-TRACK EDITOR
  // =========================================================================
  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-3 pb-24 lg:pb-4">
      {/* Top Studio Bar */}
      <header className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-3 py-2.5">
        <div className="flex min-w-0 grow basis-[410px] items-center gap-2">
          <button
            aria-label={t.backHome}
            type="button"
            onClick={() => {
              setPlaying(false);
              setView("home");
              syncDraftUrl(null);
              void refreshDraftsAndQuota();
            }}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.backHome}</span>
          </button>

          <input
            type="text"
            aria-label="Tên dự án video"
            data-testid="project-name-input"
            value={project.name}
            maxLength={120}
            onChange={(e) =>
              applyEdit((curr) => ({
                ...curr,
                name: e.target.value || "Dự án video",
                updatedAt: new Date().toISOString(),
              }))
            }
            className="min-w-0 max-w-[260px] flex-1 rounded-xl border bg-background px-2.5 py-1.5 text-xs font-extrabold sm:text-sm"
          />

          <span
            data-testid="save-status-badge"
            className={`hidden items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline-flex ${
              saveState === "error"
                ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                : saveState === "saving"
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-200"
                  : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            <Save className="h-3 w-3" aria-hidden="true" />
            {saveState === "saving"
              ? t.saving
              : saveState === "error"
                ? "Lỗi lưu"
                : t.saved}
          </span>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="studio-undo-btn"
            aria-label={t.undo}
            disabled={!canUndo(history)}
            onClick={() => setHistory((h) => undoEdit(h))}
            className="inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold hover:bg-accent disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">{t.undo}</span>
          </button>
          <button
            type="button"
            data-testid="studio-redo-btn"
            aria-label={t.redo}
            disabled={!canRedo(history)}
            onClick={() => setHistory((h) => redoEdit(h))}
            className="inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold hover:bg-accent disabled:opacity-40"
          >
            <Redo2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">{t.redo}</span>
          </button>

          <button
            type="button"
            onClick={() => setTemplateSwitchOpen(true)}
            className="hidden h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold hover:bg-accent md:inline-flex"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Đổi mẫu
          </button>

          <button
            type="button"
            aria-label="Đổi ngôn ngữ giao diện"
            onClick={() => setLang((l) => (l === "vi" ? "en" : "vi"))}
            className="inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold hover:bg-accent"
          >
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            aria-label="Thu gọn/mở cột tài nguyên"
            onClick={() => setLeftOpen((v) => !v)}
            className="hidden h-9 w-9 items-center justify-center rounded-xl border hover:bg-accent lg:inline-flex"
          >
            {leftOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label="Thu gọn/mở cột thuộc tính"
            onClick={() => setRightOpen((v) => !v)}
            className="hidden h-9 w-9 items-center justify-center rounded-xl border hover:bg-accent lg:inline-flex"
          >
            {rightOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
          </button>

          <button
            type="button"
            data-testid="open-export-dialog-btn"
            onClick={() => {
              setPlaying(false);
              void persistProjectNow(project);
              setExportOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-extrabold text-primary-foreground hover:bg-primary/90"
          >
            <Film className="h-4 w-4" aria-hidden="true" />
            {t.exportVideo}
          </button>
        </div>
      </header>

      {/* Save / Quota Alert */}
      {saveMessage ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-500/45 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-800 dark:text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{saveMessage}</span>
        </div>
      ) : null}

      {/* Media Lab 8 Live Rubric Bar */}
      {isMediaLab ? (
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/45 bg-primary/10 px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="text-primary">
              Lab Media 15s ({mediaLabCheck.score}/100):
            </strong>
            <span className={mediaLabCheck.is916 ? "text-emerald-700 dark:text-emerald-300 font-bold" : "text-muted-foreground"}>
              {mediaLabCheck.is916 ? "✓" : "○"} 9:16
            </span>
            <span className={mediaLabCheck.has3Scenes ? "text-emerald-700 dark:text-emerald-300 font-bold" : "text-muted-foreground"}>
              {mediaLabCheck.has3Scenes ? "✓" : "○"} ≥3 cảnh ({mediaLabCheck.sceneCount})
            </span>
            <span className={mediaLabCheck.durationOk ? "text-emerald-700 dark:text-emerald-300 font-bold" : "text-muted-foreground"}>
              {mediaLabCheck.durationOk ? "✓" : "○"} ~15s ({mediaLabCheck.durSec.toFixed(1)}s)
            </span>
            <span className={mediaLabCheck.captionsOk ? "text-emerald-700 dark:text-emerald-300 font-bold" : "text-muted-foreground"}>
              {mediaLabCheck.captionsOk ? "✓" : "○"} Phụ đề không tràn
            </span>
            <span className={mediaLabCheck.hasAudio ? "text-emerald-700 dark:text-emerald-300 font-bold" : "text-muted-foreground"}>
              {mediaLabCheck.hasAudio ? "✓" : "○"} Có tiếng khớp hình
            </span>
          </div>
          {mediaLabCheck.score >= 80 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Đạt chuẩn luyện tập
            </span>
          ) : null}
        </section>
      ) : null}

      {/* Main Editor Workspace Grid (Desktop: 3 columns, Mobile: Preview + Timeline) */}
      <div
        className={`grid gap-3 ${
          leftOpen && rightOpen
            ? "lg:grid-cols-[290px_minmax(0,1fr)_290px]"
            : leftOpen
              ? "lg:grid-cols-[290px_minmax(0,1fr)]"
              : rightOpen
                ? "lg:grid-cols-[minmax(0,1fr)_290px]"
                : "lg:grid-cols-1"
        }`}
      >
        {/* Left Panel (Desktop) */}
        {leftOpen ? (
          <aside className="hidden flex-col rounded-2xl border bg-card p-3 lg:flex">
            <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-muted/60 p-1 text-[11px] font-bold">
              {(
                [
                  ["assets", t.assets, Layers],
                  ["captions", t.captions, Subtitles],
                  ["storyboard", t.storyboard, Sparkles],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`left-tab-${key}`}
                  aria-pressed={leftTab === key}
                  onClick={() => setLeftTab(key)}
                  className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                    leftTab === key
                      ? "bg-background text-primary shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>

            {leftTab === "assets" ? renderAssetsPanel() : null}
            {leftTab === "captions" ? (
              <CaptionsPanel
                project={project}
                playheadUs={playheadUs}
                lang={lang}
                onChangeCaptions={(captions: CaptionCue[]) =>
                  applyEdit((curr) => ({
                    ...curr,
                    captions,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                onToggleBurnCaptions={(burnCaptions) =>
                  applyEdit((curr) => ({
                    ...curr,
                    burnCaptions,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                onSeek={(us) => {
                  setPlaying(false);
                  setPlayheadUs(us);
                }}
              />
            ) : null}
            {leftTab === "storyboard" ? (
              <StoryboardPanel
                lang={lang}
                assets={project.assets}
                onApplyProject={(sbProject) => {
                  sbProject.id = project.id;
                  setHistory((h) => commitEdit(h, sbProject));
                  setSelectedClipId(sbProject.tracks[0]?.clips[0]?.id ?? null);
                  setPlayheadUs(0);
                  void persistProjectNow(sbProject);
                }}
              />
            ) : null}
          </aside>
        ) : null}

        {/* Center Preview Player */}
        <div className="min-w-0">
          <PreviewPlayer
            project={project}
            assetBlobs={assetBlobs}
            playheadUs={playheadUs}
            playing={playing}
            lang={lang}
            onPlayheadChange={setPlayheadUs}
            onPlayingChange={setPlaying}
          />
        </div>

        {/* Right Properties Inspector (Desktop) */}
        {rightOpen ? (
          <aside className="hidden max-h-[600px] flex-col overflow-y-auto rounded-2xl border bg-card p-3.5 lg:flex">
            <InspectorPanel
              project={project}
              selectedClip={selectedClip}
              lang={lang}
              onUpdateClip={(clipId, patch) =>
                applyEdit((curr) => updateClip(curr, clipId, patch))
              }
              onReplaceClipAsset={(clipId, asset, policy: ShortMediaPolicy) =>
                applyEdit((curr) =>
                  applyShortMediaToClip(curr, clipId, asset, policy),
                )
              }
              onUpdateProjectCanvas={(patch) =>
                applyEdit((curr) => {
                  const ratio: AspectRatio =
                    patch.aspectRatio ?? curr.canvas.aspectRatio;
                  const dims = dimensionsForAspect(ratio, "720p");
                  return {
                    ...curr,
                    fps: patch.fps ?? curr.fps,
                    canvas: {
                      ...curr.canvas,
                      aspectRatio: ratio,
                      width: dims.width,
                      height: dims.height,
                      background: patch.background ?? curr.canvas.background,
                    },
                    updatedAt: new Date().toISOString(),
                  };
                })
              }
            />
          </aside>
        ) : null}
      </div>

      {/* Bottom Multi-Track Timeline */}
      <TimelinePanel
        project={project}
        playheadUs={playheadUs}
        selectedClipId={selectedClipId}
        lang={lang}
        onSelectClip={(id) => {
          setSelectedClipId(id);
          // On mobile, tapping a clip opens Inspector sheet cleanly when user taps edit
        }}
        onSeek={(us) => {
          setPlaying(false);
          setPlayheadUs(us);
        }}
        onSplitAtPlayhead={() => {
          if (!selectedClipId) return;
          setHistory((h) => {
            const { project: next, rightClipId } = splitClipAt(
              h.present,
              selectedClipId,
              playheadUs,
            );
            if (!rightClipId) return h;
            setSelectedClipId(rightClipId);
            void persistProjectNow(next);
            return commitEdit(h, next);
          });
        }}
        onDuplicateClip={(clipId) => {
          setHistory((h) => {
            const { project: next, copyId } = duplicateClip(h.present, clipId);
            if (copyId) setSelectedClipId(copyId);
            return commitEdit(h, next);
          });
        }}
        onDeleteClip={(clipId, ripple) => {
          applyEdit((curr) => deleteClip(curr, clipId, ripple));
          setSelectedClipId(null);
        }}
        onToggleSnap={() =>
          applyEdit((curr) => ({
            ...curr,
            snapEnabled: !curr.snapEnabled,
          }))
        }
        onToggleTrackMute={(trackId) =>
          applyEdit((curr) => toggleTrackMute(curr, trackId))
        }
        onToggleTrackHidden={(trackId) =>
          applyEdit((curr) => toggleTrackHidden(curr, trackId))
        }
        onAddTextClip={handleAddTextClip}
        onBeginDrag={() => setHistory((h) => beginTransaction(h))}
        onMoveClip={(clipId, startUs) =>
          setHistory((h) =>
            updateTransaction(
              h,
              moveClip(h.present, clipId, startUs, { playheadUs }),
            ),
          )
        }
        onTrimStart={(clipId, newStartUs) =>
          setHistory((h) =>
            updateTransaction(h, trimClipStart(h.present, clipId, newStartUs)),
          )
        }
        onTrimEnd={(clipId, newEndUs) =>
          setHistory((h) =>
            updateTransaction(h, trimClipEnd(h.present, clipId, newEndUs)),
          )
        }
        onEndDrag={() => setHistory((h) => endTransaction(h))}
      />

      {/* Mobile Drawer Panel (shown below timeline when opened) */}
      {mobileDrawer !== "none" ? (
        <section className="rounded-2xl border bg-card p-3.5 lg:hidden">
          <div className="mb-3 flex items-center justify-between border-b pb-2">
            <strong className="text-xs font-extrabold uppercase tracking-wider text-primary">
              {mobileDrawer === "assets"
                ? t.assets
                : mobileDrawer === "inspector"
                  ? t.properties
                  : mobileDrawer === "captions"
                    ? t.captions
                    : t.storyboard}
            </strong>
            <button
              type="button"
              onClick={() => setMobileDrawer("none")}
              className="rounded-lg border px-2.5 py-1 text-xs font-bold"
            >
              Đóng
            </button>
          </div>
          {mobileDrawer === "assets" ? renderAssetsPanel() : null}
          {mobileDrawer === "inspector" ? (
            <InspectorPanel
              project={project}
              selectedClip={selectedClip}
              lang={lang}
              onUpdateClip={(clipId, patch) =>
                applyEdit((curr) => updateClip(curr, clipId, patch))
              }
              onReplaceClipAsset={(clipId, asset, policy) =>
                applyEdit((curr) =>
                  applyShortMediaToClip(curr, clipId, asset, policy),
                )
              }
              onUpdateProjectCanvas={(patch) =>
                applyEdit((curr) => {
                  const ratio = patch.aspectRatio ?? curr.canvas.aspectRatio;
                  const dims = dimensionsForAspect(ratio, "720p");
                  return {
                    ...curr,
                    fps: patch.fps ?? curr.fps,
                    canvas: {
                      ...curr.canvas,
                      aspectRatio: ratio,
                      width: dims.width,
                      height: dims.height,
                      background: patch.background ?? curr.canvas.background,
                    },
                  };
                })
              }
            />
          ) : null}
          {mobileDrawer === "captions" ? (
            <CaptionsPanel
              project={project}
              playheadUs={playheadUs}
              lang={lang}
              onChangeCaptions={(captions) =>
                applyEdit((curr) => ({ ...curr, captions }))
              }
              onToggleBurnCaptions={(burnCaptions) =>
                applyEdit((curr) => ({ ...curr, burnCaptions }))
              }
              onSeek={(us) => {
                setPlaying(false);
                setPlayheadUs(us);
              }}
            />
          ) : null}
          {mobileDrawer === "storyboard" ? (
            <StoryboardPanel
              lang={lang}
              assets={project.assets}
              onApplyProject={(sbProject) => {
                sbProject.id = project.id;
                setHistory((h) => commitEdit(h, sbProject));
                setMobileDrawer("none");
              }}
            />
          ) : null}
        </section>
      ) : null}

      {/* Mobile Bottom Tool Strip (large touch targets + safe area) */}
      <div
        role="toolbar"
        aria-label="Công cụ chỉnh sửa di động"
        className="sticky bottom-14 z-20 grid grid-cols-4 gap-1.5 rounded-2xl border bg-card/95 p-1.5 shadow-lg backdrop-blur lg:hidden"
      >
        {(
          [
            ["assets", t.assets, Layers],
            ["inspector", t.properties, Sliders],
            ["captions", t.captions, Subtitles],
            ["storyboard", t.storyboard, Sparkles],
          ] as const
        ).map(([key, label, Icon]) => {
          const active = mobileDrawer === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setMobileDrawer(active ? "none" : key)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Export Dialog (tracks Media Lab completion too) */}
      <ExportDialog
        open={exportOpen}
        onOpenChange={(nextOpen) => {
          setExportOpen(nextOpen);
          if (!nextOpen && isMediaLab) {
            setMediaLabExported(true);
          }
        }}
        project={project}
        assetBlobs={assetBlobs}
        lang={lang}
      />

      {/* Switch Template Dialog with Duplicate Backup Option */}
      <Dialog open={templateSwitchOpen} onOpenChange={setTemplateSwitchOpen}>
        <DialogContent className="video-dialog max-h-[85dvh] max-w-2xl overflow-y-auto">
          <DialogTitle className="text-base font-extrabold">
            Đổi mẫu nhịp dựng
          </DialogTitle>
          <DialogDescription className="text-xs">
            Tệp media đã nhập vẫn được giữ lại. Bạn có thể tự động tạo một bản sao dự án hiện tại trước khi áp mẫu mới.
          </DialogDescription>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border bg-primary/10 p-3 text-xs font-bold">
            <input
              type="checkbox"
              checked={copyBeforeSwitch}
              onChange={(e) => setCopyBeforeSwitch(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <Copy className="h-4 w-4 text-primary" aria-hidden="true" />
            {t.switchTemplateCopy}
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {VIDEO_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => void handleSwitchTemplate(tpl)}
                className="flex flex-col rounded-xl border p-3 text-left hover:border-primary hover:bg-accent/50"
              >
                <span className="font-mono text-[11px] font-bold text-primary">
                  {tpl.rhythmLabel} · {tpl.slots.length} cảnh
                </span>
                <strong className="mt-1 text-sm">{tpl.nameVi}</strong>
                <span className="mt-0.5 text-xs text-muted-foreground">
                  {tpl.taglineVi}
                </span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
