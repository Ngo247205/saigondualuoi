import { createSlideScene } from "@/lib/studio-layout";
import {
  MAX_STUDIO_PAGES,
  type StudioFont,
  type StudioLayout,
  type StudioProject,
  type StudioSlide,
  type StudioStyle,
  type StudioThemeId,
} from "@/lib/studio-model";

export const studioPurposes = [
  { id: "presentation", label: "Thuyết trình", hint: "Trình bày trực tiếp trước nhóm hoặc hội trường, nhấn mạnh ý chính." },
  { id: "lecture", label: "Bài giảng", hint: "Chia rõ mục tiêu, kiến thức trọng tâm, ví dụ và thực hành." },
  { id: "report", label: "Báo cáo", hint: "Tóm tắt thực trạng, kết quả quan sát, vấn đề và kiến nghị." },
  { id: "product", label: "Giới thiệu sản phẩm", hint: "Nêu bài toán người dùng, giải pháp, điểm nổi bật và bước tiếp theo." },
  { id: "proposal", label: "Đề xuất dự án", hint: "Làm rõ mục tiêu, phạm vi, quy trình triển khai và phối hợp." },
  { id: "meeting", label: "Kế hoạch & Biên bản", hint: "Ghi nhận nội dung thảo luận, quyết định và phân công rõ ràng." },
] as const;

export type StudioPurposeId = (typeof studioPurposes)[number]["id"];

export interface GenerateDocumentInput {
  topic: string;
  content: string;
  purpose: StudioPurposeId;
  audience: string;
  author?: string;
  slideCountMode: "auto" | "custom";
  targetSlides?: number;
  maxPages?: number;
  kind: StudioProject["kind"];
  themeId: StudioThemeId;
  style: StudioStyle;
  font: StudioFont;
  allowOutlineOnly?: boolean;
}

export type GenerateDocumentResult =
  | { status: "empty"; message: string }
  | { status: "needs_content"; message: string; topic: string }
  | {
      status: "exceeds_limit";
      message: string;
      requiredSlides: number;
      targetSlides: number;
      maxAllowed: number;
      naturalProject: StudioProject | null;
      notesCondensedProject: StudioProject;
    }
  | {
      status: "ready";
      project: StudioProject;
      notice?: string;
      isOutlineOnly?: boolean;
    };

interface ParsedSection {
  title: string;
  items: string[];
  rawText?: string;
  explicitDivider?: boolean;
}

const CONTROL_CHAR_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F]/g;

function sanitizeText(value: string): string {
  return value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(CONTROL_CHAR_RE, "").trim();
}

function clampTitle(value: string, max = 96): string {
  const cleaned = value.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trim()}…`;
}

function stripBulletPrefix(line: string): string {
  return line.replace(/^\s*(?:[-*•+–—]|(?:\d+|[a-zA-Z])[.)])\s+/, "").trim();
}

function isBulletLine(line: string): boolean {
  return /^\s*(?:[-*•+–—]|(?:\d+|[a-zA-Z])[.)])\s+/.test(line);
}

function isUnorderedBulletLine(line: string): boolean {
  return /^\s*[-*•+–—]\s+/.test(line);
}

function isHeadingLine(line: string, nextImmediateLine?: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 90) return false;
  if (/^#{1,4}\s+.+/.test(trimmed)) return true;
  if (/^(?:Phần|Chương|Mục|Chủ đề|Hạng mục)\s+[\dIVXivx]+[:.\-\s]+.+$/i.test(trimmed)) return true;
  if (/^(?:[IVX]+|\d+)\.\s+[^\d].+/.test(trimmed) && trimmed.length <= 78 && !/[.?!]$/.test(trimmed)) return true;
  if (trimmed.endsWith(":") && trimmed.length <= 72 && !isBulletLine(trimmed)) return true;
  if (
    nextImmediateLine &&
    isUnorderedBulletLine(nextImmediateLine) &&
    !isBulletLine(trimmed) &&
    trimmed.length <= 68 &&
    !/[.?!]$/.test(trimmed)
  ) {
    return true;
  }
  return false;
}

function cleanHeading(line: string): string {
  return clampTitle(
    line
      .trim()
      .replace(/^#{1,4}\s+/, "")
      .replace(/:$/, "")
      .trim(),
  );
}

function splitIntoSentences(paragraph: string): string[] {
  const cleaned = paragraph.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const raw = cleaned.match(/[^.!?;\n]+(?:[.!?;]+|$)/g) ?? [cleaned];
  return raw.map((part) => part.trim()).filter(Boolean);
}

function splitLongTextToChunks(text: string, maxChars: number): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxChars) return [cleaned];

  const sentences = splitIntoSentences(cleaned);
  const chunks: string[] = [];
  let current = "";

  const pushWordSplit = (longPiece: string) => {
    const words = longPiece.split(/\s+/);
    let buf = "";
    for (const word of words) {
      if (buf && buf.length + 1 + word.length > maxChars) {
        chunks.push(buf);
        buf = word;
      } else {
        buf = buf ? `${buf} ${word}` : word;
      }
    }
    if (buf) chunks.push(buf);
  };

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      pushWordSplit(sentence);
      continue;
    }
    if (current && current.length + 1 + sentence.length > maxChars) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function deriveTitleFromText(text: string, fallbackIndex: number): string {
  const firstLine = stripBulletPrefix(text.split("\n")[0] ?? "").trim();
  if (!firstLine) return `Nội dung ${fallbackIndex}`;
  const colonIdx = firstLine.indexOf(":");
  if (colonIdx > 3 && colonIdx <= 46) {
    return clampTitle(firstLine.slice(0, colonIdx), 64);
  }
  const words = firstLine.split(/\s+/);
  if (words.length <= 8) return clampTitle(firstLine.replace(/[.?!]+$/, ""), 64);
  return clampTitle(words.slice(0, 8).join(" "), 64);
}

export function parseUserContentToSections(rawContent: string, fallbackTopic: string): ParsedSection[] {
  const cleaned = sanitizeText(rawContent);
  if (!cleaned) return [];

  const lines = cleaned.split("\n");
  const sections: ParsedSection[] = [];
  let current: ParsedSection | null = null;
  let sawHeading = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const nextImmediateLine = lines[i + 1]?.trim() ?? "";

    if (!line) {
      continue;
    }

    if (/^---+$/.test(line) || /^===$/.test(line)) {
      if (current) {
        current.explicitDivider = true;
        current.items.push("---");
      }
      continue;
    }

    if (isHeadingLine(line, nextImmediateLine)) {
      sawHeading = true;
      if (current) {
        if (current.items.length > 0) {
          sections.push(current);
        } else if (current.title) {
          if (sections.length > 0) {
            const prev = sections[sections.length - 1];
            prev.items.push(current.title);
            prev.rawText = prev.rawText ? `${prev.rawText}\n${current.title}` : current.title;
          } else {
            sections.push(current);
          }
        }
      }
      current = { title: cleanHeading(line), items: [], rawText: "" };
      continue;
    }

    if (!current) {
      current = { title: "", items: [], rawText: "" };
    }

    const item = isBulletLine(line) ? stripBulletPrefix(line) : line;
    if (item) {
      current.items.push(item);
      current.rawText = current.rawText ? `${current.rawText}\n${item}` : item;
    }
  }

  if (current && (current.items.length > 0 || current.title)) {
    sections.push(current);
  }

  // If user pasted plain paragraphs with no explicit headings, group naturally into sections
  if (!sawHeading && sections.length === 1) {
    const only = sections[0];
    if (only.items.length <= 1 && only.items[0] && only.items[0].length > 340) {
      const sentenceParts = splitLongTextToChunks(only.items[0], 170);
      const grouped: ParsedSection[] = [];
      const perSection = 3;
      for (let i = 0; i < sentenceParts.length; i += perSection) {
        const slice = sentenceParts.slice(i, i + perSection);
        grouped.push({
          title:
            grouped.length === 0
              ? clampTitle(fallbackTopic || "Nội dung chính", 68)
              : deriveTitleFromText(slice[0], grouped.length + 1),
          items: slice,
          rawText: slice.join("\n"),
        });
      }
      return grouped;
    }

    if (only.items.length > 5) {
      const grouped: ParsedSection[] = [];
      const perSection = 4;
      for (let i = 0; i < only.items.length; i += perSection) {
        const slice = only.items.slice(i, i + perSection);
        grouped.push({
          title:
            grouped.length === 0
              ? clampTitle(fallbackTopic || "Nội dung trọng tâm", 68)
              : `${clampTitle(fallbackTopic || "Nội dung", 50)} (Phần ${grouped.length + 1})`,
          items: slice,
          rawText: slice.join("\n"),
        });
      }
      return grouped;
    }

    only.title = only.title || clampTitle(fallbackTopic || "Nội dung chính", 68);
  }

  return sections
    .map((section, idx) => ({
      ...section,
      title: section.title || deriveTitleFromText(section.items[0] ?? fallbackTopic, idx + 1),
      rawText: section.rawText || section.items.join("\n"),
    }))
    .filter((section) => section.items.length > 0 || section.title.length > 0);
}

function chooseLayoutForSection(
  section: ParsedSection,
  style: StudioStyle,
  lastLayout: StudioLayout | null,
  sectionIndex: number,
): StudioLayout {
  const combined = `${section.title} ${section.items.join(" ")}`.toLocaleLowerCase("vi");
  const realItems = section.items.filter((item) => item !== "---");

  if (realItems.length >= 2 && realItems.every((line) => line.includes("|")) && realItems.length <= 7) {
    return "table";
  }

  if (
    section.explicitDivider ||
    /(so sánh|ưu điểm|nhược điểm|điểm mạnh|điểm yếu|trước và sau|đối chiếu|phương án|so với|khác biệt|\bvs\b)/.test(
      combined,
    )
  ) {
    if (realItems.length >= 2) return "comparison";
  }

  if (/(lộ trình|timeline|lịch trình|mốc thời gian|tháng \d|quý \d|tuần \d|ngày \d|năm 20\d\d)/.test(combined)) {
    if (realItems.length >= 2 && realItems.length <= 5 && realItems.every((it) => it.length <= 125)) {
      return "timeline";
    }
  }

  if (/(quy trình|các bước|bước \d|hướng dẫn|cách thực hiện|triển khai|giai đoạn)/.test(combined)) {
    if (realItems.length >= 2 && realItems.length <= 4 && realItems.every((it) => it.length <= 160)) {
      return "process";
    }
  }

  if (
    realItems.length === 1 &&
    realItems[0].length <= 165 &&
    (/(thông điệp|tầm nhìn|sứ mệnh|kết luận|ghi nhớ|nhận định|triết lý)/.test(combined) ||
      /^["“].+["”]$/.test(realItems[0]))
  ) {
    return "quote";
  }

  if (
    /(hình ảnh|ảnh minh họa|giao diện|trải nghiệm|sản phẩm|điểm đến|không gian|trưng bày)/.test(combined) ||
    (style === "visual" && sectionIndex % 2 === 0 && realItems.join("\n").length <= 360)
  ) {
    return "image";
  }

  if (realItems.length >= 4 && realItems.length <= 6 && realItems.every((it) => it.length <= 140)) {
    return lastLayout === "columns" ? "bullets" : "columns";
  }

  // Prevent monotonous bullet-only decks
  if (lastLayout === "bullets") {
    if (realItems.length === 1 && realItems[0].length <= 165) return "quote";
    if (realItems.length >= 2 && realItems.length <= 4 && realItems.every((it) => it.length <= 130)) {
      return "process";
    }
    if (realItems.length >= 2 && realItems.join("\n").length <= 340) return "columns";
  }

  return "bullets";
}

function slideHasOverflow(projectShell: StudioProject, slide: StudioSlide, index: number): boolean {
  const probe: StudioProject = { ...projectShell, slides: [slide] };
  return createSlideScene(probe, slide, index).warnings.length > 0;
}

function buildOverflowSafeSlidesForSection(
  projectShell: StudioProject,
  section: ParsedSection,
  preferredLayout: StudioLayout,
): StudioSlide[] {
  const cleanTitle = clampTitle(section.title, 82);

  // Special case: comparison layout with explicit divider or two balanced halves
  if (preferredLayout === "comparison") {
    const body = section.items.join("\n").replace(/\n---\n/g, "\n\n");
    const candidate: StudioSlide = {
      id: `gen-${crypto.randomUUID().slice(0, 8)}`,
      layout: "comparison",
      title: cleanTitle,
      subtitle: "",
      body,
      notes: "",
      hidden: false,
      image: "",
    };
    if (!slideHasOverflow(projectShell, candidate, 1)) {
      return [candidate];
    }
    // If comparison is too dense, split items cleanly into multiple comparison/columns slides
  }

  const rawItems = section.items.filter((item) => item !== "---");
  if (rawItems.length === 0) {
    return [
      {
        id: `gen-${crypto.randomUUID().slice(0, 8)}`,
        layout: "bullets",
        title: cleanTitle,
        subtitle: "",
        body: "Bổ sung nội dung chi tiết cho phần này.",
        notes: "",
        hidden: false,
        image: "",
      },
    ];
  }

  // Try fitting whole section in preferredLayout first
  const fullBody = rawItems.join("\n");
  const singleCandidate: StudioSlide = {
    id: `gen-${crypto.randomUUID().slice(0, 8)}`,
    layout: preferredLayout,
    title: cleanTitle,
    subtitle: "",
    body: fullBody,
    notes: "",
    hidden: false,
    image: "",
  };
  if (fullBody.length <= 1350 && !slideHasOverflow(projectShell, singleCandidate, 1)) {
    return [singleCandidate];
  }

  // Normalize very long individual items into sentence chunks so no text overflows or gets cut
  const maxItemChars =
    preferredLayout === "timeline"
      ? 100
      : preferredLayout === "process"
        ? 145
        : preferredLayout === "columns"
          ? 180
          : 210;

  const atomicItems = rawItems.flatMap((item) => splitLongTextToChunks(item, maxItemChars));

  // Choose a pagination-friendly layout when splitting across slides
  const packLayout: StudioLayout =
    preferredLayout === "quote"
      ? "bullets"
      : preferredLayout === "comparison"
        ? "columns"
        : preferredLayout;

  const built: StudioSlide[] = [];
  let bucket: string[] = [];

  const flush = (itemsToFlush: string[], forceLayout?: StudioLayout) => {
    if (itemsToFlush.length === 0) return;
    const layoutToUse = forceLayout ?? packLayout;
    const slide: StudioSlide = {
      id: `gen-${crypto.randomUUID().slice(0, 8)}`,
      layout: layoutToUse,
      title: cleanTitle,
      subtitle: "",
      body: itemsToFlush.join("\n"),
      notes: "",
      hidden: false,
      image: "",
    };
    // Safety fallback to bullets if packLayout still warns on a single item
    if (slideHasOverflow(projectShell, slide, built.length + 1) && layoutToUse !== "bullets") {
      slide.layout = "bullets";
    }
    built.push(slide);
  };

  for (const item of atomicItems) {
    const trialItems = [...bucket, item];
    const trialBody = trialItems.join("\n");
    const trialSlide: StudioSlide = {
      id: "probe",
      layout: packLayout,
      title: `${cleanTitle} (9/9)`,
      subtitle: "",
      body: trialBody,
      notes: "",
      hidden: false,
      image: "",
    };

    if (bucket.length > 0 && (trialBody.length > 1300 || slideHasOverflow(projectShell, trialSlide, 1))) {
      flush(bucket);
      bucket = [item];
    } else {
      bucket = trialItems;
    }
  }
  flush(bucket);

  // Add clean continuation numbering when split into multiple slides
  if (built.length > 1) {
    built.forEach((slide, idx) => {
      slide.title = clampTitle(`${cleanTitle} (${idx + 1}/${built.length})`, 96);
    });
  }

  return built;
}

function buildOutlineSections(purpose: StudioPurposeId, audience: string): ParsedSection[] {
  const audienceHint = audience.trim() ? `Hướng tới nhóm người xem: ${audience.trim()}.` : "Xác định rõ người xem cần nắm thông tin gì nhất.";

  switch (purpose) {
    case "lecture":
      return [
        { title: "Mục tiêu bài giảng (Đề cương)", items: ["Liệt kê kiến thức trọng tâm người học cần nắm", audienceHint, "Bổ sung yêu cầu chuẩn bị trước buổi học"] },
        { title: "Khái niệm cốt lõi (Đề cương)", items: ["Giải thích thuật ngữ và nguyên lý chính bằng ngôn ngữ dễ hiểu", "Thêm ví dụ thực tế minh họa cho từng khái niệm"] },
        { title: "So sánh và lưu ý thường gặp (Đề cương)", items: ["Cách tiếp cận đúng", "Nêu nguyên tắc cần áp dụng", "---", "Lỗi hay mắc phải", "Nêu điểm dễ nhầm lẫn cần tránh"] },
        { title: "Hoạt động thực hành (Đề cương)", items: ["Chuẩn bị tình huống mẫu", "Thảo luận hoặc thực hành theo nhóm", "Tổng kết câu hỏi mở sau buổi học"] },
      ];
    case "report":
      return [
        { title: "Bối cảnh và phạm vi báo cáo (Đề cương)", items: ["Ghi rõ thời gian, đối tượng và mục tiêu báo cáo", audienceHint] },
        { title: "Kết quả thực tế ghi nhận (Đề cương)", items: ["Điền số liệu và bằng chứng đã xác minh (không tự suy đoán)", "Nêu các hạng mục đã hoàn thành đúng kế hoạch"] },
        { title: "Vấn đề tồn đọng và nguyên nhân (Đề cương)", items: ["Chỉ rõ các điểm nghẽn ảnh hưởng tiến độ hoặc chất lượng", "Phân tích nguyên nhân trực tiếp cần xử lý"] },
        { title: "Đề xuất và kế hoạch tiếp theo (Đề cương)", items: ["Chốt phương án xử lý ưu tiên", "Phân công người phụ trách", "Xác định mốc rà soát tiếp theo"] },
      ];
    case "product":
      return [
        { title: "Bài toán người dùng gặp phải (Đề cương)", items: ["Mô tả khó khăn thực tế của khách hàng mục tiêu", audienceHint] },
        { title: "Giải pháp và điểm nổi bật (Đề cương)", items: ["Trình bày cách sản phẩm tháo gỡ vấn đề cốt lõi", "Liệt kê tính năng chính và lợi ích thực tế"] },
        { title: "Cách sử dụng sản phẩm (Đề cương)", items: ["Bắt đầu và thiết lập", "Thao tác chức năng chính", "Xem kết quả và chia sẻ"] },
        { title: "Lộ trình hoàn thiện tiếp theo (Đề cương)", items: ["Giai đoạn hiện tại", "Hạng mục nâng cấp kế tiếp", "Kênh tiếp nhận góp ý khách hàng"] },
      ];
    case "proposal":
      return [
        { title: "Bối cảnh và mục tiêu đề xuất (Đề cương)", items: ["Nêu rõ vấn đề cần giải quyết và lý do thực hiện", audienceHint] },
        { title: "Phạm vi và hạng mục chính (Đề cương)", items: ["Liệt kê đầu việc trong phạm vi", "Ghi rõ đầu ra dự kiến của từng phần"] },
        { title: "Quy trình triển khai dự kiến (Đề cương)", items: ["Khảo sát và chốt yêu cầu", "Triển khai thực hiện", "Kiểm thử và nghiệm thu", "Bàn giao và hỗ trợ"] },
        { title: "Nguồn lực và quyết định cần thông qua (Đề cương)", items: ["Nêu nhân sự, thời gian và điều kiện phối hợp", "Ghi rõ điểm cần phê duyệt để bắt đầu"] },
      ];
    case "meeting":
      return [
        { title: "Thông tin cuộc họp và mục tiêu (Đề cương)", items: ["Ghi thời gian, địa điểm và thành phần tham dự", audienceHint] },
        { title: "Nội dung thảo luận chính (Đề cương)", items: ["Tóm tắt từng chủ đề đã trao đổi", "Ghi nhận các quan điểm quan trọng"] },
        { title: "Quyết định đã thống nhất (Đề cương)", items: ["Liệt kê các nội dung cả nhóm đã chốt", "Ghi rõ điều kiện áp dụng nếu có"] },
        { title: "Phân công công việc và thời hạn (Đề cương)", items: ["Đầu việc 1 — Người phụ trách — Thời hạn", "Đầu việc 2 — Người phụ trách — Thời hạn", "Lịch kiểm tra tiến độ tiếp theo"] },
      ];
    default:
      return [
        { title: "Bối cảnh và trọng tâm chủ đề (Đề cương)", items: ["Giới thiệu ngắn gọn lý do trình bày chủ đề này", audienceHint] },
        { title: "Các luận điểm chính cần làm rõ (Đề cương)", items: ["Điền luận điểm thứ nhất kèm dẫn chứng của bạn", "Điền luận điểm thứ hai kèm ví dụ thực tế", "Điền luận điểm thứ ba liên quan mục tiêu"] },
        { title: "Hướng triển khai hoặc áp dụng (Đề cương)", items: ["Bước chuẩn bị ban đầu", "Bước thực hiện trọng tâm", "Bước đánh giá kết quả"] },
        { title: "Kết luận và câu hỏi trao đổi (Đề cương)", items: ["Tóm tắt điều quan trọng nhất muốn người xem nhớ", "Đặt 1 đến 2 câu hỏi gợi mở thảo luận"] },
      ];
  }
}

function buildCondensedProjectWithNotes(
  projectShell: StudioProject,
  cover: StudioSlide,
  closing: StudioSlide | null,
  sections: ParsedSection[],
  targetSlides: number,
): StudioProject {
  const reserved = 1 + (closing ? 1 : 0);
  const bodyBudget = Math.max(1, targetSlides - reserved);
  const grouped: ParsedSection[] = [];

  if (sections.length <= bodyBudget) {
    grouped.push(...sections);
  } else {
    const chunkSize = Math.ceil(sections.length / bodyBudget);
    for (let i = 0; i < sections.length; i += chunkSize) {
      const slice = sections.slice(i, i + chunkSize);
      grouped.push({
        title: slice.length === 1 ? clampTitle(slice[0].title, 64) : clampTitle(slice.map((s) => s.title).join(" · "), 64),
        items: slice.flatMap((s) => s.items.filter((it) => it !== "---")),
        rawText: slice.map((s) => `${s.title}:\n${s.rawText ?? s.items.join("\n")}`).join("\n\n"),
      });
    }
  }

  const bodySlides: StudioSlide[] = grouped.slice(0, bodyBudget).map((section, idx) => {
    const cleanItems = section.items.filter((it) => it !== "---");
    // Put crisp, non-overflowing summary lines on slide, and preserve 100% of full text in notes!
    const previewLines: string[] = [];
    const subtitleHint = "Nội dung đầy đủ đã được giữ trong phần Ghi chú thuyết trình.";
    for (const item of cleanItems.slice(0, 4)) {
      const short = item.length > 105 ? `${item.slice(0, 102).trim()}…` : item;
      const candidate: StudioSlide = {
        id: "probe",
        layout: "bullets",
        title: clampTitle(section.title, 82),
        subtitle: subtitleHint,
        body: [...previewLines, short].join("\n"),
        notes: "",
        hidden: false,
        image: "",
      };
      if (!slideHasOverflow(projectShell, candidate, idx + 1)) {
        previewLines.push(short);
      } else {
        break;
      }
    }

    const fullNotes = (section.rawText ?? cleanItems.join("\n")).slice(0, 2400);
    return {
      id: `condensed-${idx + 1}`,
      layout: "bullets",
      title: clampTitle(section.title, 82),
      subtitle: cleanItems.length > previewLines.length ? subtitleHint : "",
      body: previewLines.length ? previewLines.join("\n") : cleanItems[0]?.slice(0, 120) ?? "",
      notes: fullNotes,
      hidden: false,
      image: "",
    };
  });

  const slides: StudioSlide[] = [cover, ...bodySlides];
  if (closing && slides.length < targetSlides) slides.push(closing);

  return {
    ...projectShell,
    slides,
  };
}

export function generateProjectFromContent(input: GenerateDocumentInput): GenerateDocumentResult {
  const pageLimit = Math.min(input.maxPages ?? MAX_STUDIO_PAGES, MAX_STUDIO_PAGES);
  const topic = sanitizeText(input.topic);
  const content = sanitizeText(input.content);
  const audience = sanitizeText(input.audience);
  const author = sanitizeText(input.author ?? "");

  if (!topic && !content) {
    return {
      status: "empty",
      message: "Vui lòng nhập chủ đề hoặc dán nội dung để bắt đầu tạo tài liệu.",
    };
  }

  if (topic && !content && !input.allowOutlineOnly) {
    return {
      status: "needs_content",
      topic,
      message:
        "Bạn mới nhập chủ đề mà chưa có nội dung chi tiết. Hãy bổ sung nội dung của bạn để giữ đúng thông tin thực tế, hoặc chọn tạo đề cương khung để tự điền thêm.",
    };
  }

  const isOutlineOnly = Boolean(topic && !content && input.allowOutlineOnly);
  const purposeMeta = studioPurposes.find((p) => p.id === input.purpose) ?? studioPurposes[0];
  const resolvedTopic = clampTitle(topic || deriveTitleFromText(content, 1) || "Tài liệu mới", 96);

  const projectShell: StudioProject = {
    version: 1,
    name: resolvedTopic,
    author,
    kind: input.kind,
    themeId: input.themeId,
    style: input.style,
    font: input.font,
    slides: [],
  };

  const subtitleParts: string[] = [];
  if (isOutlineOnly) {
    subtitleParts.push("Đề cương khung — cần bổ sung nội dung thực tế trước khi sử dụng chính thức");
  } else {
    subtitleParts.push(purposeMeta.label);
    if (audience) subtitleParts.push(`Dành cho: ${audience}`);
  }

  const coverSlide: StudioSlide = {
    id: "cover",
    layout: "cover",
    title: resolvedTopic,
    subtitle: subtitleParts.join(" · ").slice(0, 175),
    body: "",
    notes: isOutlineOnly
      ? "Đây là đề cương khung tạo từ chủ đề. Hãy thay thế các dòng hướng dẫn bằng thông tin thực tế của bạn."
      : "",
    hidden: false,
    image: "",
  };

  const closingSlide: StudioSlide | null =
    input.kind === "slides"
      ? {
          id: "closing",
          layout: "closing",
          title: "Cảm ơn bạn đã theo dõi",
          subtitle: audience ? `Sẵn sàng trao đổi cùng ${audience}.` : "Trao đổi và thống nhất bước tiếp theo.",
          body: "",
          notes: "",
          hidden: false,
          image: "",
        }
      : null;

  const sections = isOutlineOnly
    ? buildOutlineSections(input.purpose, audience)
    : parseUserContentToSections(content, resolvedTopic);

  let lastLayout: StudioLayout | null = null;
  const contentSlides: StudioSlide[] = [];

  sections.forEach((section, idx) => {
    const chosen = chooseLayoutForSection(section, input.style, lastLayout, idx);
    const built = buildOverflowSafeSlidesForSection(projectShell, section, chosen);
    contentSlides.push(...built);
    lastLayout = built[built.length - 1]?.layout ?? chosen;
  });

  // Build optional Table of Contents when ≥3 distinct top-level sections
  const distinctTitles = sections.map((s) => s.title).slice(0, 8);
  const tocSlide: StudioSlide | null =
    distinctTitles.length >= 3 && input.kind === "slides"
      ? {
          id: "toc",
          layout: "toc",
          title: "Nội dung chính",
          subtitle: "",
          body: distinctTitles.join("\n"),
          notes: "",
          hidden: false,
          image: "",
        }
      : null;

  const fullWithToc: StudioSlide[] = [coverSlide, ...(tocSlide ? [tocSlide] : []), ...contentSlides, ...(closingSlide ? [closingSlide] : [])];
  const fullWithoutToc: StudioSlide[] = [coverSlide, ...contentSlides, ...(closingSlide ? [closingSlide] : [])];

  // Respect custom slide count limit without silently dropping information
  if (input.slideCountMode === "custom") {
    const targetSlides = Math.max(3, Math.min(pageLimit, Math.round(input.targetSlides ?? 6)));

    if (fullWithToc.length <= targetSlides) {
      return {
        status: "ready",
        isOutlineOnly,
        project: { ...projectShell, slides: fullWithToc },
        notice:
          fullWithToc.length < targetSlides
            ? `Nội dung của bạn vừa vặn trong ${fullWithToc.length} trang (ít hơn mức ${targetSlides} trang đã chọn) nên Studio giữ gọn mà không tự bịa thêm nội dung.`
            : undefined,
      };
    }

    if (fullWithoutToc.length <= targetSlides) {
      return {
        status: "ready",
        isOutlineOnly,
        project: { ...projectShell, slides: fullWithoutToc },
        notice: `Đã bỏ qua trang mục lục để giữ đủ toàn bộ nội dung trong ${fullWithoutToc.length} trang.`,
      };
    }

    const requiredSlides = fullWithoutToc.length;
    const naturalProject =
      requiredSlides <= pageLimit ? { ...projectShell, slides: fullWithoutToc } : null;
    const notesCondensedProject = buildCondensedProjectWithNotes(
      projectShell,
      coverSlide,
      closingSlide,
      sections,
      targetSlides,
    );

    return {
      status: "exceeds_limit",
      requiredSlides,
      targetSlides,
      maxAllowed: pageLimit,
      naturalProject,
      notesCondensedProject,
      message:
        requiredSlides > pageLimit
          ? `Nội dung hiện cần ${requiredSlides} trang để giữ chữ dễ đọc, vượt giới hạn tối đa ${pageLimit} trang của Studio. Bạn nên tách thành 2 tài liệu hoặc rút gọn bớt.`
          : `Nội dung hiện cần khoảng ${requiredSlides} trang để hiển thị rõ ràng mà không ép chữ nhỏ hay cắt mất ý (bạn đang chọn ${targetSlides} trang).`,
    };
  }

  // Auto slide count mode
  if (fullWithToc.length <= pageLimit) {
    return {
      status: "ready",
      isOutlineOnly,
      project: { ...projectShell, slides: fullWithToc },
    };
  }

  if (fullWithoutToc.length <= pageLimit) {
    return {
      status: "ready",
      isOutlineOnly,
      project: { ...projectShell, slides: fullWithoutToc },
      notice: `Nội dung khá dài nên Studio tạo tối đa ${fullWithoutToc.length} trang và bỏ qua trang mục lục.`,
    };
  }

  const notesCondensedProject = buildCondensedProjectWithNotes(
    projectShell,
    coverSlide,
    closingSlide,
    sections,
    pageLimit,
  );
  return {
    status: "exceeds_limit",
    requiredSlides: fullWithoutToc.length,
    targetSlides: pageLimit,
    maxAllowed: pageLimit,
    naturalProject: null,
    notesCondensedProject,
    message: `Nội dung rất dài (cần ${fullWithoutToc.length} trang để giữ chữ dễ đọc), vượt giới hạn tối đa ${pageLimit} trang của Studio.`,
  };
}

/**
 * 1-click helper inside Editor: splits an overflowing slide into multiple clean slides
 * without losing any text.
 */
export function splitOverflowingSlide(
  project: StudioProject, slideIndex: number, maxPages = MAX_STUDIO_PAGES,
): StudioProject | null {
  const slide = project.slides[slideIndex];
  if (!slide) return null;

  const items = slide.body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (items.length === 0) return null;

  const section: ParsedSection = {
    title: slide.title.replace(/\s*\(\d+\/\d+\)$/, "").trim() || "Nội dung",
    items,
    rawText: slide.body,
  };

  const replacement = buildOverflowSafeSlidesForSection(project, section, slide.layout);
  if (replacement.length === 0) return null;

  // Preserve image & notes on the first split slide
  replacement[0].image = slide.image;
  replacement[0].notes = slide.notes;
  replacement[0].subtitle = slide.subtitle;

  const nextSlides = [...project.slides];
  nextSlides.splice(slideIndex, 1, ...replacement);
  if (nextSlides.length > Math.min(maxPages, MAX_STUDIO_PAGES)) return null;

  return { ...project, slides: nextSlides };
}
