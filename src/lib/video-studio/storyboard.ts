import { z } from "zod";
import {
  AspectRatioSchema,
  TransitionTypeSchema,
  US_PER_SECOND,
  createDefaultTransform,
  createEmptyProject,
  type MediaAsset,
  type VideoProject,
} from "./schema";

export const StoryboardSceneSchema = z.object({
  index: z.number().int().min(1),
  role: z.string().min(1).max(60),
  durationSec: z.number().min(1).max(60),
  headline: z.string().min(1).max(120),
  caption: z.string().max(240),
  visualCue: z.string().min(1).max(200),
  transition: TransitionTypeSchema,
  bgColor: z.string().default("#0f172a"),
});
export type StoryboardScene = z.infer<typeof StoryboardSceneSchema>;

export const StoryboardPlanSchema = z.object({
  version: z.literal(1),
  engine: z.literal("local-rules"),
  engineLabelVi: z.string(),
  engineLabelEn: z.string(),
  sourcePrompt: z.string().min(1).max(400),
  title: z.string().min(1).max(100),
  aspectRatio: AspectRatioSchema,
  totalDurationSec: z.number().min(3).max(180),
  scenes: z.array(StoryboardSceneSchema).min(2).max(12),
});
export type StoryboardPlan = z.infer<typeof StoryboardPlanSchema>;

const SCENE_PALETTE = [
  "#0f172a",
  "#134e4a",
  "#1e3a5f",
  "#172554",
  "#312e81",
  "#064e3b",
];

/**
 * Pure local rule-based prompt parser (never executes commands, never sends prompts externally).
 * Example: "Giới thiệu khóa CSS 15 giây, 4 cảnh"
 */
export function parsePromptToStoryboard(rawPrompt: string): StoryboardPlan {
  const cleaned = rawPrompt
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[<>$`]/g, "")
    .trim()
    .slice(0, 380);
  const prompt = cleaned || "Giới thiệu khóa CSS 15 giây, 4 cảnh";

  // Extract requested duration in seconds (default 15s, clamped 6..120s)
  const durMatch = /(\d{1,3})\s*(?:giây|giay|sec|seconds|s\b)/i.exec(prompt);
  const totalDurationSec = durMatch
    ? Math.max(6, Math.min(120, Number(durMatch[1])))
    : 15;

  // Extract requested scene count (default 4, clamped 2..8)
  const sceneMatch = /(\d{1,2})\s*(?:cảnh|canh|scenes?|phân cảnh|phan canh|khung)/i.exec(prompt);
  const sceneCount = sceneMatch
    ? Math.max(2, Math.min(8, Number(sceneMatch[1])))
    : totalDurationSec <= 12
      ? 3
      : totalDurationSec <= 20
        ? 4
        : 5;

  // Extract aspect ratio hint
  const aspectRatio = /\b16:9\b|ngang|landscape/i.test(prompt)
    ? "16:9"
    : /\b1:1\b|vuông|vuong|square/i.test(prompt)
      ? "1:1"
      : "9:16";

  // Extract subject phrase by removing duration/scene/ratio metadata tokens
  const topic =
    prompt
      .replace(/,?\s*\d{1,3}\s*(?:giây|giay|sec|seconds|s\b)/gi, "")
      .replace(/,?\s*\d{1,2}\s*(?:cảnh|canh|scenes?|phân cảnh|phan canh|khung)/gi, "")
      .replace(/\b(9:16|16:9|1:1)\b/g, "")
      .replace(/^[,\s-]+|[,\s-]+$/g, "")
      .trim() || "Chủ đề thực hành";

  // Allocate integer durations matching exact totalDurationSec
  const weights: number[] = [];
  for (let i = 0; i < sceneCount; i++) {
    if (i === 0) weights.push(1.1);
    else if (i === sceneCount - 1) weights.push(0.9);
    else weights.push(1.4);
  }
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const durations = weights.map((w) =>
    Math.max(1, Math.round((w / weightSum) * totalDurationSec)),
  );
  // Adjust middle/first scenes so sum === totalDurationSec
  let diff = totalDurationSec - durations.reduce((a, b) => a + b, 0);
  let cursor = sceneCount > 2 ? 1 : 0;
  while (diff !== 0) {
    if (diff > 0) {
      durations[cursor] += 1;
      diff -= 1;
    } else if (durations[cursor] > 1) {
      durations[cursor] -= 1;
      diff += 1;
    }
    cursor = (cursor + 1) % sceneCount;
  }

  const scenes: StoryboardScene[] = durations.map((dur, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === sceneCount - 1;
    const role = isFirst
      ? "Mở đầu · Câu hook"
      : isLast
        ? "Kết luận · CTA"
        : `Nội dung chính ${idx}`;
    const headline = isFirst
      ? topic.slice(0, 80)
      : isLast
        ? `Bắt đầu thực hành ${topic.slice(0, 48)} →`
        : `Điểm nổi bật ${idx}: ${topic.slice(0, 52)}`;
    const caption = isFirst
      ? `Cùng khám phá ${topic} chỉ trong ${totalDurationSec} giây.`
      : isLast
        ? `Thử áp dụng ngay hôm nay và kiểm chứng kết quả.`
        : `Bước ${idx}: Minh họa thao tác thực tế bằng tệp ảnh hoặc quay màn hình.`;
    const visualCue = isFirst
      ? "Ảnh bìa rõ nét hoặc cảnh mở toàn khung"
      : isLast
        ? "Khung tổng kết sản phẩm + nút hành động"
        : `Cảnh minh họa thực tế #${idx} (kéo thả ảnh/video của bạn vào đây)`;

    return {
      index: idx + 1,
      role,
      durationSec: dur,
      headline,
      caption,
      visualCue,
      transition: isFirst ? "zoom" : isLast ? "fade" : "wipe-left",
      bgColor: SCENE_PALETTE[idx % SCENE_PALETTE.length],
    };
  });

  return StoryboardPlanSchema.parse({
    version: 1,
    engine: "local-rules",
    engineLabelVi: "Chế độ quy tắc cục bộ (không gọi AI bên ngoài)",
    engineLabelEn: "Local Rule Engine (no external AI calls)",
    sourcePrompt: prompt,
    title: topic.slice(0, 90),
    aspectRatio,
    totalDurationSec,
    scenes,
  });
}

export function storyboardToProject(
  plan: StoryboardPlan,
  attachedAssets: Record<number, MediaAsset | undefined> = {},
): VideoProject {
  const validated = StoryboardPlanSchema.parse(plan);
  const project = createEmptyProject({
    name: validated.title,
    aspectRatio: validated.aspectRatio,
    fps: 30,
    templateId: "storyboard-local",
  });

  const assetList: MediaAsset[] = [];
  let cursorUs = 0;

  for (const scene of validated.scenes) {
    const asset = attachedAssets[scene.index];
    if (asset && !assetList.some((a) => a.id === asset.id)) {
      assetList.push(asset);
    }
    const durUs = Math.round(scene.durationSec * US_PER_SECOND);
    project.tracks[0].clips.push({
      id: `sb_clip_${scene.index}`,
      trackId: project.tracks[0].id,
      assetId: asset?.id ?? null,
      kind: asset ? asset.kind : "color",
      label: asset ? `${scene.role} · ${asset.name}` : `Cảnh ${scene.index} · ${scene.role}`,
      startUs: cursorUs,
      inUs: 0,
      durationUs: durUs,
      transform: createDefaultTransform({ fit: "cover" }),
      gain: 1,
      opacity: 1,
      speed: 1,
      fadeInUs: scene.index === 1 ? 150_000 : 0,
      fadeOutUs: scene.index === validated.scenes.length ? 200_000 : 0,
      muted: false,
      transitionIn: {
        type: scene.transition,
        durationUs: scene.transition === "none" ? 0 : 280_000,
      },
      color: scene.bgColor,
      slotId: `scene-${scene.index}`,
      shortMediaPolicy: "hold-last-frame",
    });

    project.tracks[1].clips.push({
      id: `sb_txt_${scene.index}`,
      trackId: project.tracks[1].id,
      assetId: null,
      kind: "text",
      label: scene.headline.slice(0, 32),
      startUs: cursorUs,
      inUs: 0,
      durationUs: durUs,
      transform: createDefaultTransform(),
      gain: 1,
      opacity: 1,
      speed: 1,
      fadeInUs: 120_000,
      fadeOutUs: 120_000,
      muted: false,
      transitionIn: { type: "fade", durationUs: 150_000 },
      text: {
        content: scene.headline,
        fontSize: 44,
        fontFamily: "Inter, 'Segoe UI', 'Noto Sans', Arial, sans-serif",
        color: "#ffffff",
        backgroundColor: "rgba(8, 15, 32, 0.8)",
        strokeColor: "#020617",
        strokeWidth: 3,
        align: "center",
        x: 0.5,
        y: 0.18,
        maxWidthPct: 0.84,
        bold: true,
        badge: `CẢNH ${scene.index}`,
      },
      slotId: `scene-${scene.index}`,
      shortMediaPolicy: "hold-last-frame",
    });

    if (scene.caption.trim()) {
      project.captions.push({
        id: `sb_cap_${scene.index}`,
        startUs: cursorUs + 80_000,
        endUs: Math.max(cursorUs + 200_000, cursorUs + durUs - 80_000),
        text: scene.caption.trim(),
      });
    }
    cursorUs += durUs;
  }

  project.assets = assetList;
  return project;
}
