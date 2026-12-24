import { createSlideScene, parseComparisonSides, parseTableData } from "@/lib/studio-layout";
import { getStudioTheme, projectSchema, type StudioProject } from "@/lib/studio-model";
import { loadPowerPointRuntime } from "@/lib/studio-pptx-runtime";

export function sanitizeStudioFilename(name: string, ext: "pptx" | "docx" | "json"): string {
  const cleaned = name
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.+$/, "");
  const base = (cleaned || "Tai lieu saigondualuoi").slice(0, 80);
  return `${base}.${ext}`;
}

export async function exportStudioPowerPoint(input: StudioProject): Promise<Blob> {
  const project = projectSchema.parse(input);
  const PptxGenJS = await loadPowerPointRuntime();
  const pptx = new PptxGenJS();

  pptx.layout = "LAYOUT_WIDE";
  pptx.author = project.author;
  pptx.subject = project.name;
  pptx.title = project.name;
  pptx.company = "saigondualuoi Studio";
  pptx.theme = { headFontFace: project.font, bodyFontFace: project.font };

  const visibleSlides = project.slides.filter((slide) => !slide.hidden);
  if (visibleSlides.length === 0) {
    throw new Error("Tất cả các slide đang bị ẩn. Hãy hiện ít nhất một slide trước khi xuất PowerPoint.");
  }

  for (const [index, slide] of visibleSlides.entries()) {
    const scene = createSlideScene(project, slide, index);
    if (scene.warnings.length > 0) {
      throw new Error(`Slide ${index + 1}: ${scene.warnings[0]}`);
    }

    const page = pptx.addSlide();
    page.background = { color: scene.background };

    for (const node of scene.nodes) {
      const box = { x: node.x / 96, y: node.y / 96, w: node.w / 96, h: node.h / 96 };

      if (node.kind === "shape") {
        const shapeType = node.ellipse
          ? pptx.ShapeType.ellipse
          : node.radius && node.radius > 0
            ? pptx.ShapeType.roundRect
            : pptx.ShapeType.rect;

        const line = node.strokeColor
          ? { color: node.strokeColor, pt: Math.max(0.75, (node.strokeWidth ?? 1) * 0.75) }
          : { color: node.color, transparency: 100 };

        page.addShape(shapeType, {
          ...box,
          line,
          fill: { color: node.color, transparency: Math.round(100 * (1 - (node.opacity ?? 1))) },
          ...(node.radius && !node.ellipse ? { rectRadius: Math.min(0.35, node.radius / 96) } : {}),
        });
      } else if (node.kind === "image") {
        page.addImage({
          data: await cropStudioImage(node.data, node.w, node.h),
          ...box,
        });
      } else if (node.kind === "table") {
        const colW = Array.from({ length: node.headers.length }, () => box.w / Math.max(1, node.headers.length));
        const rowH = box.h / Math.max(1, 1 + node.rows.length);
        const tableRows = [
          node.headers.map((header) => ({
            text: header,
            options: {
              bold: true,
              color: node.headerColor,
              fill: { color: node.headerBg },
              fontFace: node.font,
              fontSize: node.fontSize * 0.75,
              valign: "middle" as const,
            },
          })),
          ...node.rows.map((row, rowIdx) =>
            row.map((cell) => ({
              text: cell,
              options: {
                bold: false,
                color: node.ink,
                fill: { color: rowIdx % 2 === 0 ? node.rowBg : node.stripeBg },
                fontFace: node.font,
                fontSize: node.fontSize * 0.75,
                valign: "middle" as const,
              },
            })),
          ),
        ];
        page.addTable(tableRows, {
          x: box.x,
          y: box.y,
          w: box.w,
          colW,
          rowH,
          border: { type: "solid", pt: 0.75, color: node.borderColor },
          margin: [0.06, 0.1, 0.06, 0.1],
        });
      } else {
        page.addText(node.lines.join("\n"), {
          ...box,
          fontFace: node.font,
          fontSize: node.size * 0.75,
          bold: node.bold,
          color: node.color,
          align: node.align ?? "left",
          margin: 0,
          breakLine: false,
          valign: "top",
          lineSpacingMultiple: 1.04,
          paraSpaceAfter: 0,
          transparency: 0,
          lang: "vi-VN",
        });
      }
    }

    if (slide.notes.trim()) {
      page.addNotes(slide.notes.trim());
    }
  }

  const data = await pptx.write({ outputType: "arraybuffer", compression: true });
  return new Blob([data as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  });
}

async function resolveImageBytesForWord(
  imageSrc: string,
): Promise<{ bytes: Uint8Array; type: "png" | "jpg"; width: number; height: number }> {
  const dimensions = await getImageDimensions(imageSrc);
  const width = Math.min(560, dimensions.width);
  const height = (width * dimensions.height) / Math.max(1, dimensions.width);
  const scale = Math.min(1, 500 / Math.max(1, height));

  if (imageSrc.startsWith("data:")) {
    const base64 = imageSrc.split(",")[1] ?? "";
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    return {
      bytes,
      type: imageSrc.startsWith("data:image/png") ? "png" : "jpg",
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
    };
  }

  // Safe local project photo path (e.g. /photos/watch.jpg)
  const response = await fetch(imageSrc);
  if (!response.ok) throw new Error("Không tải được ảnh đi kèm trong tài liệu.");
  const buffer = await response.arrayBuffer();
  const contentType = response.headers.get("content-type") ?? "";
  return {
    bytes: new Uint8Array(buffer),
    type: contentType.includes("png") || imageSrc.toLowerCase().endsWith(".png") ? "png" : "jpg",
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export async function exportStudioWord(input: StudioProject): Promise<Blob> {
  const project = projectSchema.parse(input);
  const theme = getStudioTheme(project.themeId);
  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    HeadingLevel,
    Header,
    Footer,
    PageNumber,
    AlignmentType,
    ImageRun,
    BorderStyle,
    Table,
    TableRow,
    TableCell,
    WidthType,
    ShadingType,
  } = await import("docx");

  const visiblePages = project.slides.filter((slide) => !slide.hidden);
  if (visiblePages.length === 0) {
    throw new Error("Tất cả các trang đang bị ẩn. Hãy hiện ít nhất một trang trước khi xuất Word.");
  }

  const children: Array<InstanceType<typeof Paragraph> | InstanceType<typeof Table>> = [];
  const cover = visiblePages[0];

  children.push(
    new Paragraph({
      text: cover.title || project.name,
      heading: HeadingLevel.TITLE,
      spacing: { after: 200 },
      keepNext: true,
    }),
  );

  if (cover.subtitle) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: cover.subtitle, color: "5A6272", size: 24 })],
        spacing: { after: 220 },
      }),
    );
  }

  if (project.author) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Tác giả / Đơn vị: ${project.author}`, italics: true, color: "666D7C", size: 22 })],
        spacing: { after: 280 },
      }),
    );
  }

  for (const [index, page] of visiblePages.entries()) {
    // Speaker notes are intentionally excluded from Word body.
    if (index > 0) {
      children.push(
        new Paragraph({
          text: page.title || `Mục ${index}`,
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 300, after: 120 },
          keepNext: true,
        }),
      );
      if (page.subtitle) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: page.subtitle, italics: true, color: "5E6676", size: 22 })],
            spacing: { after: 140 },
          }),
        );
      }
    }

    const lines = page.body
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (page.layout === "table" && lines.length > 0) {
      const tableData = parseTableData(page.body);
      const wordRows = [
        new TableRow({
          tableHeader: true,
          children: tableData.headers.map(
            (cellText) =>
              new TableCell({
                shading: { type: ShadingType.CLEAR, fill: theme.accent },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: cellText, bold: true, color: "FFFFFF", size: 22 })],
                    spacing: { before: 80, after: 80 },
                  }),
                ],
              }),
          ),
        }),
        ...tableData.rows.map(
          (row, rowIdx) =>
            new TableRow({
              children: row.map(
                (cellText) =>
                  new TableCell({
                    shading: rowIdx % 2 === 1 ? { type: ShadingType.CLEAR, fill: theme.bg } : undefined,
                    children: [
                      new Paragraph({
                        text: cellText,
                        spacing: { before: 70, after: 70 },
                      }),
                    ],
                  }),
              ),
            }),
        ),
      ];
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: wordRows,
        }),
      );
      children.push(new Paragraph({ text: "", spacing: { after: 120 } }));
    } else if (page.layout === "comparison" && lines.length > 0) {
      const [leftSide, rightSide] = parseComparisonSides(page.body);
      for (const side of [leftSide, rightSide]) {
        children.push(
          new Paragraph({
            text: side.heading,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 160, after: 80 },
            keepNext: true,
          }),
        );
        for (const item of side.items) {
          children.push(
            new Paragraph({
              text: item,
              bullet: { level: 0 },
              spacing: { after: 100, line: 288 },
            }),
          );
        }
      }
    } else if (page.layout === "quote" && lines.length > 0) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `“${lines.join(" ")}”`, italics: true, color: theme.ink, size: 26 })],
          indent: { left: 420, right: 240 },
          border: {
            left: { color: theme.accent, space: 12, style: BorderStyle.SINGLE, size: 18 },
          },
          spacing: { before: 160, after: 180, line: 300 },
        }),
      );
    } else if ((page.layout === "process" || page.layout === "timeline") && lines.length > 0) {
      lines.forEach((line, stepIdx) => {
        const prefix = page.layout === "process" ? `Bước ${stepIdx + 1}: ` : `${stepIdx + 1}. `;
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: prefix, bold: true, color: theme.accent }),
              new TextRun({ text: line }),
            ],
            spacing: { after: 120, line: 288 },
          }),
        );
      });
    } else if ((page.layout === "bullets" || page.layout === "toc") && lines.length > 0) {
      for (const line of lines) {
        children.push(
          new Paragraph({
            text: line,
            bullet: { level: 0 },
            spacing: { after: 100, line: 288 },
          }),
        );
      }
    } else {
      for (const line of lines) {
        children.push(
          new Paragraph({
            text: line,
            spacing: { after: 120, line: 288 },
          }),
        );
      }
    }

    if (page.image) {
      const resolved = await resolveImageBytesForWord(page.image);
      children.push(
        new Paragraph({
          children: [
            new ImageRun({
              type: resolved.type,
              data: resolved.bytes,
              transformation: { width: resolved.width, height: resolved.height },
              altText: {
                name: page.title || "Anh minh hoa",
                title: page.title || "Ảnh minh họa",
                description: "Ảnh trong tài liệu saigondualuoi Studio",
              },
            }),
          ],
          spacing: { before: 120, after: 180 },
        }),
      );
    }
  }

  const doc = new Document({
    creator: project.author || "saigondualuoi Studio",
    title: project.name,
    description: "Tài liệu tạo từ saigondualuoi Studio",
    styles: {
      default: {
        document: {
          run: { font: project.font, size: 24, color: theme.ink },
          paragraph: { spacing: { line: 288, after: 120 } },
        },
      },
      paragraphStyles: [
        {
          id: "Title",
          name: "Title",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: project.font, size: 38, bold: true, color: theme.ink },
        },
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: project.font, size: 30, bold: true, color: theme.accent },
          paragraph: { keepNext: true },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: project.font, size: 26, bold: true, color: theme.ink },
          paragraph: { keepNext: true },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [new TextRun({ text: project.name, size: 18, color: "737582" })],
                spacing: { after: 80 },
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({ text: "Trang ", size: 18, color: "737582" }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "737582" }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

function getImageDimensions(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error("Không đọc được ảnh trong tài liệu."));
    image.src = src;
  });
}

export function downloadStudioBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

async function cropStudioImage(src: string, width: number, height: number): Promise<string> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không đọc được ảnh trong slide."));
    img.src = src;
  });

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * 1.5));
  canvas.height = Math.max(1, Math.round(height * 1.5));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không mở được bộ xử lý ảnh.");

  const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
  ctx.drawImage(
    image,
    (canvas.width - image.naturalWidth * scale) / 2,
    (canvas.height - image.naturalHeight * scale) / 2,
    image.naturalWidth * scale,
    image.naturalHeight * scale,
  );
  // Keep transparent uploads intact and avoid embedding multi-megabyte PNGs for stock photos.
  return /^\/photos\/.+\.jpe?g$/i.test(src) ? canvas.toDataURL("image/jpeg", 0.93) : canvas.toDataURL("image/png");
}
