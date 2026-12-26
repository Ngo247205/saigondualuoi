import { sanitizeCaptionText, wrapTextLines } from "./captions";
import type { CaptionStyle, ClipTransform, TextOverlayStyle, VideoProject } from "./schema";
import type { ActiveVisualLayer, FrameState } from "./timeline";

export type DrawableMedia =
  | HTMLImageElement
  | HTMLVideoElement
  | HTMLCanvasElement
  | OffscreenCanvas
  | ImageBitmap;

export interface RenderOptions {
  /** Preview-only 9:16 safe-zone overlay (NEVER enabled during export). */
  showSafeZone?: boolean;
  /** Override canvas dimensions if rendering at higher export resolution (e.g. 1080p vs 720p). */
  width: number;
  height: number;
}

function getSourceDimensions(source: DrawableMedia): { sw: number; sh: number } {
  if (source instanceof HTMLImageElement) {
    return { sw: source.naturalWidth || source.width, sh: source.naturalHeight || source.height };
  }
  if (source instanceof HTMLVideoElement) {
    return { sw: source.videoWidth || source.width, sh: source.videoHeight || source.height };
  }
  return { sw: source.width, sh: source.height };
}

function drawTransformedSource(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  source: DrawableMedia,
  transform: ClipTransform,
  canvasW: number,
  canvasH: number,
) {
  const { sw, sh } = getSourceDimensions(source);
  if (!sw || !sh) return;

  const sx = Math.floor(sw * transform.crop.left);
  const sy = Math.floor(sh * transform.crop.top);
  const cw = Math.max(1, Math.floor(sw * (1 - transform.crop.left - transform.crop.right)));
  const ch = Math.max(1, Math.floor(sh * (1 - transform.crop.top - transform.crop.bottom)));

  let drawW = canvasW;
  let drawH = canvasH;
  const srcRatio = cw / ch;
  const dstRatio = canvasW / canvasH;

  if (transform.fit === "cover") {
    if (srcRatio > dstRatio) {
      drawH = canvasH;
      drawW = canvasH * srcRatio;
    } else {
      drawW = canvasW;
      drawH = canvasW / srcRatio;
    }
  } else if (transform.fit === "contain") {
    if (srcRatio > dstRatio) {
      drawW = canvasW;
      drawH = canvasW / srcRatio;
    } else {
      drawH = canvasH;
      drawW = canvasH * srcRatio;
    }
  }

  ctx.save();
  ctx.translate(
    canvasW / 2 + transform.x * canvasW,
    canvasH / 2 + transform.y * canvasH,
  );
  if (transform.rotationDeg !== 0) {
    ctx.rotate((transform.rotationDeg * Math.PI) / 180);
  }
  if (transform.scale !== 1) {
    ctx.scale(transform.scale, transform.scale);
  }
  ctx.drawImage(source, sx, sy, cw, ch, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawTextOverlay(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  style: TextOverlayStyle,
  opacity: number,
  canvasW: number,
  canvasH: number,
) {
  const cleanText = sanitizeCaptionText(style.content);
  if (!cleanText) return;

  const scaleFactor = Math.min(canvasW, canvasH) / 720;
  const fontSize = Math.round(style.fontSize * scaleFactor);
  const lineHeight = Math.round(fontSize * 1.28);
  const maxWidth = canvasW * style.maxWidthPct;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.font = `${style.bold ? "800" : "600"} ${fontSize}px ${style.fontFamily}`;
  ctx.textBaseline = "middle";

  const lines = wrapTextLines(cleanText, maxWidth - 36 * scaleFactor, (s) => ctx.measureText(s).width);
  const widest = Math.min(
    maxWidth,
    Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44 * scaleFactor,
  );
  const padY = 18 * scaleFactor;
  const boxH = lines.length * lineHeight + padY * 2;
  const centerX = canvasW * style.x;
  const centerY = canvasH * style.y;

  // Clamp box inside frame bounds so text never overflows horizontally or vertically
  const clampedBoxX = Math.max(
    18 * scaleFactor,
    Math.min(canvasW - widest - 18 * scaleFactor, centerX - widest / 2),
  );
  const clampedBoxY = Math.max(
    24 * scaleFactor,
    Math.min(canvasH - boxH - 24 * scaleFactor, centerY - boxH / 2),
  );

  // Optional badge pill above box
  if (style.badge?.trim()) {
    const badgeFontSize = Math.round(22 * scaleFactor);
    ctx.font = `800 ${badgeFontSize}px ${style.fontFamily}`;
    const badgeText = sanitizeCaptionText(style.badge);
    const bw = ctx.measureText(badgeText).width + 28 * scaleFactor;
    const bh = badgeFontSize + 14 * scaleFactor;
    const bx =
      style.align === "left"
        ? clampedBoxX
        : style.align === "right"
          ? clampedBoxX + widest - bw
          : clampedBoxX + (widest - bw) / 2;
    const by = Math.max(12 * scaleFactor, clampedBoxY - bh - 10 * scaleFactor);
    ctx.fillStyle = "#22d3ee";
    drawRoundedRect(ctx, bx, by, bw, bh, 999);
    ctx.fill();
    ctx.fillStyle = "#020617";
    ctx.textAlign = "center";
    ctx.fillText(badgeText, bx + bw / 2, by + bh / 2);
  }

  // Main background box
  ctx.font = `${style.bold ? "800" : "600"} ${fontSize}px ${style.fontFamily}`;
  if (style.backgroundColor && style.backgroundColor !== "transparent") {
    ctx.fillStyle = style.backgroundColor;
    drawRoundedRect(ctx, clampedBoxX, clampedBoxY, widest, boxH, 18 * scaleFactor);
    ctx.fill();
  }

  ctx.textAlign = style.align;
  const textX =
    style.align === "left"
      ? clampedBoxX + 22 * scaleFactor
      : style.align === "right"
        ? clampedBoxX + widest - 22 * scaleFactor
        : clampedBoxX + widest / 2;

  lines.forEach((line, idx) => {
    const ly = clampedBoxY + padY + lineHeight * (idx + 0.5);
    if (style.strokeWidth > 0) {
      ctx.lineJoin = "round";
      ctx.lineWidth = style.strokeWidth * scaleFactor * 2;
      ctx.strokeStyle = style.strokeColor;
      ctx.strokeText(line, textX, ly);
    }
    ctx.fillStyle = style.color;
    ctx.fillText(line, textX, ly);
  });

  ctx.restore();
}

function drawCaptions(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  captions: FrameState["activeCaptions"],
  style: CaptionStyle,
  canvasW: number,
  canvasH: number,
) {
  if (captions.length === 0) return;

  const scaleFactor = Math.min(canvasW, canvasH) / 720;
  const fontSize = Math.round(style.fontSize * scaleFactor);
  const lineHeight = Math.round(fontSize * 1.26);
  const maxWidth = canvasW * 0.86;
  const fontFamily = "Inter, 'Segoe UI', 'Noto Sans', Arial, sans-serif";

  ctx.save();
  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  ctx.textBaseline = "middle";

  // Stack overlapping cues bottom-to-top without overflowing frame bounds
  let cursorBottomY = canvasH * style.positionY;

  for (let c = captions.length - 1; c >= 0; c--) {
    const cue = captions[c];
    const clean = sanitizeCaptionText(cue.text);
    if (!clean) continue;

    const lines = wrapTextLines(clean, maxWidth - 32 * scaleFactor, (s) => ctx.measureText(s).width);
    const widest = Math.min(
      maxWidth,
      Math.max(...lines.map((l) => ctx.measureText(l).width)) + 36 * scaleFactor,
    );
    const padY = 12 * scaleFactor;
    const boxH = lines.length * lineHeight + padY * 2;
    const boxX = (canvasW - widest) / 2;
    const boxY = Math.max(24 * scaleFactor, Math.min(canvasH - boxH - 24 * scaleFactor, cursorBottomY - boxH));

    ctx.fillStyle = style.backgroundColor;
    drawRoundedRect(ctx, boxX, boxY, widest, boxH, 14 * scaleFactor);
    ctx.fill();

    ctx.textAlign = style.align;
    const textX =
      style.align === "left"
        ? boxX + 18 * scaleFactor
        : style.align === "right"
          ? boxX + widest - 18 * scaleFactor
          : boxX + widest / 2;

    lines.forEach((line, idx) => {
      const ly = boxY + padY + lineHeight * (idx + 0.5);
      if (style.strokeWidth > 0) {
        ctx.lineJoin = "round";
        ctx.lineWidth = style.strokeWidth * scaleFactor * 2;
        ctx.strokeStyle = style.strokeColor;
        ctx.strokeText(line, textX, ly);
      }
      ctx.fillStyle = style.color;
      ctx.fillText(line, textX, ly);
    });

    cursorBottomY = boxY - 10 * scaleFactor;
  }

  ctx.restore();
}

function drawSafeZoneOverlay(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.strokeStyle = "rgba(255, 177, 149, 0.55)";
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  // Standard short-form vertical safe margin (12% top, 18% bottom, 8% sides)
  const left = w * 0.08;
  const top = h * 0.12;
  const rw = w * 0.84;
  const rh = h * 0.7;
  ctx.strokeRect(left, top, rw, rh);

  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255, 177, 149, 0.85)";
  ctx.font = `700 ${Math.max(16, Math.round(w * 0.025))}px monospace`;
  ctx.fillText("VÙNG AN TOÀN 9:16", left + 10, top + 24);
  ctx.restore();
}

function drawVisualLayer(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  layer: ActiveVisualLayer,
  mediaResolver: (assetId: string, sourceTimeUs: number) => DrawableMedia | null,
  canvasW: number,
  canvasH: number,
) {
  const { clip, transitionProgress, effectiveOpacity, sourceTimeUs } = layer;
  const transitionType = clip.transitionIn?.type ?? "none";

  ctx.save();
  ctx.globalAlpha = effectiveOpacity;

  // Before/After split-screen curtain reveal
  if (transitionType === "split-reveal") {
    const beforeSource = clip.compareAssetId
      ? mediaResolver(clip.compareAssetId, sourceTimeUs)
      : null;
    const afterSource = clip.assetId
      ? mediaResolver(clip.assetId, sourceTimeUs)
      : null;
    const splitX = Math.round(canvasW * transitionProgress);

    // Draw "before" across full frame
    if (beforeSource) {
      drawTransformedSource(ctx, beforeSource, clip.transform, canvasW, canvasH);
    } else {
      ctx.fillStyle = "#450a0a";
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // Clip right/left region for "after"
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, canvasH);
    ctx.clip();
    if (afterSource) {
      drawTransformedSource(ctx, afterSource, clip.transform, canvasW, canvasH);
    } else {
      ctx.fillStyle = "#064e3b";
      ctx.fillRect(0, 0, canvasW, canvasH);
    }
    ctx.restore();

    // Glowing divider line + handle circle
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = Math.max(4, canvasW * 0.006);
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, canvasH);
    ctx.stroke();

    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(splitX, canvasH / 2, Math.max(16, canvasW * 0.03), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#020617";
    ctx.font = `800 ${Math.max(16, Math.round(canvasW * 0.028))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("◀▶", splitX, canvasH / 2);

    ctx.restore();
    return;
  }

  // Wipe-left clipping reveal
  if (transitionType === "wipe-left" && transitionProgress < 1) {
    ctx.beginPath();
    ctx.rect(canvasW * (1 - transitionProgress), 0, canvasW * transitionProgress, canvasH);
    ctx.clip();
  }

  // Zoom-in entrance
  const effectiveTransform: ClipTransform =
    transitionType === "zoom" && transitionProgress < 1
      ? {
          ...clip.transform,
          scale: clip.transform.scale * (0.9 + 0.1 * transitionProgress),
        }
      : clip.transform;

  const drawable = clip.assetId ? mediaResolver(clip.assetId, sourceTimeUs) : null;
  if (drawable) {
    drawTransformedSource(ctx, drawable, effectiveTransform, canvasW, canvasH);
  } else {
    // Clean color placeholder when slot has no media attached yet
    ctx.fillStyle = clip.color || "#0f172a";
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Subtle visual indicator for empty template slot
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 2;
    ctx.strokeRect(canvasW * 0.1, canvasH * 0.34, canvasW * 0.8, canvasH * 0.32);
    ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
    ctx.font = `600 ${Math.round(canvasW * 0.036)}px 'Segoe UI', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(clip.label, canvasW / 2, canvasH / 2);
  }

  ctx.restore();
}

/**
 * Renders a FrameState onto a 2D canvas context.
 * Identical pipeline used by BOTH preview player and MP4/WebM export!
 */
export function renderFrameStateToCanvas(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  project: VideoProject,
  frameState: FrameState,
  mediaResolver: (assetId: string, sourceTimeUs: number) => DrawableMedia | null,
  options: RenderOptions,
) {
  const { width, height, showSafeZone } = options;

  // 1. Canvas background
  ctx.save();
  ctx.fillStyle = project.canvas.background || "#050b18";
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // 2. Main visual layers
  for (const layer of frameState.visualLayers) {
    drawVisualLayer(ctx, layer, mediaResolver, width, height);
  }

  // 3. Text overlay layers
  for (const textLayer of frameState.textLayers) {
    if (textLayer.clip.text) {
      drawTextOverlay(
        ctx,
        textLayer.clip.text,
        textLayer.effectiveOpacity,
        width,
        height,
      );
    }
  }

  // 4. Burned-in captions (when enabled)
  if (project.burnCaptions && frameState.activeCaptions.length > 0) {
    drawCaptions(ctx, frameState.activeCaptions, project.captionStyle, width, height);
  }

  // 5. Preview-only safe-zone overlay
  if (showSafeZone) {
    drawSafeZoneOverlay(ctx, width, height);
  }
}
