"use client";
import Link from "next/link";
import * as React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cloud,
  Copy,
  Crown,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  History,
  ImagePlus,
  LayoutTemplate,
  Lock,
  Maximize2,
  Palette,
  Play,
  Plus,
  Presentation,
  Printer,
  RefreshCw,
  Replace,
  Save,
  Scissors,
  Search,
  Settings2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteStudioCloudDocAction,
  loadStudioCloudDocAction,
  saveStudioCloudDocAction,
} from "@/app/actions/subscriptions";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SlidePreview } from "@/components/studio/slide-preview";
import {
  StudioQuickCreate,
  type QuickCreatePresetStyle,
} from "@/components/studio/studio-quick-create";
import { splitOverflowingSlide } from "@/lib/studio-generator";
import {
  parseComparisonSides,
  parseTableData,
  validateProjectScenes,
} from "@/lib/studio-layout";
import {
  applyTemplateDesignKeepingContent,
  createStudioProject,
  getStudioTheme,
  layoutDescriptions,
  layoutNames,
  layouts,
  projectSchema,
  studioFontMeta,
  studioFonts,
  studioStockPhotos,
  studioStyleMeta,
  studioStyles,
  studioThemes,
  type StudioFont,
  type StudioLayout,
  type StudioProject,
  type StudioSlide,
  type StudioStyle,
  type StudioTemplate,
} from "@/lib/studio-model";
import {
  getTemplateById,
  studioCategories,
  studioStyleTags,
  studioTemplates,
} from "@/lib/studio-templates";
import { FREE_TEMPLATE_COUNT, PRO_TEMPLATE_COUNT, isProTemplate } from "@/lib/studio-plans";
import type { StudioCloudDocSummary, UserEntitlement } from "@/lib/types";

const DRAFT_KEY = "saigondualuoi-studio-v1";
const HISTORY_KEY = "saigondualuoi-studio-history-v1";

interface StudioSnapshot {
  id: string;
  savedAt: string;
  label: string;
  project: StudioProject;
}

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export function DocumentStudio({
  entitlement,
  initialCloudDocs = [],
}: {
  entitlement?: UserEntitlement;
  initialCloudDocs?: StudioCloudDocSummary[];
} = {}) {
  const canUseProTemplates = entitlement ? entitlement.unlocksProTemplates : true;
  const maxSlidesAllowed = entitlement ? entitlement.maxSlides : 30;
  const isAuthenticated = entitlement ? entitlement.isAuthenticated : false;
  const hasTierSystem = Boolean(entitlement);

  const [project, setProject] = React.useState<StudioProject | null>(null);
  const [draft, setDraft] = React.useState<StudioProject | null>(null);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("Tất cả");
  const [styleTag, setStyleTag] = React.useState("Tất cả");
  const [tierFilter, setTierFilter] = React.useState<"all" | "free" | "pro">("all");
  const [kind, setKind] = React.useState<"all" | "slides" | "document">("all");
  const [proGateTemplate, setProGateTemplate] = React.useState<StudioTemplate | null>(null);
  const [cloudDocs, setCloudDocs] = React.useState<StudioCloudDocSummary[]>(initialCloudDocs);
  const [activeCloudDocId, setActiveCloudDocId] = React.useState<string | null>(null);
  const [cloudOpen, setCloudOpen] = React.useState(false);
  const [cloudBusy, setCloudBusy] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const [tab, setTab] = React.useState<"content" | "design">("content");
  const [busy, setBusy] = React.useState(false);
  const [busyLabel, setBusyLabel] = React.useState("");
  const [saveStatus, setSaveStatus] = React.useState("");
  const [storageError, setStorageError] = React.useState("");
  const [exportError, setExportError] = React.useState<{ format: "pptx" | "docx" | "json"; message: string } | null>(null);
  const [presenting, setPresenting] = React.useState(false);
  const [presentationIndex, setPresentationIndex] = React.useState(0);
  const [previewTemplate, setPreviewTemplate] = React.useState<StudioTemplate | null>(null);
  const [previewSlideIndex, setPreviewSlideIndex] = React.useState(0);
  const [appliedQuickStyle, setAppliedQuickStyle] = React.useState<QuickCreatePresetStyle | null>(null);
  const [confirmState, setConfirmState] = React.useState<ConfirmState | null>(null);
  const [showStockPicker, setShowStockPicker] = React.useState(false);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);
  const [findOpen, setFindOpen] = React.useState(false);
  const [findText, setFindText] = React.useState("");
  const [replaceText, setReplaceText] = React.useState("");
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [snapshots, setSnapshots] = React.useState<StudioSnapshot[]>([]);

  const importInput = React.useRef<HTMLInputElement>(null);
  const imageInput = React.useRef<HTMLInputElement>(null);
  const touchStartX = React.useRef<number | null>(null);
  const projectRef = React.useRef(project);
  projectRef.current = project;
  const activeRef = React.useRef(active);
  activeRef.current = active;

  // Load saved localStorage draft & version history safely
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const result = projectSchema.safeParse(JSON.parse(raw));
        if (result.success) setDraft(result.data);
      }
      const rawHistory = localStorage.getItem(HISTORY_KEY);
      if (rawHistory) {
        const parsed = JSON.parse(rawHistory);
        if (Array.isArray(parsed)) {
          const valid: StudioSnapshot[] = [];
          for (const item of parsed) {
            const check = projectSchema.safeParse(item?.project);
            if (check.success && typeof item?.id === "string" && typeof item?.savedAt === "string") {
              valid.push({
                id: item.id,
                savedAt: item.savedAt,
                label: typeof item.label === "string" ? item.label : check.data.name,
                project: check.data,
              });
            }
          }
          setSnapshots(valid.slice(0, 8));
        }
      }
    } catch {
      // Ignore invalid or blocked localStorage on initial load
    }
  }, []);

  const saveVersionSnapshot = React.useCallback((target: StudioProject, label?: string) => {
    const entry: StudioSnapshot = {
      id: crypto.randomUUID(),
      savedAt: new Date().toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
      }),
      label: label ?? `${target.name} (${target.slides.length} trang)`,
      project: target,
    };
    setSnapshots((previous) => {
      const next = [entry, ...previous].slice(0, 8);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Keep in-memory snapshots even if storage quota is tight
      }
      return next;
    });
  }, []);

  // Auto-save active project to localStorage with clear quota/error status
  React.useEffect(() => {
    if (!project) return;
    setSaveStatus("Đang lưu nháp…");
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(project));
        setDraft(project);
        setStorageError("");
        setSaveStatus("Đã lưu tự động trên thiết bị");
      } catch {
        const message =
          "Bộ nhớ trình duyệt đã đầy hoặc bị chặn nên không thể tự lưu nháp. Hãy nhấn “Lưu JSON” để giữ tài liệu của bạn.";
        setStorageError(message);
        setSaveStatus("Chưa lưu được nháp cục bộ");
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [project]);

  // Presentation keyboard controls (iterates visible slides only)
  React.useEffect(() => {
    if (!presenting) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handler = (event: KeyboardEvent) => {
      const total = Math.max(
        1,
        (projectRef.current?.slides.filter((item) => !item.hidden).length ?? 0) ||
          (projectRef.current?.slides.length ?? 1),
      );
      if (event.key === "Escape") {
        setPresenting(false);
      } else if (event.key === "ArrowRight" || event.key === " " || event.key === "PageDown") {
        event.preventDefault();
        setPresentationIndex((value) => Math.min(total - 1, value + 1));
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        setPresentationIndex((value) => Math.max(0, value - 1));
      } else if (event.key === "Home") {
        event.preventDefault();
        setPresentationIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        setPresentationIndex(total - 1);
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", handler);
    };
  }, [presenting]);

  const askOverwriteIfNeeded = (actionLabel: string, onProceed: () => void) => {
    if (projectRef.current || draft) {
      setConfirmState({
        title: "Ghi đè bản nháp hiện tại?",
        description: `Bạn đang có bản nháp “${(projectRef.current ?? draft)?.name}”. Nếu cần giữ lại, hãy tải tệp JSON trước khi ${actionLabel}.`,
        confirmLabel: "Tiếp tục thay thế",
        onConfirm: () => {
          setConfirmState(null);
          onProceed();
        },
      });
      return;
    }
    onProceed();
  };

  const openProjectInEditor = (nextProject: StudioProject, notice?: string) => {
    setProject(nextProject);
    setActive(0);
    setTab("content");
    setExportError(null);
    setShowStockPicker(false);
    saveVersionSnapshot(nextProject, `Mở: ${nextProject.name}`);
    if (notice) toast.info(notice);
    else toast.success(`Đã mở “${nextProject.name}” trong trình chỉnh sửa.`);
  };

  const handleQuickCreate = (created: StudioProject, notice?: string) => {
    askOverwriteIfNeeded("tạo tài liệu mới", () => openProjectInEditor(created, notice));
  };

  const openTemplate = (template: StudioTemplate) => {
    if (hasTierSystem && isProTemplate(template.id) && !canUseProTemplates) {
      setPreviewTemplate(null);
      setProGateTemplate(template);
      return;
    }
    setPreviewTemplate(null);
    askOverwriteIfNeeded(`dùng mẫu “${template.name}”`, () => {
      setActiveCloudDocId(null);
      openProjectInEditor(createStudioProject(template));
    });
  };

  const handleSaveCloud = async () => {
    if (!project) return;
    if (!isAuthenticated) {
      toast.info("Đăng nhập để lưu tài liệu Studio lên đám mây và mở trên mọi thiết bị.");
      window.location.assign("/login?next=/studio");
      return;
    }
    setCloudBusy(true);
    try {
      const result = await saveStudioCloudDocAction({ docId: activeCloudDocId, project });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if (result.data) {
        setActiveCloudDocId(result.data.id);
        setCloudDocs((prev) => [
          result.data!,
          ...prev.filter((item) => item.id !== result.data!.id),
        ]);
      }
      toast.success(result.message ?? "Đã lưu tài liệu lên đám mây.");
    } catch {
      toast.error("Không thể kết nối đám mây lúc này.");
    } finally {
      setCloudBusy(false);
    }
  };

  const handleOpenCloudDoc = async (docId: string) => {
    setCloudBusy(true);
    try {
      const result = await loadStudioCloudDocAction(docId);
      if (!result.ok || !result.data) {
        toast.error(result.ok ? "Không mở được tài liệu." : result.error);
        return;
      }
      setCloudOpen(false);
      setActiveCloudDocId(result.data.id);
      openProjectInEditor(result.data.project, `Đã mở tài liệu đám mây “${result.data.project.name}”.`);
    } catch {
      toast.error("Không thể tải tài liệu đám mây.");
    } finally {
      setCloudBusy(false);
    }
  };

  const handleDeleteCloudDoc = async (docId: string) => {
    setCloudBusy(true);
    try {
      const result = await deleteStudioCloudDocAction(docId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setCloudDocs((prev) => prev.filter((item) => item.id !== docId));
      if (activeCloudDocId === docId) setActiveCloudDocId(null);
      toast.success(result.message ?? "Đã xóa tài liệu đám mây.");
    } catch {
      toast.error("Không thể xóa tài liệu lúc này.");
    } finally {
      setCloudBusy(false);
    }
  };

  const openTemplatePreview = (template: StudioTemplate) => {
    setPreviewTemplate(template);
    setPreviewSlideIndex(0);
  };

  const patch = (change: Partial<StudioProject>) => {
    setExportError(null);
    setProject((previous) => (previous ? { ...previous, ...change } : previous));
  };

  const updateSlide = (change: Partial<StudioSlide>) => {
    setExportError(null);
    setProject((previous) =>
      previous
        ? {
            ...previous,
            slides: previous.slides.map((slide, index) => (index === active ? { ...slide, ...change } : slide)),
          }
        : previous,
    );
  };

  const newSlide = () => {
    if (!project || project.slides.length >= maxSlidesAllowed) {
      if (project && project.slides.length >= maxSlidesAllowed && hasTierSystem && !canUseProTemplates) {
        toast.info(`Gói ${entitlement?.planName} hỗ trợ tối đa ${maxSlidesAllowed} trang. Nâng cấp Slide Pro để tạo tới 50–100 trang.`);
      }
      return;
    }
    const slide: StudioSlide = {
      id: crypto.randomUUID(),
      layout: "bullets",
      title: "Nội dung tiếp theo",
      subtitle: "",
      body: "Thêm ý chính của bạn tại đây",
      notes: "",
      hidden: false,
      image: "",
    };
    const slides = [...project.slides];
    slides.splice(active + 1, 0, slide);
    patch({ slides });
    setActive(active + 1);
  };

  const duplicate = () => {
    if (!project || project.slides.length >= 30) return;
    const slides = [...project.slides];
    slides.splice(active + 1, 0, { ...slides[active], id: crypto.randomUUID() });
    patch({ slides });
    setActive(active + 1);
  };

  const reorder = (direction: number) => {
    if (!project) return;
    const destination = active + direction;
    if (destination < 0 || destination >= project.slides.length) return;
    const slides = [...project.slides];
    [slides[active], slides[destination]] = [slides[destination], slides[active]];
    patch({ slides });
    setActive(destination);
  };

  const moveSlideTo = (fromIndex: number, toIndex: number) => {
    if (!project || fromIndex === toIndex) return;
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= project.slides.length || toIndex >= project.slides.length) return;
    const slides = [...project.slides];
    const [moved] = slides.splice(fromIndex, 1);
    slides.splice(toIndex, 0, moved);
    patch({ slides });
    setActive(toIndex);
  };

  const countFindMatches = (queryStr: string): number => {
    if (!project || !queryStr) return 0;
    const escaped = queryStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "gi");
    return project.slides.reduce((sum, item) => {
      const fields = [item.title, item.subtitle, item.body, item.notes];
      return sum + fields.reduce((acc, text) => acc + (text.match(regex)?.length ?? 0), 0);
    }, 0);
  };

  const handleReplaceAll = () => {
    if (!project || !findText) return;
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "gi");
    const matches = countFindMatches(findText);
    if (matches === 0) {
      toast.info("Không tìm thấy cụm từ phù hợp trong tài liệu.");
      return;
    }
    saveVersionSnapshot(project, `Trước khi thay thế “${findText.slice(0, 20)}”`);
    const nextSlides = project.slides.map((item) => ({
      ...item,
      title: item.title.replace(regex, replaceText).slice(0, 110),
      subtitle: item.subtitle.replace(regex, replaceText).slice(0, 180),
      body: item.body.replace(regex, replaceText).slice(0, 1400),
      notes: item.notes.replace(regex, replaceText).slice(0, 2500),
    }));
    patch({ slides: nextSlides });
    setFindOpen(false);
    toast.success(`Đã thay thế ${matches} vị trí trong toàn tài liệu.`);
  };

  const removeSlide = () => {
    if (!project || project.slides.length === 1) return;
    const currentSlide = project.slides[active];
    const hasMeaningfulContent = Boolean(
      currentSlide.title.trim() || currentSlide.body.trim() || currentSlide.image || currentSlide.notes.trim(),
    );

    const doDelete = () => {
      setProject((previous) => {
        if (!previous || previous.slides.length <= 1) return previous;
        const slides = previous.slides.filter((_, index) => index !== active);
        setActive((prev) => Math.min(prev, slides.length - 1));
        return { ...previous, slides };
      });
    };

    if (hasMeaningfulContent) {
      setConfirmState({
        title: `Xóa trang ${active + 1}?`,
        description: `Trang “${currentSlide.title || "Chưa có tiêu đề"}” đang có nội dung. Thao tác xóa không thể hoàn tác trực tiếp.`,
        confirmLabel: "Xóa trang",
        destructive: true,
        onConfirm: () => {
          setConfirmState(null);
          doDelete();
          toast.success("Đã xóa trang.");
        },
      });
      return;
    }

    doDelete();
  };

  const handleAutoSplitActiveSlide = () => {
    if (!project) return;
    const next = splitOverflowingSlide(project, active);
    if (!next) {
      toast.error("Không thể tách thêm vì tài liệu sẽ vượt giới hạn 30 trang hoặc trang chưa có nội dung để tách.");
      return;
    }
    setProject(next);
    toast.success("Đã tách nội dung tràn sang trang mới mà không làm mất chữ.");
  };

  const download = async (format: "pptx" | "docx" | "json") => {
    if (!project) return;
    setExportError(null);
    const validation = projectSchema.safeParse(project);
    if (!validation.success) {
      const msg = validation.error.issues[0]?.message ?? "Dữ liệu tài liệu chưa hợp lệ.";
      setExportError({ format, message: msg });
      toast.error(msg);
      return;
    }

    if (format === "pptx") {
      const issues = validateProjectScenes(project);
      if (issues.length > 0) {
        const first = issues[0];
        setActive(first.index);
        const msg = `Slide ${first.index + 1}: ${first.warnings[0]} Hãy rút gọn nội dung hoặc bấm “Tự tách sang trang mới” trước khi tải PowerPoint.`;
        setExportError({ format, message: msg });
        toast.error(msg);
        return;
      }
    }

    setBusy(true);
    setBusyLabel(
      format === "pptx"
        ? "Đang tạo PowerPoint (.pptx)…"
        : format === "docx"
          ? "Đang tạo Word (.docx)…"
          : "Đang lưu tệp JSON…",
    );

    try {
      const exporter = await import("@/lib/studio-export");
      const blob =
        format === "json"
          ? new Blob([JSON.stringify(project, null, 2)], { type: "application/json" })
          : format === "pptx"
            ? await exporter.exportStudioPowerPoint(project)
            : await exporter.exportStudioWord(project);
      const filename = exporter.sanitizeStudioFilename(project.name || "Tai lieu", format);
      exporter.downloadStudioBlob(blob, filename);
      toast.success(`Đã tải xuống tệp ${format.toUpperCase()}.`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Không xuất được tệp. Vui lòng thử lại.";
      setExportError({ format, message: msg });
      toast.error(msg);
    } finally {
      setBusy(false);
      setBusyLabel("");
    }
  };

  const importDraft = async (file: File) => {
    if (file.size > 14 * 1024 * 1024) {
      toast.error("Tệp bản nháp tối đa 14 MB.");
      return;
    }
    try {
      const parsedJson = JSON.parse(await file.text());
      const result = projectSchema.safeParse(parsedJson);
      if (!result.success) {
        throw new Error(result.error.issues[0]?.message ?? "Bản nháp không đúng định dạng hoặc vượt giới hạn 30 trang.");
      }
      const nextProject = result.data;
      if (projectRef.current || draft) {
        setConfirmState({
          title: "Mở bản nháp JSON này?",
          description: `Bản nháp “${nextProject.name}” (${nextProject.slides.length} trang) sẽ thay thế bản nháp đang lưu trên thiết bị.`,
          confirmLabel: "Mở bản nháp",
          onConfirm: () => {
            setConfirmState(null);
            openProjectInEditor(nextProject, "Đã mở bản nháp JSON thành công.");
          },
        });
      } else {
        openProjectInEditor(nextProject, "Đã mở bản nháp JSON thành công.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error && error.message && !error.message.includes("JSON")
          ? error.message
          : "Không mở được bản nháp. Vui lòng chọn đúng tệp .json đã xuất từ saigondualuoi Studio.",
      );
    }
  };

  const uploadImage = async (file: File) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error("Chỉ hỗ trợ ảnh định dạng PNG, JPEG hoặc WebP.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Mỗi ảnh tải lên tối đa 3 MB. Hãy chọn ảnh dung lượng nhỏ hơn.");
      return;
    }
    const slideId = projectRef.current?.slides[activeRef.current]?.id;
    if (!slideId) return;
    const url = URL.createObjectURL(file);
    setBusy(true);
    setBusyLabel("Đang xử lý ảnh…");

    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Không đọc được dữ liệu ảnh."));
        img.src = url;
      });

      if (image.naturalWidth < 60 || image.naturalHeight < 60) {
        throw new Error("Ảnh quá nhỏ (tối thiểu 60×60 px).");
      }
      if (image.naturalWidth * image.naturalHeight > 24000000) {
        throw new Error("Ảnh có độ phân giải quá lớn (tối đa 24 megapixel).");
      }

      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Không khởi tạo được bộ xử lý ảnh trên trình duyệt.");

      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", 0.85);

      const previous = projectRef.current;
      if (!previous || !previous.slides.some((slide) => slide.id === slideId)) return;
      const next: StudioProject = {
        ...previous,
        slides: previous.slides.map((slide) =>
          slide.id === slideId
            ? {
                ...slide,
                image: data,
                layout: slide.layout === "cover" || slide.layout === "closing" ? slide.layout : "image",
              }
            : slide,
        ),
      };

      const parsed = projectSchema.safeParse(next);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Ảnh vượt giới hạn dung lượng tài liệu.");
      setProject(parsed.data);
      setShowStockPicker(false);
      toast.success("Đã thêm ảnh vào trang.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không đọc được ảnh.");
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
      setBusyLabel("");
    }
  };

  const applyLocalStockPhoto = (photoPath: string) => {
    updateSlide({
      image: photoPath,
      layout: slideLayoutForImage(project?.slides[active]?.layout ?? "image"),
    });
    setShowStockPicker(false);
    toast.success("Đã áp dụng ảnh minh họa có sẵn.");
  };

  const slideLayoutForImage = (current: StudioLayout): StudioLayout => {
    return current === "cover" || current === "closing" ? current : "image";
  };

  const handleBackToGallery = () => {
    if (!project) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(project));
      setDraft(project);
      setProject(null);
    } catch {
      setConfirmState({
        title: "Chưa lưu được bản nháp lên thiết bị",
        description:
          "Bộ nhớ trình duyệt không đủ để tự lưu. Bạn có thể tải tệp JSON trước, hoặc vẫn quay về thư viện và bỏ các thay đổi chưa lưu.",
        confirmLabel: "Vẫn quay về thư viện",
        destructive: true,
        onConfirm: () => {
          setConfirmState(null);
          setProject(null);
        },
      });
    }
  };

  const fileInputs = (
    <>
      <input
        ref={importInput}
        type="file"
        accept=".json,application/json"
        aria-label="Mở bản nháp JSON"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void importDraft(file);
          event.target.value = "";
        }}
      />
      <input
        ref={imageInput}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label="Thêm ảnh vào trang"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void uploadImage(file);
          event.target.value = "";
        }}
      />
    </>
  );

  const confirmDialog = (
    <Dialog open={Boolean(confirmState)} onOpenChange={(open) => !open && setConfirmState(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{confirmState?.title}</DialogTitle>
          <DialogDescription>{confirmState?.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setConfirmState(null)}>
            Hủy
          </Button>
          <Button
            type="button"
            variant={confirmState?.destructive ? "destructive" : "default"}
            onClick={() => confirmState?.onConfirm()}
          >
            {confirmState?.confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  const proGateDialog = (
    <Dialog open={Boolean(proGateTemplate)} onOpenChange={(open) => !open && setProGateTemplate(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-amber-500" aria-hidden="true" />
            Mẫu độc quyền gói Slide Pro
          </DialogTitle>
          <DialogDescription>
            Mẫu <strong>“{proGateTemplate?.name}”</strong> thuộc bộ {PRO_TEMPLATE_COUNT} mẫu cao
            cấp của gói <strong>Slide Pro</strong>. Bạn có thể xem trước toàn bộ các trang miễn phí,
            hoặc nâng hạng để mở khóa chỉnh sửa, xuất tệp và lưu tới 50–1.000 tài liệu trên đám mây.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setProGateTemplate(null)}>
            Tiếp tục dùng 40 mẫu miễn phí
          </Button>
          <Link href="/pricing" className={buttonVariants({ variant: "gradient" })}>
            <Crown className="h-4 w-4" aria-hidden="true" />
            Xem gói Slide Pro
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  const cloudDialog = (
    <Dialog open={cloudOpen} onOpenChange={setCloudOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-primary" aria-hidden="true" />
            Tài liệu Studio trên đám mây ({cloudDocs.length}/{entitlement?.maxCloudDocs ?? 0})
          </DialogTitle>
          <DialogDescription>
            Đồng bộ an toàn trên cơ sở dữ liệu Supabase theo tài khoản của bạn.
          </DialogDescription>
        </DialogHeader>
        {!isAuthenticated ? (
          <div className="space-y-3 rounded-xl border bg-muted/40 p-4 text-sm">
            <p className="text-muted-foreground">
              Đăng nhập để lưu tài liệu lên đám mây và mở tiếp trên bất kỳ máy tính hay điện thoại nào.
            </p>
            <Link href="/login?next=/studio" className={buttonVariants({ variant: "gradient", size: "sm" })}>
              Đăng nhập ngay
            </Link>
          </div>
        ) : cloudDocs.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Bạn chưa lưu tài liệu nào lên đám mây. Hãy mở một bài trong trình chỉnh sửa và bấm “Lưu đám mây”.
          </p>
        ) : (
          <ul className="max-h-72 space-y-2 overflow-y-auto">
            {cloudDocs.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between gap-2 rounded-xl border p-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{doc.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {doc.kind === "word" ? "Word (.docx)" : "PowerPoint (.pptx)"} · {doc.slide_count} trang
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={cloudBusy}
                    onClick={() => void handleOpenCloudDoc(doc.id)}
                  >
                    Mở
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`Xóa tài liệu ${doc.title}`}
                    disabled={cloudBusy}
                    onClick={() => void handleDeleteCloudDoc(doc.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <DialogFooter>
          <Link href="/pricing" className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Crown className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            Mở rộng dung lượng
          </Link>
          <Button type="button" variant="outline" size="sm" onClick={() => setCloudOpen(false)}>
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  // =========================================================================
  // VIEW 1: QUICK CREATE + 64-TEMPLATE GALLERY
  // =========================================================================
  if (!project) {
    const normalizedQuery = query.trim().toLocaleLowerCase("vi");
    const filtered = studioTemplates.filter((template) => {
      if (kind !== "all" && template.kind !== kind) return false;
      if (hasTierSystem && tierFilter === "free" && isProTemplate(template.id)) return false;
      if (hasTierSystem && tierFilter === "pro" && !isProTemplate(template.id)) return false;
      if (category !== "Tất cả" && template.category !== category) return false;
      if (styleTag !== "Tất cả" && template.styleTag !== styleTag) return false;
      if (!normalizedQuery) return true;
      return `${template.name} ${template.description} ${template.category} ${template.styleTag}`
        .toLocaleLowerCase("vi")
        .includes(normalizedQuery);
    });

    const previewedProject = previewTemplate ? createStudioProject(previewTemplate) : null;

    return (
      <section className="document-studio">
        {/* Top brand strip & draft actions */}
        <div className="studio-top-banner">
          <div>
            <span className="studio-mark">
              <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
              saigondualuoi Studio
            </span>
            <h1>Tạo slide PowerPoint & tài liệu Word từ nội dung của bạn</h1>
            <p>
              Nhập nội dung hoặc chọn từ {studioTemplates.length} mẫu thiết kế sẵn thuộc {studioCategories.length} chủ đề. Chỉnh sửa trực tiếp và tải tệp .pptx / .docx chỉnh sửa được hoàn toàn.
            </p>
            <div className="studio-format-pills">
              <span>
                <Presentation aria-hidden="true" />
                PowerPoint .pptx
              </span>
              <span>
                <FileText aria-hidden="true" />
                Word .docx
              </span>
              <span>
                <Palette aria-hidden="true" />
                {studioTemplates.length} mẫu · {studioThemes.length} bảng màu · {studioStyles.length} phong cách
              </span>
              <span>
                <Check aria-hidden="true" />
                Chỉnh sửa native
              </span>
            </div>
          </div>
          <div className="studio-top-actions">
            {hasTierSystem && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCloudOpen(true)}
              >
                <Cloud className="h-4 w-4" aria-hidden="true" />
                Đám mây ({cloudDocs.length}/{entitlement?.maxCloudDocs ?? 0})
              </Button>
            )}
            {hasTierSystem && (
              <Link
                href="/pricing"
                className={buttonVariants({
                  variant: canUseProTemplates ? "secondary" : "gradient",
                  size: "sm",
                })}
              >
                <Crown className="h-4 w-4" aria-hidden="true" />
                {canUseProTemplates ? entitlement?.planName ?? "Slide Pro" : "Nâng cấp Slide Pro"}
              </Link>
            )}
            {draft && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openProjectInEditor(draft, `Đã mở lại bản nháp “${draft.name}”.`)}
              >
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                Tiếp tục bản nháp ({draft.slides.length} trang)
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={() => importInput.current?.click()}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Mở tệp nháp (.json)
            </Button>
          </div>
        </div>

        {/* Prominent Quick Create flow */}
        <StudioQuickCreate appliedStyle={appliedQuickStyle} onCreateProject={handleQuickCreate} />

        {/* Template Library */}
        <div className="studio-library-section">
          <div className="studio-gallery-toolbar">
            <div>
              <h2>Thư viện mẫu thiết kế sẵn</h2>
              <p className="studio-library-sub">
                Xem trước đầy đủ các trang của từng mẫu trước khi chọn dùng hoặc áp dụng phong cách cho nội dung của bạn.
              </p>
            </div>
            <div className="studio-kind-tabs" role="group" aria-label="Lọc theo định dạng tài liệu">
              {(
                [
                  ["all", `Tất cả (${studioTemplates.length})`],
                  ["slides", `PowerPoint (${studioTemplates.filter((t) => t.kind === "slides").length})`],
                  ["document", `Word (${studioTemplates.filter((t) => t.kind === "document").length})`],
                ] as const
              ).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)}>
                  {label}
                </button>
              ))}
            </div>
            {hasTierSystem && (
              <div className="studio-kind-tabs" role="group" aria-label="Lọc theo hạng mẫu">
                {(
                  [
                    ["all", "Mọi hạng"],
                    ["free", `Miễn phí (${FREE_TEMPLATE_COUNT})`],
                    ["pro", `Slide Pro (${PRO_TEMPLATE_COUNT})`],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={tierFilter === value}
                    onClick={() => setTierFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="studio-filter-row">
            <div className="studio-search-and-style">
              <label className="studio-search">
                <Search className="h-4 w-4" aria-hidden="true" />
                <input
                  aria-label="Tìm kiếm mẫu tài liệu"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Tìm theo tên mẫu, chủ đề, phong cách…"
                />
              </label>

              <div className="studio-style-pills" role="group" aria-label="Lọc theo phong cách">
                {["Tất cả", ...studioStyleTags].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={styleTag === tag}
                    onClick={() => setStyleTag(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="studio-categories" role="group" aria-label="Lọc theo nhóm chủ đề">
              {["Tất cả", ...studioCategories].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="studio-gallery-heading">
            <h3>
              {category === "Tất cả" ? "Toàn bộ mẫu thiết kế" : category}
              {styleTag !== "Tất cả" ? ` · ${styleTag}` : ""}
            </h3>
            <span>{filtered.length} mẫu phù hợp</span>
          </div>

          <div className="studio-template-grid">
            {filtered.map((template) => {
              const preview = createStudioProject(template);
              const theme = getStudioTheme(template.themeId);
              return (
                <article key={template.id} className={`studio-template-card ${template.kind === "document" ? "word-template" : ""}`}>
                  <div
                    className="studio-template-visual"
                    onClick={() => openTemplatePreview(template)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Xem trước mẫu ${template.name}`}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openTemplatePreview(template);
                      }
                    }}
                  >
                    {template.kind === "slides" ? (
                      <SlidePreview
                        project={preview}
                        slide={preview.slides[0]}
                        label={`Xem trước bìa mẫu ${template.name}`}
                      />
                    ) : (
                      <div
                        className="studio-word-thumb"
                        style={{
                          borderTopColor: `#${theme.accent}`,
                          background: `#${theme.bg}`,
                          fontFamily: template.font,
                        }}
                      >
                        <span style={{ color: `#${theme.accent}` }}>WORD · {template.styleTag.toUpperCase()}</span>
                        <strong style={{ color: `#${theme.ink}` }}>{template.title}</strong>
                        {template.sections.slice(0, 3).map((section) => (
                          <div key={section.title}>
                            <b style={{ color: `#${theme.accent}` }}>{section.title}</b>
                            <i />
                            <i />
                          </div>
                        ))}
                      </div>
                    )}
                    <span className="studio-card-badge">
                      {hasTierSystem && isProTemplate(template.id) ? "★ Slide Pro · " : ""}
                      {template.styleTag} · {preview.slides.length} {template.kind === "slides" ? "slide" : "mục"}
                    </span>
                  </div>

                  <div className="studio-template-meta">
                    <div className="min-w-0">
                      <h4 className="flex items-center gap-1.5">
                        <span className="truncate">{template.name}</span>
                        {hasTierSystem && isProTemplate(template.id) ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                            <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                            Pro
                          </span>
                        ) : null}
                      </h4>
                      <span>
                        {template.category} · {template.kind === "slides" ? "PowerPoint" : "Word"}
                      </span>
                    </div>
                    <div className="studio-template-card-actions">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Xem trước ${template.name}`}
                        onClick={() => openTemplatePreview(template)}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Xem
                      </Button>
                      <Button
                        type="button"
                        variant={hasTierSystem && isProTemplate(template.id) && !canUseProTemplates ? "secondary" : "outline"}
                        size="sm"
                        aria-label={`Dùng mẫu ${template.name}`}
                        onClick={() => openTemplate(template)}
                      >
                        {hasTierSystem && isProTemplate(template.id) && !canUseProTemplates ? (
                          <>
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Slide Pro
                          </>
                        ) : (
                          "Dùng mẫu"
                        )}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {!filtered.length && (
            <div className="studio-empty">
              <Search className="mx-auto mb-3 h-8 w-8" aria-hidden="true" />
              <p>Chưa có mẫu phù hợp bộ lọc hiện tại. Hãy thử chủ đề hoặc phong cách khác.</p>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setQuery("");
                  setCategory("Tất cả");
                  setStyleTag("Tất cả");
                  setKind("all");
                }}
              >
                Xem toàn bộ {studioTemplates.length} mẫu
              </Button>
            </div>
          )}

          <p className="studio-local-note">
            Soạn và xuất tệp .pptx/.docx chỉnh sửa được trực tiếp trên trình duyệt. Bản nháp tự lưu trên thiết bị hiện tại; tài khoản đăng nhập có thể lưu trữ đám mây trên Supabase theo hạn mức gói (Miễn phí: 3 bài · Slide Pro: 50 bài · Creator Plus: 1.000 bài).
          </p>
        </div>
        {proGateDialog}
        {cloudDialog}

        {/* Template Preview Modal */}
        <Dialog open={Boolean(previewTemplate)} onOpenChange={(open) => !open && setPreviewTemplate(null)}>
          <DialogContent className="max-w-3xl">
            {previewTemplate && previewedProject && (
              <>
                <DialogHeader>
                  <DialogTitle>{previewTemplate.name}</DialogTitle>
                  <DialogDescription>
                    {previewTemplate.category} · {previewTemplate.styleTag} ·{" "}
                    {previewTemplate.kind === "slides" ? "PowerPoint (.pptx)" : "Word (.docx)"} ·{" "}
                    {previewedProject.slides.length} trang · Phông {previewTemplate.font}
                  </DialogDescription>
                </DialogHeader>

                {previewTemplate.kind === "slides" ? (
                  <div className="studio-modal-preview-body">
                    <div className="studio-modal-slide-stage">
                      <SlidePreview
                        project={previewedProject}
                        slide={previewedProject.slides[previewSlideIndex] ?? previewedProject.slides[0]}
                        index={previewSlideIndex}
                        label={`Trang ${previewSlideIndex + 1} của mẫu ${previewTemplate.name}`}
                      />
                    </div>
                    <div className="studio-modal-slide-nav">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={previewSlideIndex === 0}
                        onClick={() => setPreviewSlideIndex((value) => Math.max(0, value - 1))}
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        Trang trước
                      </Button>
                      <span>
                        Slide {previewSlideIndex + 1} / {previewedProject.slides.length} (
                        {layoutNames[previewedProject.slides[previewSlideIndex]?.layout ?? "cover"]})
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={previewSlideIndex >= previewedProject.slides.length - 1}
                        onClick={() =>
                          setPreviewSlideIndex((value) => Math.min(previewedProject.slides.length - 1, value + 1))
                        }
                      >
                        Trang sau
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="studio-modal-word-preview"
                    style={{ fontFamily: previewTemplate.font }}
                  >
                    <h3 style={{ color: `#${getStudioTheme(previewTemplate.themeId).ink}` }}>
                      {previewTemplate.title}
                    </h3>
                    <p className="studio-word-subtitle">{previewTemplate.description}</p>
                    {previewTemplate.sections.map((section) => (
                      <div key={section.title} className="studio-modal-word-section">
                        <h4 style={{ color: `#${getStudioTheme(previewTemplate.themeId).accent}` }}>
                          {section.title}
                        </h4>
                        {section.body.split("\n").map((line, row) => (
                          <p key={row}>{line}</p>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                <DialogFooter className="gap-2 sm:justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setAppliedQuickStyle({
                        label: previewTemplate.name,
                        kind: previewTemplate.kind,
                        themeId: previewTemplate.themeId,
                        style: previewTemplate.style,
                        font: previewTemplate.font,
                      });
                      setPreviewTemplate(null);
                      document.getElementById("studio-quick-create")?.scrollIntoView({ behavior: "smooth" });
                      toast.success(`Đã áp dụng phong cách “${previewTemplate.name}” cho khu Tạo nhanh.`);
                    }}
                  >
                    <Palette className="h-4 w-4" aria-hidden="true" />
                    Dùng phong cách này với nội dung của tôi
                  </Button>
                  <Button type="button" onClick={() => openTemplate(previewTemplate)}>
                    Mở mẫu này để chỉnh sửa
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>

        {confirmDialog}
        {fileInputs}
      </section>
    );
  }

  // =========================================================================
  // VIEW 2: FULL EDITOR
  // =========================================================================
  const safeActive = Math.min(active, project.slides.length - 1);
  const slide = project.slides[safeActive];
  const theme = getStudioTheme(project.themeId);
  const allSceneWarnings = validateProjectScenes(project);
  const warningMap = new Map(allSceneWarnings.map((entry) => [entry.index, entry.warnings]));
  const warnings = warningMap.get(safeActive) ?? [];

  return (
    <section className="document-studio studio-editor">
      <header className="studio-editor-header">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="iconSm"
            aria-label="Về thư viện mẫu và tạo nhanh"
            onClick={handleBackToGallery}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <div className="min-w-0">
            <h1 className="truncate">{project.name}</h1>
            <p className="flex items-center gap-1.5">
              <Save className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{busy && busyLabel ? busyLabel : saveStatus || "Sẵn sàng"}</span>
            </p>
          </div>
        </div>

        <div className="studio-export-actions">
          {hasTierSystem && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy || cloudBusy}
              onClick={() => void handleSaveCloud()}
            >
              <Cloud className="h-4 w-4" aria-hidden="true" />
              {cloudBusy ? "Đang lưu…" : activeCloudDocId ? "Cập nhật đám mây" : "Lưu đám mây"}
            </Button>
          )}
          {hasTierSystem && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => setCloudOpen(true)}
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              Đám mây ({cloudDocs.length})
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setFindOpen(true)}>
            <Replace className="h-4 w-4" aria-hidden="true" />
            Tìm & Thay thế
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setHistoryOpen(true)}>
            <History className="h-4 w-4" aria-hidden="true" />
            Phiên bản ({snapshots.length})
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            In / PDF
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void download("json")}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Lưu JSON
          </Button>
          <Button
            type="button"
            variant={project.kind === "document" ? "default" : "outline"}
            size="sm"
            disabled={busy}
            onClick={() => void download("docx")}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Tải Word (.docx)
          </Button>
          <Button
            type="button"
            variant={project.kind === "slides" ? "default" : "outline"}
            size="sm"
            disabled={busy}
            onClick={() => void download("pptx")}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {busy && busyLabel.includes("PowerPoint") ? "Đang xuất…" : "Tải PowerPoint (.pptx)"}
          </Button>
        </div>
      </header>

      {storageError && (
        <div className="studio-editor-banner warning" role="alert">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{storageError}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void download("json")}>
            Tải nháp JSON ngay
          </Button>
        </div>
      )}

      {exportError && (
        <div className="studio-editor-banner error" role="alert">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{exportError.message}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void download(exportError.format)}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Thử xuất lại
          </Button>
        </div>
      )}

      <div className="studio-workspace">
        {/* Left Sidebar: Slide/Section List */}
        <aside className="studio-pages">
          <div className="studio-pages-title">
            <strong>
              {project.kind === "slides" ? "Các slide" : "Các mục"} ({project.slides.length}/{maxSlidesAllowed})
            </strong>
            <button
              type="button"
              aria-label="Thêm trang mới"
              title="Thêm trang mới"
              disabled={project.slides.length >= maxSlidesAllowed || busy}
              onClick={newSlide}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Danh sách trang">
            {project.slides.map((page, index) => {
              const hasWarn = project.kind === "slides" && warningMap.has(index);
              return (
                <button
                  key={page.id}
                  type="button"
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(event) => {
                    event.preventDefault();
                    if (dragOverIndex !== index) setDragOverIndex(index);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (dragIndex !== null) moveSlideTo(dragIndex, index);
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`${page.hidden ? "is-hidden-slide" : ""} ${dragOverIndex === index && dragIndex !== index ? "is-drag-target" : ""}`}
                  aria-label={`Chọn trang ${index + 1}: ${page.title || "Chưa có tiêu đề"}${page.hidden ? " (đang ẩn)" : ""}`}
                  aria-current={safeActive === index ? "page" : undefined}
                  onClick={() => setActive(index)}
                >
                  <span className="studio-page-number">
                    {index + 1}
                    {hasWarn && <i className="studio-warn-dot" title="Slide có chữ bị tràn" />}
                  </span>
                  <div>
                    <SlidePreview project={project} slide={page} index={index} label={`Trang ${index + 1}`} />
                    <span className="studio-page-title">
                      {page.hidden ? "[Ẩn] " : ""}
                      {page.title || "Chưa có tiêu đề"}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Center Canvas */}
        <div className="studio-canvas-area">
          <div className="studio-canvas-toolbar">
            <span>
              {project.kind === "slides" ? "Slide" : "Mục"} {safeActive + 1} / {project.slides.length} ·{" "}
              {layoutNames[slide.layout]}
              {slide.hidden ? " · Đang ẩn khi trình chiếu & xuất" : ""}
            </span>
            <div>
              <button
                type="button"
                aria-label={slide.hidden ? "Hiện lại trang này" : "Ẩn trang khi trình chiếu và xuất"}
                title={slide.hidden ? "Hiện lại trang này" : "Ẩn trang khi trình chiếu và xuất"}
                onClick={() => {
                  updateSlide({ hidden: !slide.hidden });
                  toast.info(
                    !slide.hidden
                      ? "Đã ẩn trang này khỏi trình chiếu và tệp xuất."
                      : "Đã hiện lại trang này.",
                  );
                }}
              >
                {slide.hidden ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
              </button>
              <button
                type="button"
                aria-label="Đưa trang lên trước"
                title="Đưa trang lên trước"
                disabled={safeActive === 0}
                onClick={() => reorder(-1)}
              >
                <ChevronUp aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Đưa trang xuống sau"
                title="Đưa trang xuống sau"
                disabled={safeActive === project.slides.length - 1}
                onClick={() => reorder(1)}
              >
                <ChevronDown aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Nhân đôi trang"
                title="Nhân đôi trang"
                disabled={project.slides.length >= 30}
                onClick={duplicate}
              >
                <Copy aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Xóa trang hiện tại"
                title="Xóa trang hiện tại"
                disabled={project.slides.length === 1}
                onClick={removeSlide}
              >
                <Trash2 aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Mở trình chiếu toàn màn hình"
                title="Mở trình chiếu toàn màn hình"
                onClick={() => {
                  const visibleList = project.slides.filter((item) => !item.hidden);
                  if (visibleList.length === 0) {
                    toast.error("Tất cả các trang đang bị ẩn. Hãy hiện ít nhất một trang để trình chiếu.");
                    return;
                  }
                  const pos = visibleList.findIndex((item) => item.id === slide.id);
                  setPresentationIndex(pos >= 0 ? pos : 0);
                  setPresenting(true);
                }}
              >
                <Maximize2 aria-hidden="true" />
              </button>
            </div>
          </div>

          {project.kind === "slides" ? (
            <div className="studio-canvas">
              <SlidePreview project={project} slide={slide} index={safeActive} />
            </div>
          ) : (
            <div className="studio-word-preview" style={{ fontFamily: project.font }}>
              <header>
                <span>{project.name}</span>
              </header>
              <h1 style={{ color: `#${theme.ink}` }}>{project.slides[0].title || project.name}</h1>
              {project.slides[0].subtitle && <p className="studio-word-subtitle">{project.slides[0].subtitle}</p>}
              {project.author && <p className="studio-word-author">Tác giả / Đơn vị: {project.author}</p>}

              {project.slides.map((page, index) => {
                const lines = page.body
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean);
                const comparisonSides = page.layout === "comparison" ? parseComparisonSides(page.body) : null;
                const tableData = page.layout === "table" && lines.length > 0 ? parseTableData(page.body) : null;

                return (
                  <section
                    key={page.id}
                    className={`${safeActive === index ? "word-section-active" : ""} ${page.hidden ? "opacity-45" : ""}`}
                    onClick={() => setActive(index)}
                  >
                    {index > 0 && (
                      <h2 style={{ color: `#${theme.accent}` }}>
                        {page.hidden ? "[Đang ẩn] " : ""}
                        {page.title}
                      </h2>
                    )}
                    {index > 0 && page.subtitle && <p className="studio-word-subtitle">{page.subtitle}</p>}

                    {tableData ? (
                      <div className="studio-word-table-wrap">
                        <table className="studio-word-table">
                          <thead>
                            <tr>
                              {tableData.headers.map((head, hIdx) => (
                                <th key={hIdx} style={{ background: `#${theme.accent}` }}>
                                  {head}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tableData.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : comparisonSides ? (
                      <div className="studio-word-comparison">
                        {comparisonSides.map((side) => (
                          <div key={side.heading}>
                            <h3>{side.heading}</h3>
                            <ul>
                              {side.items.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : page.layout === "quote" && lines.length > 0 ? (
                      <blockquote style={{ borderLeftColor: `#${theme.accent}` }}>{lines.join(" ")}</blockquote>
                    ) : (page.layout === "bullets" || page.layout === "toc") && lines.length > 0 ? (
                      <ul>
                        {lines.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>
                    ) : (page.layout === "process" || page.layout === "timeline") && lines.length > 0 ? (
                      <ol>
                        {lines.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ol>
                    ) : (
                      lines.map((line, row) => <p key={row}>{line}</p>)
                    )}

                    {page.image && <img src={page.image} alt={page.title || "Ảnh minh họa"} />}
                  </section>
                );
              })}
              <footer>
                Xem trước mô phỏng khổ A4 · Microsoft Word/LibreOffice sẽ tự phân trang theo phông chữ trên máy khi mở tệp .docx.
              </footer>
            </div>
          )}

          {project.kind === "slides" && warnings.length > 0 && (
            <div className="studio-overflow" role="alert">
              <div className="studio-overflow-copy">
                {warnings.map((warning, index) => (
                  <p key={index}>{warning}</p>
                ))}
                <p>Rút gọn bớt nội dung hoặc tự tách sang trang mới để đảm bảo chữ không bị tràn khi xuất PowerPoint.</p>
              </div>
              {project.slides.length < 30 && slide.body.trim().length > 0 && (
                <Button type="button" variant="outline" size="sm" onClick={handleAutoSplitActiveSlide}>
                  <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                  Tự tách sang trang mới
                </Button>
              )}
            </div>
          )}

          <div className="studio-below-canvas">
            <span>
              {project.kind === "slides"
                ? "Khổ 16:9 · Chữ, hình khối và ghi chú chỉnh sửa được trong PowerPoint · Bản xem trước gần đúng với Office"
                : "Khổ A4 · Đề mục, danh sách và ảnh chỉnh sửa được trong Word · Ghi chú thuyết trình không đưa vào nội dung Word"}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const visibleList = project.slides.filter((item) => !item.hidden);
                if (visibleList.length === 0) {
                  toast.error("Tất cả các trang đang bị ẩn. Hãy hiện ít nhất một trang để trình chiếu.");
                  return;
                }
                const pos = visibleList.findIndex((item) => item.id === slide.id);
                setPresentationIndex(pos >= 0 ? pos : 0);
                setPresenting(true);
              }}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Trình chiếu
            </Button>
          </div>
        </div>

        {/* Right Inspector */}
        <aside className="studio-inspector">
          <div className="studio-inspector-tabs">
            <button type="button" aria-pressed={tab === "content"} onClick={() => setTab("content")}>
              <FileText aria-hidden="true" />
              Nội dung
            </button>
            <button type="button" aria-pressed={tab === "design"} onClick={() => setTab("design")}>
              <Settings2 aria-hidden="true" />
              Thiết kế
            </button>
          </div>

          {tab === "content" ? (
            <div className="studio-inspector-fields">
              <div>
                <Label htmlFor="studio-title">Tiêu đề trang</Label>
                <Textarea
                  id="studio-title"
                  value={slide.title}
                  onChange={(event) => updateSlide({ title: event.target.value })}
                  maxLength={110}
                  rows={2}
                />
                <small>{slide.title.length}/110 ký tự</small>
              </div>

              <div>
                <Label htmlFor="studio-subtitle">Mô tả ngắn</Label>
                <Textarea
                  id="studio-subtitle"
                  value={slide.subtitle}
                  onChange={(event) => updateSlide({ subtitle: event.target.value })}
                  maxLength={180}
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="studio-body">Nội dung chính</Label>
                <Textarea
                  id="studio-body"
                  value={slide.body}
                  onChange={(event) => updateSlide({ body: event.target.value })}
                  maxLength={1400}
                  rows={7}
                />
                <small>
                  {slide.layout === "comparison"
                    ? "Ngăn hai bên so sánh bằng một dòng trống hoặc dòng ---. Dòng đầu mỗi bên dùng làm tiêu đề cột."
                    : slide.layout === "table"
                      ? "Dòng đầu là tiêu đề cột, các dòng sau là dữ liệu; ngăn cột bằng dấu | (ví dụ: Cột 1 | Cột 2 | Cột 3)."
                      : "Mỗi ý một dòng. Nếu nội dung dài, dùng nút “Tự tách sang trang mới” để giữ cỡ chữ dễ đọc."}
                </small>
              </div>

              <div className="studio-image-box">
                <Label>Hình ảnh trang hiện tại</Label>
                <div className="studio-image-actions">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => imageInput.current?.click()}
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    {slide.image ? "Thay ảnh từ máy" : "Tải ảnh từ máy"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => setShowStockPicker((prev) => !prev)}
                  >
                    Ảnh mẫu có sẵn
                  </Button>
                  {slide.image && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => updateSlide({ image: "" })}>
                      Bỏ ảnh
                    </Button>
                  )}
                </div>
                <small>PNG, JPEG, WebP · Tối đa 3 MB/ảnh, tổng ảnh tải lên tối đa 12 MB.</small>

                {showStockPicker && (
                  <div className="studio-stock-grid">
                    {studioStockPhotos.map((photo) => (
                      <button
                        key={photo.id}
                        type="button"
                        className={slide.image === photo.path ? "active" : ""}
                        onClick={() => applyLocalStockPhoto(photo.path)}
                      >
                        <img src={photo.path} alt={photo.label} />
                        <span>{photo.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="studio-notes">Ghi chú thuyết trình (Speaker Notes)</Label>
                <Textarea
                  id="studio-notes"
                  value={slide.notes}
                  onChange={(event) => updateSlide({ notes: event.target.value })}
                  maxLength={2500}
                  rows={3}
                />
                <small>Xuất vào phần Ghi chú của PowerPoint (.pptx), không tự chèn vào nội dung Word (.docx).</small>
              </div>
            </div>
          ) : (
            <div className="studio-inspector-fields">
              <div>
                <Label htmlFor="studio-name">Tên tài liệu</Label>
                <Input
                  id="studio-name"
                  value={project.name}
                  onChange={(event) => patch({ name: event.target.value })}
                  maxLength={110}
                />
              </div>

              <div>
                <Label htmlFor="studio-author">Tác giả / Đơn vị</Label>
                <Input
                  id="studio-author"
                  value={project.author}
                  onChange={(event) => patch({ author: event.target.value })}
                  maxLength={80}
                />
              </div>

              <div>
                <Label htmlFor="studio-kind">Chế độ xem & định dạng chính</Label>
                <select
                  id="studio-kind"
                  value={project.kind}
                  onChange={(event) => patch({ kind: event.target.value as StudioProject["kind"] })}
                >
                  <option value="slides">Bài thuyết trình PowerPoint (16:9)</option>
                  <option value="document">Tài liệu Word (Khổ A4)</option>
                </select>
                <small>Đổi chế độ xem giữ nguyên toàn bộ nội dung của bạn.</small>
              </div>

              <div>
                <Label htmlFor="studio-layout">Bố cục trang hiện tại</Label>
                <select
                  id="studio-layout"
                  value={slide.layout}
                  onChange={(event) => updateSlide({ layout: event.target.value as StudioLayout })}
                >
                  {layouts.map((layout) => (
                    <option key={layout} value={layout}>
                      {layoutNames[layout]}
                    </option>
                  ))}
                </select>
                <small>{layoutDescriptions[slide.layout]}</small>
              </div>

              <div>
                <Label htmlFor="studio-apply-template">Đổi phong cách theo mẫu (giữ nguyên nội dung)</Label>
                <select
                  id="studio-apply-template"
                  defaultValue=""
                  onChange={(event) => {
                    const chosen = getTemplateById(event.target.value);
                    if (!chosen) return;
                    setProject((prev) => (prev ? applyTemplateDesignKeepingContent(prev, chosen) : prev));
                    toast.success(`Đã áp dụng phong cách “${chosen.name}” mà vẫn giữ nguyên nội dung.`);
                    event.target.value = "";
                  }}
                >
                  <option value="">— Chọn mẫu để đổi giao diện toàn bộ —</option>
                  {studioTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} ({template.styleTag})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="studio-style">Phong cách toàn bộ tài liệu</Label>
                <select
                  id="studio-style"
                  value={project.style}
                  onChange={(event) => patch({ style: event.target.value as StudioStyle })}
                >
                  {studioStyles.map((item) => (
                    <option key={item} value={item}>
                      {studioStyleMeta[item].name}
                    </option>
                  ))}
                </select>
                <small>{studioStyleMeta[project.style].description}</small>
              </div>

              <div>
                <Label>Bảng màu toàn tài liệu ({theme.name})</Label>
                <div className="studio-theme-options">
                  {studioThemes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      title={item.name}
                      aria-label={item.name}
                      aria-pressed={project.themeId === item.id}
                      onClick={() => patch({ themeId: item.id })}
                      style={{ background: `#${item.soft}`, borderColor: `#${item.accent}` }}
                    >
                      <i style={{ background: `#${item.accent}` }} />
                      {project.themeId === item.id && <Check className="h-3 w-3" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="studio-font">Phông chữ toàn tài liệu</Label>
                <select
                  id="studio-font"
                  value={project.font}
                  onChange={(event) => patch({ font: event.target.value as StudioFont })}
                >
                  {studioFonts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <small>{studioFontMeta[project.font]} Thiết bị mở tệp cần có phông tương ứng.</small>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Presentation Mode (visible slides only) */}
      {presenting && (() => {
        const visibleSlides = project.slides.filter((item) => !item.hidden);
        const deck = visibleSlides.length > 0 ? visibleSlides : project.slides;
        const idx = Math.min(presentationIndex, deck.length - 1);
        return (
          <div
            className="studio-presentation"
            role="dialog"
            aria-modal="true"
            aria-label="Chế độ trình chiếu"
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              if (touchStartX.current === null) return;
              const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
              touchStartX.current = null;
              if (delta < -40) {
                setPresentationIndex((value) => Math.min(deck.length - 1, value + 1));
              } else if (delta > 40) {
                setPresentationIndex((value) => Math.max(0, value - 1));
              }
            }}
          >
            <button
              type="button"
              className="studio-close-presentation"
              aria-label="Đóng trình chiếu"
              onClick={() => setPresenting(false)}
            >
              <X aria-hidden="true" />
            </button>

            <div
              className="studio-presentation-slide"
              onClick={() => setPresentationIndex((value) => Math.min(deck.length - 1, value + 1))}
            >
              <SlidePreview
                project={project}
                slide={deck[idx] ?? deck[0]}
                index={idx}
                label={`Trình chiếu trang ${idx + 1}`}
              />
            </div>

            <div className="studio-presentation-controls">
              <button
                type="button"
                aria-label="Slide trước"
                disabled={idx === 0}
                onClick={() => setPresentationIndex((value) => Math.max(0, value - 1))}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <span>
                {idx + 1} / {deck.length}
              </span>
              <button
                type="button"
                aria-label="Slide sau"
                disabled={idx >= deck.length - 1}
                onClick={() => setPresentationIndex((value) => Math.min(deck.length - 1, value + 1))}
              >
                <ChevronRight aria-hidden="true" />
              </button>
              <small>← → hoặc Space chuyển trang · Esc thoát</small>
            </div>
          </div>
        );
      })()}

      {/* Find & Replace Dialog */}
      <Dialog open={findOpen} onOpenChange={setFindOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tìm kiếm & Thay thế toàn tài liệu</DialogTitle>
            <DialogDescription>
              Áp dụng trên tiêu đề, mô tả, nội dung chính và ghi chú thuyết trình của mọi trang.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="studio-find-input">Tìm cụm từ</Label>
              <Input
                id="studio-find-input"
                value={findText}
                onChange={(event) => setFindText(event.target.value)}
                placeholder="Nhập từ cần tìm…"
              />
              {findText ? (
                <p className="text-xs text-muted-foreground">
                  Tìm thấy <strong>{countFindMatches(findText)}</strong> vị trí phù hợp.
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="studio-replace-input">Thay thế bằng</Label>
              <Input
                id="studio-replace-input"
                value={replaceText}
                onChange={(event) => setReplaceText(event.target.value)}
                placeholder="Nhập nội dung thay thế…"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setFindOpen(false)}>
              Đóng
            </Button>
            <Button type="button" disabled={!findText || countFindMatches(findText) === 0} onClick={handleReplaceAll}>
              Thay thế tất cả
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Local Version History Dialog */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lịch sử phiên bản trên thiết bị</DialogTitle>
            <DialogDescription>
              Lưu tối đa 8 mốc gần nhất trong trình duyệt để bạn có thể quay lại khi cần.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => {
                saveVersionSnapshot(project, `Mốc thủ công · ${project.name}`);
                toast.success("Đã lưu mốc phiên bản hiện tại.");
              }}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Lưu mốc phiên bản hiện tại
            </Button>

            {snapshots.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">Chưa có mốc phiên bản nào được lưu.</p>
            ) : (
              <ul className="max-h-72 space-y-2 overflow-y-auto">
                {snapshots.map((snap) => (
                  <li
                    key={snap.id}
                    className="flex items-center justify-between gap-2 rounded-lg border p-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{snap.label}</p>
                      <p className="text-muted-foreground">
                        {snap.savedAt} · {snap.project.slides.length} trang
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setHistoryOpen(false);
                        setConfirmState({
                          title: "Khôi phục phiên bản này?",
                          description: `Nội dung hiện tại sẽ được thay bằng mốc “${snap.label}” (${snap.savedAt}).`,
                          confirmLabel: "Khôi phục",
                          onConfirm: () => {
                            setConfirmState(null);
                            setProject(snap.project);
                            setActive(0);
                            toast.success("Đã khôi phục phiên bản đã chọn.");
                          },
                        });
                      }}
                    >
                      Khôi phục
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setHistoryOpen(false)}>
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {proGateDialog}
      {cloudDialog}
      {confirmDialog}
      {fileInputs}
    </section>
  );
}
