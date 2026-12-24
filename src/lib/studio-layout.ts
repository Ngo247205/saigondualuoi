import { getStudioTheme, type StudioProject, type StudioSlide } from "@/lib/studio-model";

export type SceneNode =
  | {
      kind: "shape";
      x: number;
      y: number;
      w: number;
      h: number;
      color: string;
      ellipse?: boolean;
      opacity?: number;
      radius?: number;
      strokeColor?: string;
      strokeWidth?: number;
    }
  | {
      kind: "text";
      x: number;
      y: number;
      w: number;
      h: number;
      size: number;
      color: string;
      bold: boolean;
      lines: string[];
      font: string;
      align?: "left" | "center" | "right";
    }
  | {
      kind: "image";
      x: number;
      y: number;
      w: number;
      h: number;
      data: string;
    }
  | {
      kind: "table";
      x: number;
      y: number;
      w: number;
      h: number;
      headers: string[];
      rows: string[][];
      headerBg: string;
      headerColor: string;
      rowBg: string;
      stripeBg: string;
      borderColor: string;
      ink: string;
      font: string;
      fontSize: number;
    };

export interface SlideScene {
  background: string;
  nodes: SceneNode[];
  warnings: string[];
}

export interface ComparisonSide {
  heading: string;
  items: string[];
}

export interface ParsedTableData {
  headers: string[];
  rows: string[][];
}

export function parseTableData(body: string): ParsedTableData {
  const lines = body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^\|?[-:\s|]+\|?$/.test(line));

  if (lines.length === 0) {
    return {
      headers: ["Hạng mục", "Phụ trách", "Trạng thái"],
      rows: [
        ["Khảo sát nhu cầu", "Nhóm sản phẩm", "Hoàn thành"],
        ["Triển khai bản thử", "Nhóm kỹ thuật", "Đang thực hiện"],
      ],
    };
  }

  const splitRow = (line: string): string[] => {
    const trimmed = line.replace(/^\|/, "").replace(/\|$/, "");
    if (trimmed.includes("|")) return trimmed.split("|").map((cell) => cell.trim());
    if (trimmed.includes("\t")) return trimmed.split("\t").map((cell) => cell.trim());
    if (trimmed.includes(":")) {
      const idx = trimmed.indexOf(":");
      return [trimmed.slice(0, idx).trim(), trimmed.slice(idx + 1).trim()];
    }
    return [trimmed];
  };

  const parsedRows = lines.map(splitRow);
  const colCount = Math.max(2, Math.min(5, Math.max(...parsedRows.map((r) => r.length))));
  const normalize = (cells: string[]) =>
    Array.from({ length: colCount }, (_, i) => cells[i] ?? "");

  const headers = normalize(parsedRows[0]);
  const dataRows = parsedRows.slice(1).map(normalize);
  return {
    headers,
    rows: dataRows.length ? dataRows : [Array.from({ length: colCount }, () => "—")],
  };
}

function mixHex(hexA: string, hexB: string, ratio: number): string {
  const a = parseInt(hexA, 16);
  const b = parseInt(hexB, 16);
  const r = Math.round(((a >> 16) & 255) * (1 - ratio) + ((b >> 16) & 255) * ratio);
  const g = Math.round(((a >> 8) & 255) * (1 - ratio) + ((b >> 8) & 255) * ratio);
  const bl = Math.round((a & 255) * (1 - ratio) + (b & 255) * ratio);
  return [r, g, bl].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function charWidth(char: string, size: number): number {
  if (/[\s.,:;!|'ijlItf]/.test(char)) return size * 0.3;
  if (/[MW@#%&]/.test(char)) return size * 0.88;
  if (/[A-ZĐĂÂÊÔƠƯ]/.test(char)) return size * 0.68;
  return size * 0.56;
}

export function wrapStudioText(text: string, width: number, size: number): string[] {
  const safeWidth = Math.max(size * 2, width);
  return text.split("\n").flatMap((paragraph) => {
    if (!paragraph.trim()) return [""];
    const lines: string[] = [];
    let line = "";
    let length = 0;
    for (const word of paragraph.trim().split(/\s+/)) {
      const wordWidth = [...word].reduce((sum, char) => sum + charWidth(char, size), 0);
      if (length + wordWidth + (line ? size * 0.3 : 0) > safeWidth && line) {
        lines.push(line);
        line = "";
        length = 0;
      }
      for (const char of (line ? " " : "") + word) {
        const delta = charWidth(char, size);
        if (length + delta > safeWidth && line) {
          lines.push(line);
          line = "";
          length = 0;
        }
        line += char;
        length += delta;
      }
    }
    if (line) lines.push(line);
    return lines;
  });
}

export function parseComparisonSides(body: string): [ComparisonSide, ComparisonSide] {
  const raw = body.trim();
  if (!raw) {
    return [
      { heading: "Phương án A", items: ["Điểm nổi bật thứ nhất", "Điều kiện áp dụng"] },
      { heading: "Phương án B", items: ["Điểm nổi bật thứ hai", "Khác biệt chính"] },
    ];
  }

  // Split by explicit divider line `---` or double newline
  let chunks: string[] = [];
  if (/\n\s*---+\s*\n/.test(raw)) {
    chunks = raw.split(/\n\s*---+\s*\n/).map((part) => part.trim()).filter(Boolean);
  } else if (raw.includes("\n\n")) {
    chunks = raw.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  }

  if (chunks.length >= 2) {
    const leftLines = chunks[0].split("\n").map((l) => l.trim()).filter(Boolean);
    const rightLines = chunks.slice(1).join("\n").split("\n").map((l) => l.trim()).filter(Boolean);
    const toSide = (lines: string[], fallbackHeading: string): ComparisonSide => {
      if (lines.length >= 2 && lines[0].length <= 42) {
        return { heading: lines[0].replace(/:$/, ""), items: lines.slice(1) };
      }
      if (lines.length === 1 && lines[0].includes(":")) {
        const idx = lines[0].indexOf(":");
        const head = lines[0].slice(0, idx).trim();
        const rest = lines[0].slice(idx + 1).trim();
        if (head && rest) return { heading: head, items: [rest] };
      }
      return { heading: fallbackHeading, items: lines };
    };
    return [toSide(leftLines, "Nhóm 1"), toSide(rightLines, "Nhóm 2")];
  }

  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  const middle = Math.max(1, Math.ceil(lines.length / 2));
  const left = lines.slice(0, middle);
  const right = lines.slice(middle);
  return [
    { heading: "Phương diện A", items: left },
    { heading: "Phương diện B", items: right.length ? right : ["Bổ sung nội dung đối chiếu"] },
  ];
}

// The gallery, presentation mode and native PowerPoint export share this geometry.
function editorialScene(project: StudioProject, slide: StudioSlide, index: number): SlideScene | null {
  const { style, font, author, name } = project;
  const { layout, image, title, body, subtitle } = slide;
  const theme = getStudioTheme(project.themeId);
  const night = style === "press" || style === "cinema";
  const paper = night ? theme.dark : theme.bg;
  const ink = night ? "FFFFFF" : theme.ink;
  const accent = night ? mixHex(theme.accent, "FFFFFF", 0.67) : mixHex(theme.accent, theme.ink, 0.32);
  const scene: SlideScene = { background: paper, nodes: [], warnings: [] };
  const page = String(index + 1).padStart(2, "0");
  const photo = (x: number, y: number, w: number, h: number) => {
    if (image) scene.nodes.push({ kind: "image", x, y, w, h, data: image });
  };
  const rule = (x: number, y: number, w: number, color = accent) => {
    scene.nodes.push({ kind: "shape", x, y, w, h: 2, color });
  };
  const wash = () => {
    photo(0, 0, 1280, 720);
    if (image) scene.nodes.push({ kind: "shape", x: 0, y: 0, w: 1280, h: 720, color: "080C14", opacity: 0.47 });
  };
  // Leave room for differences between browser and Office font metrics.
  const type = (
    value: string, x: number, y: number, w: number, h: number, preferred: number,
    color = ink, align: "left" | "center" | "right" = "left",
    face: string = font, bold = false, vertical: "top" | "middle" | "bottom" = "top",
  ) => {
    if (!value.trim()) return;
    let size = preferred;
    const min = Math.min(18, preferred);
    const fit = face === "Verdana" || bold ? 0.88 : 0.93;
    let lines = wrapStudioText(value, w * fit, size);
    while (lines.length * size * 1.24 > h && size > min) {
      size -= 1;
      lines = wrapStudioText(value, w * fit, size);
    }
    const height = lines.length * size * 1.24;
    if (height > h + 1) scene.warnings.push(`“${value.slice(0, 32)}…” quá dài. Hãy tách nội dung sang trang khác.`);
    const offset = vertical === "top" ? 0 : Math.max(0, h - height) / (vertical === "middle" ? 2 : 1);
    scene.nodes.push({ kind: "text", x, y: y + offset, w, h: h - offset, size, lines, color, align, font: face, bold });
  };
  const heavy = font !== "Georgia" && font !== "Times New Roman";
  const signature = (color: string) => {
    type(name.toLocaleUpperCase("vi"), 64, 40, 760, 48, 17, color, "left", "Arial", true);
    type(author, 850, 40, 366, 48, 17, color, "right", "Arial");
  };

  if (layout === "cover" || layout === "closing") {
    const caption = [subtitle, body].filter(Boolean).join("\n");
    if (style === "cinema" || !image) {
      if (style === "cinema") wash();
      signature(ink);
      type(title, 66, 148, 1148, caption ? 290 : 418, 114, ink, "center", font, heavy, "middle");
      if (caption) {
        rule(594, 462, 92, ink);
        type(caption, 138, 505, 1004, 145, 29, ink, "center", "Arial");
      }
    } else if (style === "poster") {
      signature(ink);
      type(title, 60, 94, 1160, 151, 112, ink, "left", font, heavy, "middle");
      photo(0, 262, 1280, 328);
      type(caption, 64, 607, 1152, 91, 28, ink, "left", "Arial", false, "middle");
    } else {
      const leftImage = style === "press";
      const x = leftImage ? 697 : 67;
      const w = leftImage ? 528 : 550;
      if (leftImage) photo(0, 0, 626, 720);
      else photo(651, 47, 578, 626);
      type(name.toLocaleUpperCase("vi"), x, 59, w, 58, 17, accent, "left", "Arial", true);
      rule(x, 129, w);
      type(title, x, 149, w, 284, 94, ink, "left", font, heavy, "middle");
      type(caption, x, 464, w, 124, 26, ink, "left", "Arial");
      type(author, x, 620, w, 62, 19, accent, "left", "Arial");
    }
    return scene;
  }

  if (layout === "quote") {
    if (image) wash();
    const color = image ? "FFFFFF" : ink;
    type(title, 81, 73, 1118, 86, 26, color, "left", "Arial", true);
    type(body, 80, 184, 1120, 351, 71, color, "left", font, false, "middle");
    rule(83, 578, 86, color);
    type(subtitle, 83, 610, 1014, 77, 23, color, "left", "Arial");
    type(page, 1121, 610, 79, 40, 21, color, "right", "Arial");
    return scene;
  }

  if (layout === "image" && image) {
    const onLeft = index % 2 === 0;
    const x = onLeft ? 717 : 65;
    photo(onLeft ? 0 : 627, 0, 653, 720);
    type(page, x, 52, 95, 55, 32, accent);
    rule(x + 95, 74, 402);
    type(title, x, 136, 500, 190, 55, ink, "left", font, heavy, "middle");
    type([subtitle, body].filter(Boolean).join("\n"), x, 361, 500, 284, 27, ink, "left", "Arial");
    return scene;
  }

  const lines = body.split("\n").map((line) => line.trim()).filter(Boolean);
  if ((layout === "process" || layout === "toc" || layout === "bullets") && lines.length >= 2 && lines.length <= 4) {
    const across = layout === "process";
    type(name.toLocaleUpperCase("vi"), 64, 45, 1040, 45, 17, accent, "left", "Arial", true);
    type(page, 1100, 42, 116, 44, 21, accent, "right", "Arial");
    type(title, 62, 107, across ? 1150 : 441, across ? 112 : 292, 65, ink, "left", font, heavy);
    type(subtitle, 64, across ? 228 : 432, across ? 1152 : 414, across ? 80 : 184, 22, ink, "left", "Arial");
    lines.forEach((line, i) => {
      const width = 1180 / lines.length;
      const row = 544 / lines.length;
      const x = across ? 64 + i * width : 555;
      const y = across ? 330 : 114 + i * row;
      rule(x, y, across ? width - 36 : 660);
      type(String(i + 1).padStart(2, "0"), x, y + 22, 139, 114, across ? 78 : 33, accent);
      if (across) type(line, x, y + 146, width - 37, 193, 29, ink, "left", "Arial");
      else type(line, x + 88, y + 24, 567, row - 38, 28, ink, "left", "Arial");
    });
    return scene;
  }
  return null;
}

export function createSlideScene(project: StudioProject, slide: StudioSlide, index: number): SlideScene {
  if (["cinema", "press", "poster", "folio"].includes(project.style)) {
    const spread = editorialScene(project, slide, index);
    if (spread) return spread;
  }
  const theme = getStudioTheme(project.themeId);
  const style = project.style;
  const dark = style === "bold";

  const bg =
    dark
      ? theme.dark
      : style === "executive" || style === "modern"
        ? "FFFFFF"
        : style === "editorial"
          ? mixHex(theme.bg, "FFFFFF", 0.35)
          : theme.bg;

  const scene: SlideScene = { background: bg, nodes: [], warnings: [] };
  const ink = dark ? "F8FAFC" : theme.ink;
  const muted = dark ? "C7CEE0" : "5D6475";
  const surface = dark ? mixHex(theme.dark, "FFFFFF", 0.1) : theme.soft;
  const cardBg = dark ? mixHex(theme.dark, "FFFFFF", 0.13) : style === "executive" ? theme.bg : "FFFFFF";
  const borderCol = dark ? mixHex(theme.dark, "FFFFFF", 0.22) : mixHex(theme.soft, theme.ink, 0.14);

  const shape = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    opts?: { ellipse?: boolean; radius?: number; strokeColor?: string; strokeWidth?: number },
  ) => {
    scene.nodes.push({
      kind: "shape",
      x,
      y,
      w,
      h,
      color,
      ellipse: opts?.ellipse,
      radius: opts?.radius,
      strokeColor: opts?.strokeColor,
      strokeWidth: opts?.strokeWidth,
    });
  };

  const text = (
    value: string,
    x: number,
    y: number,
    w: number,
    h: number,
    size: number,
    color = ink,
    bold = false,
    align: "left" | "center" | "right" = "left",
  ) => {
    if (!value) return;
    const lines = wrapStudioText(value, w, size);
    if (lines.length * size * 1.24 > h + 4) {
      scene.warnings.push(`“${value.slice(0, 32)}…” quá dài cho bố cục hiện tại.`);
    }
    scene.nodes.push({ kind: "text", x, y, w, h, size, color, bold, lines, font: project.font, align });
  };

  const image = (x: number, y: number, w: number, h: number) => {
    if (slide.image) {
      scene.nodes.push({ kind: "image", x, y, w, h, data: slide.image });
    } else {
      shape(x, y, w, h, surface, { radius: style === "modern" || style === "creative" ? 16 : 6 });
      shape(x + w * 0.14, y + h * 0.16, w * 0.56, h * 0.5, theme.accent, { ellipse: true });
      shape(x + w * 0.34, y + h * 0.36, w * 0.48, h * 0.38, dark ? mixHex(theme.dark, "FFFFFF", 0.24) : theme.dark, {
        radius: 10,
      });
      text("Thêm ảnh minh họa", x + 32, y + h * 0.78, w - 64, 52, 22, dark ? "FFFFFF" : theme.ink, true, "center");
    }
  };

  // --- COVER & CLOSING SLIDES ---
  if (slide.layout === "cover" || slide.layout === "closing") {
    const isClosing = slide.layout === "closing";

    if (style === "executive") {
      shape(0, 0, 1280, 130, theme.dark);
      shape(0, 130, 1280, 8, theme.accent);
      shape(72, 185, 84, 6, theme.accent);
      text(project.name, 72, 50, 900, 42, 20, "E4E8F4", true);
      text(slide.title, 72, 218, 1080, 230, 56, theme.ink, true);
      text(slide.subtitle, 72, 468, 960, 110, 24, muted);
      if (slide.image) image(870, 190, 340, 410);
      shape(0, 650, 1280, 70, theme.bg);
      text(project.author || project.name, 72, 672, 850, 32, 17, muted);
      return scene;
    }

    if (style === "modern") {
      shape(0, 0, 36, 720, theme.accent);
      shape(90, 110, 1100, 490, theme.bg, { radius: 22, strokeColor: borderCol, strokeWidth: 1.5 });
      if (slide.image) {
        image(750, 145, 405, 420);
        text(slide.title, 132, 175, 580, 230, 52, theme.ink, true);
        text(slide.subtitle, 132, 425, 575, 115, 22, muted);
      } else {
        shape(132, 160, 74, 8, theme.accent, { radius: 4 });
        text(slide.title, 132, 195, 980, 230, 58, theme.ink, true);
        text(slide.subtitle, 132, 445, 880, 110, 24, muted);
      }
      text(project.author, 94, 646, 850, 32, 18, muted);
      return scene;
    }

    if (style === "creative") {
      shape(910, -70, 430, 430, theme.soft, { ellipse: true });
      shape(1010, 420, 340, 340, theme.accent, { ellipse: true });
      shape(72, 92, 150, 34, theme.accent, { radius: 17 });
      text(isClosing ? "TỔNG KẾT" : "TRÌNH BÀY", 84, 99, 126, 24, 14, "FFFFFF", true, "center");
      if (slide.image) {
        image(775, 120, 435, 470);
        text(slide.title, 72, 165, 665, 240, 54, ink, true);
        text(slide.subtitle, 72, 430, 640, 120, 23, muted);
      } else {
        text(slide.title, 72, 165, 880, 250, 62, ink, true);
        text(slide.subtitle, 72, 440, 820, 115, 25, muted);
      }
      text(project.author, 72, 645, 760, 32, 18, muted);
      return scene;
    }

    if (style === "visual") {
      image(0, 0, 1280, 430);
      shape(0, 430, 1280, 290, theme.dark);
      shape(72, 464, 72, 6, theme.accent);
      text(slide.title, 72, 488, 1130, 115, 44, "FFFFFF", true);
      text(slide.subtitle, 72, 608, 1080, 62, 21, "D5DBE8");
      text(project.author, 72, 676, 800, 28, 16, "A8B2C8");
      return scene;
    }

    if (style === "split" || Boolean(slide.image)) {
      image(745, 0, 535, 720);
      shape(68, 116, 68, 7, theme.accent);
      text(slide.title, 68, 154, 630, 255, 56, ink, true);
      text(slide.subtitle, 68, 432, 610, 120, 24, muted);
      text(project.author, 68, 648, 610, 32, 18, muted);
      return scene;
    }

    if (style === "editorial") {
      shape(68, 86, 1144, 3, theme.accent);
      shape(68, 96, 1144, 1, borderCol);
      text(slide.title, 68, 168, 1100, 255, 66, ink, true);
      text(slide.subtitle, 70, 448, 860, 110, 25, muted);
      shape(68, 604, 240, 7, theme.accent);
      text(project.author, 70, 642, 850, 32, 18, muted);
      return scene;
    }

    // minimal or bold
    shape(950, 75, 250, 250, surface, { ellipse: true });
    shape(1030, 155, 130, 130, theme.accent, { ellipse: true });
    shape(78, 125, 84, 7, theme.accent);
    text(slide.title, 78, 165, 855, 260, 62, ink, true);
    text(slide.subtitle, 80, 448, 840, 115, 25, muted);
    shape(80, 604, 145, 7, theme.accent);
    text(project.author, 80, 646, 850, 32, 18, muted);
    return scene;
  }

  // --- CONTENT SLIDE CHROME BY STYLE ---
  let contentTop = slide.subtitle ? 248 : 202;
  let leftX = 64;
  let contentW = 1152;

  if (style === "executive") {
    shape(0, 0, 1280, 134, theme.dark);
    shape(0, 134, 1280, 6, theme.accent);
    text(slide.title, 64, 20, 1120, 100, 36, "FFFFFF", true);
    if (slide.subtitle) {
      text(slide.subtitle, 64, 154, 1120, 46, 20, muted);
      contentTop = 216;
    } else {
      contentTop = 172;
    }
  } else if (style === "modern") {
    shape(0, 0, 22, 720, theme.accent);
    leftX = 68;
    contentW = 1144;
    shape(leftX, 46, 48, 6, theme.accent, { radius: 3 });
    text(slide.title, leftX, 66, 1120, 96, 40, ink, true);
    if (slide.subtitle) text(slide.subtitle, leftX, 166, 1110, 48, 20, muted);
    contentTop = slide.subtitle ? 232 : 186;
  } else if (style === "editorial") {
    shape(64, 48, 1152, 2, theme.accent);
    text(slide.title, 64, 68, 1140, 98, 42, ink, true);
    if (slide.subtitle) text(slide.subtitle, 64, 168, 1120, 48, 20, muted);
    shape(64, slide.subtitle ? 222 : 178, 1152, 1, borderCol);
    contentTop = slide.subtitle ? 244 : 200;
  } else if (style === "creative") {
    shape(1140, -40, 180, 180, surface, { ellipse: true });
    shape(64, 48, 64, 8, theme.accent, { radius: 4 });
    text(slide.title, 64, 70, 1050, 98, 42, ink, true);
    if (slide.subtitle) text(slide.subtitle, 64, 170, 1040, 48, 20, muted);
    contentTop = slide.subtitle ? 236 : 192;
  } else {
    shape(64, 48, 54, 7, theme.accent);
    text(slide.title, 64, 72, 1140, 98, 42, ink, true);
    if (slide.subtitle) text(slide.subtitle, 64, 172, 1120, 48, 20, muted);
    contentTop = slide.subtitle ? 238 : 192;
  }

  const bottomLimit = 632;
  const availH = bottomLimit - contentTop;
  const items = slide.body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  // --- LAYOUT-SPECIFIC BODY RENDERING ---
  if (slide.layout === "toc") {
    const list = items.length ? items : ["Phần 1", "Phần 2", "Phần 3"];
    if (list.length > 8) {
      scene.warnings.push("Mục lục chứa tối đa 8 mục. Hãy gộp nhóm hoặc tách trang.");
    }
    const capped = list.slice(0, 8);
    const twoCols = capped.length > 4;
    const rows = twoCols ? Math.ceil(capped.length / 2) : capped.length;
    const colW = twoCols ? (contentW - 36) / 2 : contentW;
    const rowH = Math.min(92, availH / Math.max(1, rows));

    capped.forEach((item, idx) => {
      const col = twoCols ? Math.floor(idx / rows) : 0;
      const row = twoCols ? idx % rows : idx;
      const x = leftX + col * (colW + 36);
      const y = contentTop + row * rowH;
      shape(x, y + 4, colW, rowH - 14, cardBg, {
        radius: 10,
        strokeColor: borderCol,
        strokeWidth: 1.2,
      });
      shape(x + 16, y + 16, 44, 44, theme.accent, { radius: 8 });
      text(String(idx + 1).padStart(2, "0"), x + 16, y + 24, 44, 32, 20, "FFFFFF", true, "center");
      text(item, x + 76, y + 20, colW - 94, rowH - 28, 23, ink, true);
    });
  } else if (slide.layout === "columns") {
    const middle = Math.ceil(items.length / 2);
    const columns = [items.slice(0, middle), items.slice(middle)];
    const colW = (contentW - 32) / 2;
    columns.forEach((list, column) => {
      const x = leftX + column * (colW + 32);
      shape(x, contentTop, colW, availH, cardBg, {
        radius: style === "modern" || style === "creative" ? 14 : 6,
        strokeColor: borderCol,
        strokeWidth: 1.2,
      });
      shape(x, contentTop, colW, 7, theme.accent);
      text(list.join("\n\n"), x + 28, contentTop + 28, colW - 56, availH - 48, 25, ink);
    });
  } else if (slide.layout === "comparison") {
    const [leftSide, rightSide] = parseComparisonSides(slide.body);
    const colW = (contentW - 36) / 2;
    const sides = [
      { side: leftSide, barColor: theme.accent },
      { side: rightSide, barColor: dark ? mixHex(theme.accent, "FFFFFF", 0.28) : theme.dark },
    ];
    sides.forEach(({ side, barColor }, colIdx) => {
      const x = leftX + colIdx * (colW + 36);
      shape(x, contentTop, colW, availH, cardBg, {
        radius: 12,
        strokeColor: borderCol,
        strokeWidth: 1.4,
      });
      shape(x, contentTop, colW, 60, barColor, { radius: 10 });
      text(side.heading, x + 24, contentTop + 14, colW - 48, 38, 24, "FFFFFF", true);
      const formatted = side.items.map((item) => `• ${item}`).join("\n\n");
      text(formatted, x + 24, contentTop + 78, colW - 48, availH - 96, 23, ink);
    });
  } else if (slide.layout === "process") {
    const list = items.length ? items : ["Bước 1: Chuẩn bị", "Bước 2: Triển khai", "Bước 3: Đánh giá"];
    if (list.length > 4) {
      scene.warnings.push("Bố cục Quy trình hiển thị tối đa 4 bước mỗi slide. Hãy tách thêm slide.");
    }
    const capped = list.slice(0, 4);
    const gap = 22;
    const cardW = (contentW - gap * (capped.length - 1)) / capped.length;
    capped.forEach((step, idx) => {
      const x = leftX + idx * (cardW + gap);
      shape(x, contentTop + 10, cardW, availH - 18, cardBg, {
        radius: 14,
        strokeColor: borderCol,
        strokeWidth: 1.4,
      });
      shape(x + 22, contentTop + 32, 88, 34, theme.accent, { radius: 17 });
      text(`BƯỚC ${idx + 1}`, x + 22, contentTop + 39, 88, 24, 14, "FFFFFF", true, "center");
      text(step, x + 22, contentTop + 86, cardW - 44, availH - 116, 23, ink, false);
    });
  } else if (slide.layout === "timeline") {
    const list = items.length ? items : ["Mốc khởi đầu", "Giai đoạn triển khai", "Hoàn thiện"];
    if (list.length > 5) {
      scene.warnings.push("Lộ trình chỉ chứa tối đa 5 mốc. Hãy tách thành slide mới.");
    }
    const capped = list.slice(0, 5);
    const stepW = contentW / capped.length;
    shape(leftX + 32, contentTop + 68, contentW - 64, 4, theme.accent);
    capped.forEach((item, position) => {
      const x = leftX + position * stepW;
      shape(x + 12, contentTop + 38, 60, 60, theme.accent, { ellipse: true });
      text(String(position + 1), x + 12, contentTop + 52, 60, 34, 24, "FFFFFF", true, "center");
      shape(x + 6, contentTop + 122, stepW - 18, availH - 134, cardBg, {
        radius: 10,
        strokeColor: borderCol,
        strokeWidth: 1,
      });
      text(item, x + 20, contentTop + 138, stepW - 46, availH - 166, 22, ink, false);
    });
  } else if (slide.layout === "table") {
    const parsed = parseTableData(slide.body);
    if (parsed.rows.length > 6) {
      scene.warnings.push("Bảng trên slide hiển thị tối đa 6 dòng dữ liệu. Hãy tách bớt sang slide mới.");
    }
    const cappedRows = parsed.rows.slice(0, 6);
    const totalRows = 1 + cappedRows.length;
    const rowH = Math.min(72, availH / Math.max(2, totalRows));
    const tableH = rowH * totalRows;
    const colW = contentW / parsed.headers.length;
    const fontSize = parsed.headers.length >= 4 ? 17 : 19;

    for (const row of [parsed.headers, ...cappedRows]) {
      for (const cell of row) {
        if (wrapStudioText(cell, colW - 24, fontSize).length * fontSize * 1.2 > rowH - 10) {
          scene.warnings.push(`Ô bảng “${cell.slice(0, 24)}…” quá dài cho chiều cao dòng.`);
          break;
        }
      }
      if (scene.warnings.length > 0) break;
    }

    scene.nodes.push({
      kind: "table",
      x: leftX,
      y: contentTop + 6,
      w: contentW,
      h: tableH,
      headers: parsed.headers,
      rows: cappedRows,
      headerBg: theme.accent,
      headerColor: "FFFFFF",
      rowBg: cardBg,
      stripeBg: dark ? mixHex(theme.dark, "FFFFFF", 0.08) : theme.bg,
      borderColor: borderCol,
      ink,
      font: project.font,
      fontSize,
    });
  } else if (slide.layout === "quote") {
    shape(leftX, contentTop + 10, contentW, availH - 20, surface, { radius: 16 });
    shape(leftX, contentTop + 10, 12, availH - 20, theme.accent, { radius: 6 });
    text("“", leftX + 44, contentTop + 10, 96, 138, 104, theme.accent, true);
    text(slide.body || "Điền thông điệp trọng tâm bạn muốn người xem ghi nhớ.", leftX + 124, contentTop + 52, contentW - 170, availH - 96, 36, ink, true);
  } else if (slide.layout === "image") {
    const imgW = style === "visual" ? 590 : 520;
    const textW = contentW - imgW - 38;
    image(leftX + textW + 38, contentTop, imgW, availH);
    if (style === "modern" || style === "executive") {
      shape(leftX, contentTop, textW, availH, cardBg, {
        radius: 12,
        strokeColor: borderCol,
        strokeWidth: 1.2,
      });
      text(slide.body, leftX + 24, contentTop + 24, textW - 48, availH - 48, 25, ink);
    } else {
      text(slide.body, leftX, contentTop + 8, textW, availH - 16, 26, ink);
    }
  } else {
    // bullets
    if (items.length > 6) {
      scene.warnings.push("Bố cục này chỉ chứa tối đa 6 ý. Hãy tách nội dung thành nhiều slide.");
    }
    const capped = items.slice(0, 6);
    const gap = Math.min(82, availH / Math.max(1, capped.length));
    capped.forEach((item, position) => {
      const y = contentTop + position * gap;
      if (style === "modern" || style === "creative") {
        shape(leftX, y, contentW, gap - 10, cardBg, {
          radius: 10,
          strokeColor: borderCol,
          strokeWidth: 1,
        });
        shape(leftX + 18, y + Math.min(22, (gap - 20) / 2), 10, 10, theme.accent, { ellipse: true });
        text(item, leftX + 42, y + 12, contentW - 60, gap - 22, 24, ink);
      } else {
        shape(leftX + 4, y + 12, 10, 10, theme.accent, { ellipse: true });
        text(item, leftX + 34, y, contentW - 42, gap - 8, 26, ink);
      }
    });
  }

  // --- FOOTER ---
  shape(leftX, 650, contentW, 1, borderCol);
  text(project.name, leftX, 662, 980, 26, 15, muted);
  text(String(index + 1).padStart(2, "0"), 1152, 658, 64, 30, 18, theme.accent, true, "right");
  return scene;
}

export function validateProjectScenes(project: StudioProject): Array<{ index: number; warnings: string[] }> {
  return project.slides
    .map((slide, index) => ({
      index,
      warnings: slide.hidden ? [] : createSlideScene(project, slide, index).warnings,
    }))
    .filter((entry) => entry.warnings.length > 0);
}
