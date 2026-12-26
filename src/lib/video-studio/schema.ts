import { z } from "zod";

export const PROJECT_SCHEMA_VERSION = 1 as const;
export const US_PER_SECOND = 1_000_000;
export const MIN_CLIP_DURATION_US = 100_000; // 0.1s minimum clip length

export const AspectRatioSchema = z.enum(["9:16", "1:1", "16:9"]);
export type AspectRatio = z.infer<typeof AspectRatioSchema>;

export const ResolutionPresetSchema = z.enum(["720p", "1080p"]);
export type ResolutionPreset = z.infer<typeof ResolutionPresetSchema>;

export const FitModeSchema = z.enum(["cover", "contain", "fill"]);
export type FitMode = z.infer<typeof FitModeSchema>;

export const TransitionTypeSchema = z.enum([
  "none",
  "fade",
  "wipe-left",
  "zoom",
  "split-reveal",
]);
export type TransitionType = z.infer<typeof TransitionTypeSchema>;

export const ShortMediaPolicySchema = z.enum(["hold-last-frame", "trim-slot"]);
export type ShortMediaPolicy = z.infer<typeof ShortMediaPolicySchema>;

export const CropRectSchema = z.object({
  top: z.number().min(0).max(0.45).default(0),
  right: z.number().min(0).max(0.45).default(0),
  bottom: z.number().min(0).max(0.45).default(0),
  left: z.number().min(0).max(0.45).default(0),
});
export type CropRect = z.infer<typeof CropRectSchema>;

export const TransformSchema = z.object({
  fit: FitModeSchema.default("cover"),
  scale: z.number().min(0.2).max(4).default(1),
  x: z.number().min(-1).max(1).default(0), // normalized canvas width offset
  y: z.number().min(-1).max(1).default(0), // normalized canvas height offset
  rotationDeg: z.number().min(-360).max(360).default(0),
  crop: CropRectSchema.default({ top: 0, right: 0, bottom: 0, left: 0 }),
});
export type ClipTransform = z.infer<typeof TransformSchema>;

export const TextOverlayStyleSchema = z.object({
  content: z.string().max(400),
  fontSize: z.number().min(16).max(140).default(52),
  fontFamily: z.string().default("Inter, 'Segoe UI', 'Noto Sans', Arial, sans-serif"),
  color: z.string().default("#ffffff"),
  backgroundColor: z.string().default("rgba(8, 15, 32, 0.72)"),
  strokeColor: z.string().default("#020617"),
  strokeWidth: z.number().min(0).max(12).default(3),
  align: z.enum(["left", "center", "right"]).default("center"),
  x: z.number().min(0.05).max(0.95).default(0.5),
  y: z.number().min(0.08).max(0.92).default(0.18),
  maxWidthPct: z.number().min(0.3).max(0.92).default(0.84),
  bold: z.boolean().default(true),
  badge: z.string().max(32).optional(),
});
export type TextOverlayStyle = z.infer<typeof TextOverlayStyleSchema>;

export const TransitionConfigSchema = z.object({
  type: TransitionTypeSchema.default("none"),
  durationUs: z.number().int().min(0).max(3_000_000).default(0),
});
export type TransitionConfig = z.infer<typeof TransitionConfigSchema>;

export const ClipKindSchema = z.enum(["video", "image", "audio", "text", "color"]);
export type ClipKind = z.infer<typeof ClipKindSchema>;

export const TimelineClipSchema = z.object({
  id: z.string().min(1),
  trackId: z.string().min(1),
  assetId: z.string().nullable(),
  compareAssetId: z.string().nullable().optional(),
  kind: ClipKindSchema,
  label: z.string().min(1).max(120),
  startUs: z.number().int().min(0),
  inUs: z.number().int().min(0),
  durationUs: z.number().int().min(MIN_CLIP_DURATION_US),
  transform: TransformSchema,
  gain: z.number().min(0).max(2).default(1),
  opacity: z.number().min(0).max(1).default(1),
  speed: z.number().min(0.25).max(4).default(1),
  fadeInUs: z.number().int().min(0).max(5_000_000).default(0),
  fadeOutUs: z.number().int().min(0).max(5_000_000).default(0),
  muted: z.boolean().default(false),
  transitionIn: TransitionConfigSchema.default({ type: "none", durationUs: 0 }),
  text: TextOverlayStyleSchema.optional(),
  color: z.string().optional(),
  slotId: z.string().optional(),
  shortMediaPolicy: ShortMediaPolicySchema.default("hold-last-frame"),
});
export type TimelineClip = z.infer<typeof TimelineClipSchema>;

export const TrackTypeSchema = z.enum(["video", "overlay", "audio"]);
export type TrackType = z.infer<typeof TrackTypeSchema>;

export const TimelineTrackSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  type: TrackTypeSchema,
  muted: z.boolean().default(false),
  hidden: z.boolean().default(false),
  locked: z.boolean().default(false),
  clips: z.array(TimelineClipSchema),
});
export type TimelineTrack = z.infer<typeof TimelineTrackSchema>;

export const MediaAssetSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200),
  kind: z.enum(["video", "image", "audio"]),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().min(0),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  rotation: z.number().int().optional(),
  durationUs: z.number().int().min(0).optional(),
  hasAudio: z.boolean().default(false),
  sampleRate: z.number().int().positive().optional(),
  channels: z.number().int().positive().optional(),
  codec: z.string().optional(),
  thumbnails: z.array(z.string()).default([]),
  waveform: z.array(z.number().min(0).max(1)).default([]),
  missing: z.boolean().default(false),
  isSample: z.boolean().default(false),
  sampleSceneId: z.string().optional(),
});
export type MediaAsset = z.infer<typeof MediaAssetSchema>;

export const CaptionCueSchema = z
  .object({
    id: z.string().min(1),
    startUs: z.number().int().min(0),
    endUs: z.number().int().min(1),
    text: z.string().max(400),
  })
  .refine((cue) => cue.endUs > cue.startUs, {
    message: "Caption endUs must be strictly greater than startUs",
  });
export type CaptionCue = z.infer<typeof CaptionCueSchema>;

export const CaptionStyleSchema = z.object({
  fontSize: z.number().min(20).max(72).default(40),
  color: z.string().default("#ffffff"),
  backgroundColor: z.string().default("rgba(2, 6, 23, 0.78)"),
  strokeColor: z.string().default("#020617"),
  strokeWidth: z.number().min(0).max(8).default(2),
  positionY: z.number().min(0.6).max(0.92).default(0.82),
  align: z.enum(["left", "center", "right"]).default("center"),
});
export type CaptionStyle = z.infer<typeof CaptionStyleSchema>;

export const CanvasConfigSchema = z.object({
  width: z.number().int().min(128).max(3840),
  height: z.number().int().min(128).max(3840),
  aspectRatio: AspectRatioSchema,
  background: z.string().default("#050b18"),
});
export type CanvasConfig = z.infer<typeof CanvasConfigSchema>;

export const VideoProjectSchema = z.object({
  version: z.literal(PROJECT_SCHEMA_VERSION),
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  templateId: z.string().nullable().default(null),
  createdAt: z.string(),
  updatedAt: z.string(),
  canvas: CanvasConfigSchema,
  fps: z.union([z.literal(24), z.literal(30), z.literal(60)]).default(30),
  tracks: z.array(TimelineTrackSchema).min(1),
  assets: z.array(MediaAssetSchema),
  captions: z.array(CaptionCueSchema),
  captionStyle: CaptionStyleSchema.default({
    fontSize: 40,
    color: "#ffffff",
    backgroundColor: "rgba(2, 6, 23, 0.78)",
    strokeColor: "#020617",
    strokeWidth: 2,
    positionY: 0.82,
    align: "center",
  }),
  burnCaptions: z.boolean().default(true),
  snapEnabled: z.boolean().default(true),
});
export type VideoProject = z.infer<typeof VideoProjectSchema>;

export function dimensionsForAspect(
  aspectRatio: AspectRatio,
  preset: ResolutionPreset = "720p",
): { width: number; height: number } {
  const shortSide = preset === "1080p" ? 1080 : 720;
  const longSide = preset === "1080p" ? 1920 : 1280;
  if (aspectRatio === "9:16") return { width: shortSide, height: longSide };
  if (aspectRatio === "16:9") return { width: longSide, height: shortSide };
  return { width: shortSide, height: shortSide };
}

export function createDefaultTransform(
  overrides?: Partial<ClipTransform>,
): ClipTransform {
  return {
    fit: overrides?.fit ?? "cover",
    scale: overrides?.scale ?? 1,
    x: overrides?.x ?? 0,
    y: overrides?.y ?? 0,
    rotationDeg: overrides?.rotationDeg ?? 0,
    crop: overrides?.crop ?? { top: 0, right: 0, bottom: 0, left: 0 },
  };
}

export function createEmptyProject(options?: {
  id?: string;
  name?: string;
  aspectRatio?: AspectRatio;
  fps?: 24 | 30 | 60;
  templateId?: string | null;
}): VideoProject {
  const aspectRatio = options?.aspectRatio ?? "9:16";
  const dims = dimensionsForAspect(aspectRatio, "720p");
  const now = new Date().toISOString();
  const id =
    options?.id ??
    `vp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  return {
    version: PROJECT_SCHEMA_VERSION,
    id,
    name: options?.name ?? "Dự án video mới",
    templateId: options?.templateId ?? null,
    createdAt: now,
    updatedAt: now,
    canvas: {
      width: dims.width,
      height: dims.height,
      aspectRatio,
      background: "#050b18",
    },
    fps: options?.fps ?? 30,
    tracks: [
      {
        id: "track-video-main",
        name: "Hình chính",
        type: "video",
        muted: false,
        hidden: false,
        locked: false,
        clips: [],
      },
      {
        id: "track-text-overlay",
        name: "Chữ & Tiêu đề",
        type: "overlay",
        muted: false,
        hidden: false,
        locked: false,
        clips: [],
      },
      {
        id: "track-audio-main",
        name: "Âm thanh",
        type: "audio",
        muted: false,
        hidden: false,
        locked: false,
        clips: [],
      },
    ],
    assets: [],
    captions: [],
    captionStyle: {
      fontSize: 40,
      color: "#ffffff",
      backgroundColor: "rgba(2, 6, 23, 0.78)",
      strokeColor: "#020617",
      strokeWidth: 2,
      positionY: 0.82,
      align: "center",
    },
    burnCaptions: true,
    snapEnabled: true,
  };
}

/**
 * Migrates legacy (v0 / pre-microsecond / partial) draft payloads to schema version 1
 * and validates strictly with Zod.
 */
export function migrateAndParseProject(raw: unknown): VideoProject {
  if (!raw || typeof raw !== "object") {
    throw new Error("Dữ liệu dự án không hợp lệ.");
  }
  const obj = raw as Record<string, unknown>;

  // Already v1 -> parse directly (with safe defaults)
  if (obj.version === PROJECT_SCHEMA_VERSION) {
    return VideoProjectSchema.parse(obj);
  }

  // Legacy v0 draft (e.g. seconds instead of microseconds, missing captionStyle/tracks)
  const base = createEmptyProject({
    id: typeof obj.id === "string" && obj.id ? obj.id : undefined,
    name: typeof obj.name === "string" && obj.name ? obj.name : "Bản nháp đã khôi phục",
    aspectRatio:
      obj.aspectRatio === "1:1" || obj.aspectRatio === "16:9" || obj.aspectRatio === "9:16"
        ? obj.aspectRatio
        : "9:16",
  });

  if (Array.isArray(obj.clips)) {
    const convertedClips: TimelineClip[] = [];
    for (const item of obj.clips) {
      if (!item || typeof item !== "object") continue;
      const c = item as Record<string, unknown>;
      const startUs =
        typeof c.startUs === "number"
          ? Math.max(0, Math.round(c.startUs))
          : Math.max(0, Math.round((Number(c.startSec) || 0) * US_PER_SECOND));
      const inUs =
        typeof c.inUs === "number"
          ? Math.max(0, Math.round(c.inUs))
          : Math.max(0, Math.round((Number(c.inSec) || 0) * US_PER_SECOND));
      const durationUs =
        typeof c.durationUs === "number"
          ? Math.max(MIN_CLIP_DURATION_US, Math.round(c.durationUs))
          : Math.max(
              MIN_CLIP_DURATION_US,
              Math.round((Number(c.durationSec) || 2) * US_PER_SECOND),
            );
      convertedClips.push({
        id: typeof c.id === "string" ? c.id : `clip_${convertedClips.length + 1}`,
        trackId: "track-video-main",
        assetId: typeof c.assetId === "string" ? c.assetId : null,
        kind:
          c.kind === "video" ||
          c.kind === "image" ||
          c.kind === "audio" ||
          c.kind === "text" ||
          c.kind === "color"
            ? c.kind
            : "color",
        label: typeof c.label === "string" ? c.label : `Cảnh ${convertedClips.length + 1}`,
        startUs,
        inUs,
        durationUs,
        transform: createDefaultTransform(),
        gain: typeof c.gain === "number" ? Math.min(2, Math.max(0, c.gain)) : 1,
        opacity: typeof c.opacity === "number" ? Math.min(1, Math.max(0, c.opacity)) : 1,
        speed: typeof c.speed === "number" ? Math.min(4, Math.max(0.25, c.speed)) : 1,
        fadeInUs: 0,
        fadeOutUs: 0,
        muted: false,
        transitionIn: { type: "none", durationUs: 0 },
        color: typeof c.color === "string" ? c.color : "#0f172a",
        shortMediaPolicy: "hold-last-frame",
      });
    }
    base.tracks[0].clips = convertedClips;
  }

  return VideoProjectSchema.parse({
    ...base,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : base.updatedAt,
    createdAt: typeof obj.createdAt === "string" ? obj.createdAt : base.createdAt,
  });
}

export function formatTimecode(us: number, fps = 30): string {
  const safeUs = Math.max(0, Math.floor(us));
  const totalSec = Math.floor(safeUs / US_PER_SECOND);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const remUs = safeUs - totalSec * US_PER_SECOND;
  const frames = Math.floor((remUs * fps) / US_PER_SECOND);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

export function formatSecondsShort(us: number): string {
  const sec = Math.max(0, us) / US_PER_SECOND;
  return `${sec.toFixed(1)}s`;
}
