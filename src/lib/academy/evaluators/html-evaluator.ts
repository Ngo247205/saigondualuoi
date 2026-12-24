import type { CriterionResult, EvaluationSummary } from "@/lib/academy/types";

export interface SafeHtmlNode {
  kind: "element" | "text";
  tag?: string;
  attrs?: Record<string, string>;
  text?: string;
  children?: SafeHtmlNode[];
}

const MAX_HTML_BYTES = 16 * 1024;
const MAX_DEPTH = 32;
const ALLOWED_TAGS = new Set([
  "main",
  "header",
  "nav",
  "section",
  "article",
  "aside",
  "footer",
  "div",
  "span",
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "a",
  "ul",
  "ol",
  "li",
  "strong",
  "em",
  "br",
  "hr",
]);
const VOID_TAGS = new Set(["br", "hr"]);
const BLOCKED_TAGS = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "style",
  "link",
  "meta",
  "form",
  "input",
  "textarea",
  "button",
  "svg",
  "math",
]);

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function parseAttributes(raw: string, warnings: string[]): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = attrRe.exec(raw)) !== null) {
    const name = match[1].toLowerCase();
    const val = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
    if (name.startsWith("on")) {
      warnings.push(`Thuộc tính sự kiện "${name}" không được phép trong môi trường học HTML an toàn và đã bị bỏ qua.`);
      continue;
    }
    if (name === "href") {
      const trimmed = val.trim();
      if (/^(javascript|data|vbscript):/i.test(trimmed)) {
        warnings.push("Liên kết chứa giao thức không an toàn đã bị chặn.");
        continue;
      }
      attrs.href = trimmed;
      continue;
    }
    if (name === "id" || name === "aria-label" || name === "class" || name === "style") {
      attrs[name] = val.trim();
    }
  }
  return attrs;
}

export interface ParsedHtmlResult {
  nodes: SafeHtmlNode[];
  warnings: string[];
  hadBlockedContent: boolean;
  allNodesFlat: SafeHtmlNode[];
}

/**
 * Bounded, deterministic HTML parser for WEB1-01.
 * Strips HTML comments so commented-out links/headings never count,
 * rejects dangerous tags/event handlers, and caps input size and depth.
 */
export function parseSafeHtml(source: string): ParsedHtmlResult {
  const warnings: string[] = [];
  let hadBlockedContent = false;

  if (source.length > MAX_HTML_BYTES) {
    warnings.push(`Mã HTML vượt quá giới hạn ${MAX_HTML_BYTES} ký tự và đã bị cắt bớt.`);
  }
  const bounded = source.slice(0, MAX_HTML_BYTES);

  // Strip HTML comments before tokenization so commented links/tags do not count.
  const withoutComments = bounded.replace(/<!--[\s\S]*?-->/g, "");

  const root: SafeHtmlNode = { kind: "element", tag: "__root__", attrs: {}, children: [] };
  const stack: SafeHtmlNode[] = [root];
  const allNodesFlat: SafeHtmlNode[] = [];

  const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>|([^<]+)/g;
  let match: RegExpExecArray | null;
  let skippingBlockedTag: string | null = null;

  while ((match = tokenRe.exec(withoutComments)) !== null) {
    const isClosing = match[1] === "/";
    const rawTag = match[2];
    const rawAttrs = match[3] ?? "";
    const textChunk = match[4];

    if (textChunk !== undefined) {
      if (skippingBlockedTag) continue;
      const decoded = decodeEntities(textChunk);
      if (decoded.trim().length > 0 || decoded.includes(" ")) {
        const node: SafeHtmlNode = { kind: "text", text: decoded };
        stack[stack.length - 1].children!.push(node);
      }
      continue;
    }

    const tag = rawTag.toLowerCase();

    if (skippingBlockedTag) {
      if (isClosing && tag === skippingBlockedTag) {
        skippingBlockedTag = null;
      }
      continue;
    }

    if (BLOCKED_TAGS.has(tag)) {
      hadBlockedContent = true;
      warnings.push(`Thẻ <${tag}> không được phép trong bài thực hành HTML này và đã bị chặn trước khi dựng xem trước.`);
      if (!isClosing && !rawAttrs.trim().endsWith("/")) {
        skippingBlockedTag = tag;
      }
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      warnings.push(`Thẻ <${tag}> nằm ngoài tập thẻ được hỗ trợ trong WEB1-01 nên chỉ giữ phần chữ bên trong.`);
      continue;
    }

    if (isClosing) {
      for (let i = stack.length - 1; i >= 1; i -= 1) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    if (stack.length >= MAX_DEPTH) {
      warnings.push(`Độ sâu lồng thẻ vượt quá giới hạn ${MAX_DEPTH} cấp.`);
      continue;
    }

    const selfClosing = VOID_TAGS.has(tag) || rawAttrs.trim().endsWith("/");
    const attrs = parseAttributes(rawAttrs, warnings);
    const el: SafeHtmlNode = { kind: "element", tag, attrs, children: [] };
    stack[stack.length - 1].children!.push(el);
    allNodesFlat.push(el);
    if (!selfClosing) {
      stack.push(el);
    }
  }

  return {
    nodes: root.children ?? [],
    warnings: [...new Set(warnings)],
    hadBlockedContent,
    allNodesFlat,
  };
}

function getTextContent(node: SafeHtmlNode): string {
  if (node.kind === "text") return node.text ?? "";
  return (node.children ?? []).map(getTextContent).join("").replace(/\s+/g, " ").trim();
}

function normalizeVi(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

function collectElements(nodes: SafeHtmlNode[], predicate: (n: SafeHtmlNode) => boolean): SafeHtmlNode[] {
  const out: SafeHtmlNode[] = [];
  const walk = (list: SafeHtmlNode[]) => {
    for (const n of list) {
      if (n.kind === "element") {
        if (predicate(n)) out.push(n);
        if (n.children) walk(n.children);
      }
    }
  };
  walk(nodes);
  return out;
}

function isDescendant(parent: SafeHtmlNode, target: SafeHtmlNode): boolean {
  if (parent === target) return true;
  for (const child of parent.children ?? []) {
    if (isDescendant(child, target)) return true;
  }
  return false;
}

export function evaluateWeb101(
  htmlSource: string,
  focusExplanation = "",
): { evaluation: EvaluationSummary; parsed: ParsedHtmlResult } {
  const parsed = parseSafeHtml(htmlSource);
  const { nodes, warnings } = parsed;

  const mains = collectElements(nodes, (n) => n.tag === "main");
  const mainNode = mains.length === 1 ? mains[0] : null;
  const mainScope = mainNode ? [mainNode] : nodes;

  const h1sInMain = mainNode ? collectElements([mainNode], (n) => n.tag === "h1") : [];
  const allH1s = collectElements(nodes, (n) => n.tag === "h1");
  const h2sInMain = collectElements(mainScope, (n) => n.tag === "h2");
  const scheduleSection =
    collectElements(mainScope, (n) => {
      if (n.tag !== "section") return false;
      const txt = normalizeVi(getTextContent(n));
      return txt.includes("lich hoc") || txt.includes("thu bay");
    })[0] ?? null;

  // Detect fake styled heading on div/p/span when h1 is missing
  const hasStyledFakeHeading =
    allH1s.length === 0 &&
    collectElements(nodes, (n) => {
      if (!n.tag || !["div", "p", "span"].includes(n.tag)) return false;
      const st = (n.attrs?.style ?? "").toLowerCase();
      const cls = (n.attrs?.class ?? "").toLowerCase();
      return st.includes("font-size") || cls.includes("text-2xl") || cls.includes("text-3xl") || cls.includes("heading");
    }).length > 0;

  // Step 1: Exactly one <main> wrapping the main content (20 pts, mandatory)
  const mainHasContent =
    mainNode !== null &&
    getTextContent(mainNode).length >= 20 &&
    (scheduleSection ? isDescendant(mainNode, scheduleSection) : true);
  const step1Passed = mains.length === 1 && mainHasContent;
  const step1: CriterionResult = {
    id: "main-region",
    label: "1. Có đúng một phần tử <main> bao quanh nội dung chính",
    passed: step1Passed,
    mandatory: true,
    points: step1Passed ? 20 : 0,
    maxPoints: 20,
    feedback: step1Passed
      ? "Đạt: Trang có đúng một vùng nội dung chính <main> bao trọn bài giới thiệu và mục Lịch học."
      : mains.length === 0
        ? "Chưa đạt: Chưa tìm thấy thẻ <main>. Hãy đổi thẻ <div> bao ngoài cùng thành <main> để trình duyệt nhận ra vùng nội dung chính."
        : mains.length > 1
          ? `Chưa đạt: Đang có ${mains.length} thẻ <main>. Mỗi trang chỉ nên có đúng 1 <main> chính.`
          : "Chưa đạt: Thẻ <main> cần bao trọn cả tiêu đề, giới thiệu và mục <section> Lịch học.",
  };

  // Step 2: Exactly one <h1> inside <main> before schedule <h2> (20 pts, mandatory)
  const flatMainOrder = mainNode ? collectElements([mainNode], () => true) : [];
  const h1Node = h1sInMain.length === 1 ? h1sInMain[0] : null;
  const h1Text = h1Node ? getTextContent(h1Node) : "";
  const scheduleH2 =
    h2sInMain.find((h) => normalizeVi(getTextContent(h)).includes("lich hoc")) ?? h2sInMain[0] ?? null;
  const h1BeforeH2 =
    h1Node !== null &&
    (scheduleH2 === null || flatMainOrder.indexOf(h1Node) < flatMainOrder.indexOf(scheduleH2));
  const step2Passed = h1Node !== null && h1Text.length >= 3 && h1BeforeH2;

  let step2Feedback = "Đạt: Đã có đúng một tiêu đề chính <h1> trong <main> đặt trước mục Lịch học.";
  if (!step2Passed) {
    if (hasStyledFakeHeading) {
      step2Feedback =
        "Chữ đã to hơn. Trình đọc màn hình vẫn chưa tìm thấy tiêu đề chính. Xem lại phần tử mang vai trò tiêu đề (<h1>).";
    } else if (allH1s.length === 0) {
      step2Feedback =
        "Chưa đạt: Chưa có thẻ <h1> cho tên lớp (“Web cho người mới”). Hãy thay <div> tên lớp thành <h1>.";
    } else if (h1sInMain.length === 0) {
      step2Feedback = "Chưa đạt: Thẻ <h1> cần nằm bên trong <main>.";
    } else if (h1sInMain.length > 1) {
      step2Feedback = `Chưa đạt: Đang có ${h1sInMain.length} thẻ <h1> trong <main>. Chỉ giữ đúng 1 tiêu đề chính <h1>.`;
    } else if (!h1BeforeH2) {
      step2Feedback = "Chưa đạt: Tiêu đề chính <h1> cần nằm trước <h2> Lịch học.";
    } else {
      step2Feedback = "Chưa đạt: Nội dung bên trong <h1> đang trống hoặc quá ngắn.";
    }
  }
  const step2: CriterionResult = {
    id: "h1-heading",
    label: "2. Một tiêu đề chính <h1> trong <main> nằm trước <h2> Lịch học",
    passed: step2Passed,
    mandatory: true,
    points: step2Passed ? 20 : 0,
    maxPoints: 20,
    feedback: step2Feedback,
  };

  // Step 3: Dedicated intro <p> inside <main> outside schedule <section> (15 pts)
  const introParagraphs = collectElements(mainScope, (n) => {
    if (n.tag !== "p") return false;
    if (scheduleSection && isDescendant(scheduleSection, n)) return false;
    return getTextContent(n).length >= 8;
  });
  const step3Passed = mainNode !== null && introParagraphs.length >= 1;
  const step3: CriterionResult = {
    id: "intro-paragraph",
    label: "3. Đoạn giới thiệu lớp được đánh dấu bằng thẻ <p> riêng",
    passed: step3Passed,
    mandatory: false,
    points: step3Passed ? 15 : 0,
    maxPoints: 15,
    feedback: step3Passed
      ? "Đạt: Đã có đoạn văn giới thiệu riêng bằng thẻ <p> nằm ngoài mục Lịch học."
      : "Chưa đạt: Hãy chuyển dòng giới thiệu lớp (“Mỗi tuần chúng ta cùng làm một trang nhỏ.”) từ <div> sang thẻ <p> bên trong <main>.",
  };

  // Step 4: Internal link <a> pointing uniquely to schedule <section> or its <h2> (30 pts, mandatory)
  const anchors = collectElements(mainScope, (n) => n.tag === "a");
  const allIdElements = collectElements(nodes, (n) => Boolean(n.attrs?.id));
  const idCounts = new Map<string, SafeHtmlNode[]>();
  for (const el of allIdElements) {
    const idVal = el.attrs?.id ?? "";
    if (!idVal) continue;
    const list = idCounts.get(idVal) ?? [];
    list.push(el);
    idCounts.set(idVal, list);
  }

  let step4Passed = false;
  let step4Feedback =
    "Chưa đạt: Chưa tìm thấy thẻ liên kết <a href=\"#...\"> trỏ tới mục Lịch học. Hãy đổi <span>Xem lịch học</span> thành thẻ <a>.";
  let step4Highlight: string | undefined;

  if (anchors.length > 0) {
    // Prefer an anchor that mentions schedule or has an internal #href
    const candidate =
      anchors.find((a) => normalizeVi(getTextContent(a)).includes("lich")) ?? anchors[0];
    const linkText = getTextContent(candidate);
    const ariaName = candidate.attrs?.["aria-label"] ?? "";
    const readableName = (linkText || ariaName).trim();
    const href = candidate.attrs?.href ?? "";

    if (!readableName) {
      step4Feedback = "Chưa đạt: Thẻ <a> chưa có tên đọc được (ví dụ “Xem lịch học”).";
      step4Highlight = "<a> thiếu văn bản liên kết";
    } else if (!href.startsWith("#") || href === "#") {
      step4Feedback =
        "Chưa đạt: Thuộc tính href cần là liên kết nội bộ bắt đầu bằng một dấu # (ví dụ href=\"#lich-hoc\").";
      step4Highlight = `href="${href}"`;
    } else if (href.startsWith("##")) {
      step4Feedback =
        "Chưa đạt: Có hai dấu # trong href. Chỉ dùng một dấu # rồi viết đúng tên id của phần Lịch học.";
      step4Highlight = `href="${href}"`;
    } else {
      const targetId = href.slice(1);
      const matches = idCounts.get(targetId) ?? [];
      const badHashIdMatches = idCounts.get(`#${targetId}`) ?? [];

      if (badHashIdMatches.length > 0) {
        step4Feedback = `Chưa đạt: Trong thuộc tính id không viết dấu #. Hãy đổi id="#${targetId}" thành id="${targetId}".`;
        step4Highlight = `id="#${targetId}"`;
      } else if (matches.length === 0) {
        step4Feedback = `Chưa đạt: Chưa tìm thấy đích cho href="${href}". Hãy so phần sau dấu # với thuộc tính id của phần Lịch học.`;
        step4Highlight = `href="${href}"`;
      } else if (matches.length > 1) {
        step4Feedback = `Chưa đạt: Tìm thấy ${matches.length} phần tử cùng dùng id="${targetId}". Mỗi id trên trang phải là duy nhất.`;
        step4Highlight = `id="${targetId}" (trùng ${matches.length} lần)`;
      } else {
        const target = matches[0];
        const pointsToSchedule =
          (scheduleSection !== null &&
            (target === scheduleSection ||
              (target.tag === "h2" && isDescendant(scheduleSection, target)))) ||
          normalizeVi(getTextContent(target)).includes("lich hoc");

        if (!pointsToSchedule) {
          step4Feedback = `Chưa đạt: Liên kết href="${href}" có đích nhưng đích đó chưa phải mục Lịch học (<section> hoặc <h2> Lịch học).`;
          step4Highlight = `href="${href}"`;
        } else {
          step4Passed = true;
          step4Feedback = `Đạt: Liên kết “${readableName}” trỏ duy nhất tới đích id="${targetId}" của mục Lịch học.`;
        }
      }
    }
  }

  const step4: CriterionResult = {
    id: "internal-anchor",
    label: "4. Liên kết <a> có tên đọc được và href nội bộ trỏ duy nhất tới Lịch học",
    passed: step4Passed,
    mandatory: true,
    points: step4Passed ? 30 : 0,
    maxPoints: 30,
    feedback: step4Feedback,
    highlight: step4Highlight,
  };

  // Step 5: Focus explanation (15 pts — local practice feedback, marked clearly for manual/M2 review)
  const cleanExplanation = focusExplanation.trim();
  const normExp = normalizeVi(cleanExplanation);
  const mentionsFocusConcept =
    cleanExplanation.length >= 20 &&
    (normExp.includes("focus") ||
      normExp.includes("tab") ||
      normExp.includes("enter") ||
      normExp.includes("ban phim") ||
      normExp.includes("lich") ||
      normExp.includes("nhay"));
  const step5Passed = step4Passed && mentionsFocusConcept;
  const step5: CriterionResult = {
    id: "keyboard-check",
    label: "5. Kiểm tra cấu trúc liên kết & giải thích di chuyển focus bằng bàn phím",
    passed: step5Passed,
    mandatory: false,
    points: step5Passed ? 15 : 0,
    maxPoints: 15,
    pendingManualReview: true,
    feedback: step5Passed
      ? "Đã ghi nhận cấu trúc liên kết dùng được bằng bàn phím và câu giải thích của bạn (M1 chấm luyện tập cục bộ; đánh giá hành vi chính thức áp dụng từ M2/M3)."
      : !step4Passed
        ? "Hãy hoàn thành liên kết nội bộ ở tiêu chí 4 trước, sau đó thử bấm Tab/Enter và mô tả ngắn điều xảy ra."
        : "Hãy viết ít nhất 1 câu (≥ 20 ký tự) giải thích điều gì xảy ra khi bấm Tab vào liên kết và nhấn Enter.",
  };

  const criteria = [step1, step2, step3, step4, step5];
  const score = criteria.reduce((sum, c) => sum + c.points, 0);
  const mandatoryPassed = criteria.filter((c) => c.mandatory).every((c) => c.passed);
  const passed = mandatoryPassed && score >= 80 && !parsed.hadBlockedContent;

  const summary = parsed.hadBlockedContent
    ? "Phát hiện thẻ không an toàn đã bị chặn. Hãy gỡ các thẻ bị cảnh báo rồi kiểm tra lại."
    : passed
      ? `Đạt mức luyện tập (${score}/100)! Toàn bộ tiêu chí bắt buộc đều hợp lệ.`
      : `Chưa đạt (${score}/100). Hãy xem từng tiêu chí màu đỏ bên dưới để biết chính xác vị trí cần sửa.`;

  return {
    parsed,
    evaluation: {
      roomId: "WEB1-01",
      passed,
      score,
      maxScore: 100,
      mandatoryPassed,
      criteria,
      warnings,
      summary,
      evaluatedAt: new Date().toISOString(),
      mode: "local_practice",
    },
  };
}
