import { US_PER_SECOND, type CaptionCue } from "./schema";

export interface SubtitleParseResult {
  format: "srt" | "vtt" | "unknown";
  cues: CaptionCue[];
  errors: string[];
}

export interface CueOverlap {
  firstId: string;
  secondId: string;
  overlapUs: number;
}

/**
 * Strips any HTML-like markup and normalizes line breaks so subtitle data is strictly plain text.
 * Never interpolates HTML into the DOM.
 */
export function sanitizeCaptionText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/\u0000/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, 400);
}

/**
 * Parses SRT ("00:00:01,500") or VTT ("00:01.500" / "00:00:01.500") timestamps to integer microseconds.
 */
export function parseSubtitleTimestampUs(raw: string): number | null {
  const trimmed = raw.trim().split(/\s+/)[0] ?? "";
  const full = /^(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})$/.exec(trimmed);
  if (full) {
    const h = Number(full[1]);
    const m = Number(full[2]);
    const s = Number(full[3]);
    const ms = Number(full[4].padEnd(3, "0"));
    if (m >= 60 || s >= 60) return null;
    return ((h * 3600 + m * 60 + s) * 1000 + ms) * 1000;
  }
  const short = /^(\d{1,2}):(\d{2})[,.](\d{1,3})$/.exec(trimmed);
  if (short) {
    const m = Number(short[1]);
    const s = Number(short[2]);
    const ms = Number(short[3].padEnd(3, "0"));
    if (s >= 60) return null;
    return ((m * 60 + s) * 1000 + ms) * 1000;
  }
  return null;
}

export function formatSrtTimestamp(us: number): string {
  const safeMs = Math.max(0, Math.round(us / 1000));
  const h = Math.floor(safeMs / 3_600_000);
  const m = Math.floor((safeMs % 3_600_000) / 60_000);
  const s = Math.floor((safeMs % 60_000) / 1000);
  const ms = safeMs % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function formatVttTimestamp(us: number): string {
  return formatSrtTimestamp(us).replace(",", ".");
}

export function parseSubtitles(input: string): SubtitleParseResult {
  const normalized = input.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  if (!normalized) {
    return { format: "unknown", cues: [], errors: ["Tệp phụ đề rỗng."] };
  }

  const isVtt = /^WEBVTT(?:\s|$)/i.test(normalized);
  const format: "srt" | "vtt" = isVtt ? "vtt" : "srt";
  const blocks = normalized.split(/\n{2,}/);
  const cues: CaptionCue[] = [];
  const errors: string[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const lines = blocks[i]
      .split("\n")
      .map((l) => l.trimEnd())
      .filter((l) => l.trim().length > 0);
    if (lines.length === 0) continue;

    // Skip WEBVTT header / NOTE / STYLE / REGION blocks
    if (
      i === 0 &&
      /^WEBVTT/i.test(lines[0])
    ) {
      continue;
    }
    if (/^(NOTE|STYLE|REGION)\b/i.test(lines[0])) {
      continue;
    }

    const arrowIdx = lines.findIndex((l) => l.includes("-->"));
    if (arrowIdx === -1) {
      errors.push(`Khối #${i + 1}: không tìm thấy mốc thời gian '-->'.`);
      continue;
    }

    const timingLine = lines[arrowIdx];
    const parts = timingLine.split("-->");
    if (parts.length !== 2) {
      errors.push(`Khối #${i + 1}: định dạng thời gian không hợp lệ.`);
      continue;
    }

    const startUs = parseSubtitleTimestampUs(parts[0]);
    const endUs = parseSubtitleTimestampUs(parts[1]);
    if (startUs === null || endUs === null) {
      errors.push(`Khối #${i + 1}: không đọc được thời gian "${timingLine}".`);
      continue;
    }
    if (endUs <= startUs) {
      errors.push(`Khối #${i + 1}: thời điểm kết thúc phải lớn hơn bắt đầu.`);
      continue;
    }

    const text = sanitizeCaptionText(lines.slice(arrowIdx + 1).join("\n"));
    if (!text) {
      errors.push(`Khối #${i + 1}: thiếu nội dung chữ.`);
      continue;
    }

    cues.push({
      id: `cue_${cues.length + 1}_${startUs}`,
      startUs,
      endUs,
      text,
    });
  }

  cues.sort((a, b) => a.startUs - b.startUs || a.endUs - b.endUs);
  return { format, cues, errors };
}

export function serializeSrt(cues: readonly CaptionCue[]): string {
  const sorted = [...cues].sort((a, b) => a.startUs - b.startUs || a.endUs - b.endUs);
  return sorted
    .map((cue, index) => {
      const safeText = sanitizeCaptionText(cue.text) || "...";
      return `${index + 1}\n${formatSrtTimestamp(cue.startUs)} --> ${formatSrtTimestamp(cue.endUs)}\n${safeText}`;
    })
    .join("\n\n")
    .concat(sorted.length > 0 ? "\n" : "");
}

export function serializeVtt(cues: readonly CaptionCue[]): string {
  const sorted = [...cues].sort((a, b) => a.startUs - b.startUs || a.endUs - b.endUs);
  const body = sorted
    .map((cue, index) => {
      const safeText = sanitizeCaptionText(cue.text) || "...";
      return `${index + 1}\n${formatVttTimestamp(cue.startUs)} --> ${formatVttTimestamp(cue.endUs)}\n${safeText}`;
    })
    .join("\n\n");
  return `WEBVTT\n\n${body}${sorted.length > 0 ? "\n" : ""}`;
}

/**
 * Detects pairs of overlapping cues under half-open intervals [startUs, endUs).
 * Touching boundaries (cueA.endUs === cueB.startUs) are NOT considered overlapping.
 */
export function detectOverlappingCues(cues: readonly CaptionCue[]): CueOverlap[] {
  const sorted = [...cues].sort((a, b) => a.startUs - b.startUs || a.endUs - b.endUs);
  const overlaps: CueOverlap[] = [];
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      if (sorted[j].startUs >= sorted[i].endUs) break;
      const overlapUs = Math.min(sorted[i].endUs, sorted[j].endUs) - sorted[j].startUs;
      if (overlapUs > 0) {
        overlaps.push({
          firstId: sorted[i].id,
          secondId: sorted[j].id,
          overlapUs,
        });
      }
    }
  }
  return overlaps;
}

export function resolveOverlappingCues(cues: readonly CaptionCue[]): CaptionCue[] {
  const sorted = [...cues]
    .map((c) => ({ ...c }))
    .sort((a, b) => a.startUs - b.startUs || a.endUs - b.endUs);
  for (let i = 0; i < sorted.length - 1; i++) {
    const curr = sorted[i];
    const next = sorted[i + 1];
    if (curr.endUs > next.startUs) {
      const clampedEnd = Math.max(curr.startUs + 100_000, next.startUs);
      curr.endUs = clampedEnd;
      if (next.startUs < curr.endUs) {
        next.startUs = curr.endUs;
        if (next.endUs <= next.startUs) {
          next.endUs = next.startUs + US_PER_SECOND;
        }
      }
    }
  }
  return sorted;
}

/**
 * Wraps Vietnamese/UTF-8 text cleanly without splitting words mid-syllable unless a single word exceeds maxWidth.
 */
export function wrapTextLines(
  text: string,
  maxWidthPx: number,
  measureWidth: (s: string) => number,
): string[] {
  const paragraphs = sanitizeCaptionText(text).split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (measureWidth(candidate) <= maxWidthPx) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  return lines.length > 0 ? lines : [""];
}
