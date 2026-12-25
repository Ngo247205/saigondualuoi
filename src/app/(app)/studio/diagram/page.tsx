"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import catalog from "@/lib/diagram-index.json";
import { Download, Sparkles, ArrowLeft } from "lucide-react";
const root =
  "https://github.com/cathrynlavery/diagram-design/blob/aadb0331b392a43329d6bae45f5976e22a519a24/skills/diagram-design/references/";
const style =
  "rounded-xl border bg-background px-3 py-2 text-sm font-bold hover:border-cyan-500";
const samples = [
  ["Quy trình", "Nhận sự kiện → Đối chiếu → Phân loại → Phản hồi"],
  ["Cây phân cấp", "Academy: An ninh mạng, Làm game, Tiếng Anh, Quảng cáo"],
  ["Chu trình", "Lập kế hoạch → Thử nghiệm → Đánh giá → Cải tiến"],
  [
    "Dòng thời gian",
    "08:00 Nhận tin → 08:30 Phân tích → 09:15 Khắc phục → 10:00 Xác nhận",
  ],
  ["Kiến trúc tầng", "Trình duyệt → Dịch vụ web → Kho dữ liệu"],
];
type LocalModel = {
  availability: () => Promise<string>;
  create: () => Promise<{
    prompt: (message: string) => Promise<string>;
    destroy: () => void;
  }>;
};
export default function Diagram() {
  const [text, set] = useState(samples[0][1]),
    [layout, pick] = useState(0),
    [dark, theme] = useState(true),
    [msg, note] = useState(""),
    [busy, wait] = useState(false),
    [filter, search] = useState("");
  const image = useRef<SVGSVGElement>(null);
  const labels = text
    .split(
      /\s*(?:\n|→|->|=>|;|,|:(?=\s)|\s+(?:rồi|sau đó|tiếp đến|then|followed by)\s+)\s*/iu,
    )
    .map((x) => x.trim())
    .filter(Boolean);
  const error =
    labels.length < 2
      ? "Nhập ít nhất 2 ý, ngăn cách bằng → hoặc xuống dòng."
      : labels.length > 8
        ? "Tối đa 8 ý trong một sơ đồ."
        : labels.some((l) => Array.from(l).length > 38)
          ? "Mỗi nhãn tối đa 38 ký tự. Hãy tách ý dài."
          : "";
  const nodes = labels.slice(0, 8);
  const n = nodes.length;
  const bg = dark ? "#081724" : "#faf8f1",
    ink = dark ? "#ecf8ff" : "#142b30",
    accent = dark ? "#54e5cb" : "#026754";
  const height =
    layout === 2 ? 700 : layout === 1 ? Math.max(300, 100 * n) : 108 * n + 52;
  const width = layout === 2 ? 1000 : layout === 1 ? 700 : 560;
  const pos = nodes.map((label, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2;
    if (layout === 2) return [500 + 330 * Math.cos(a), 350 + 275 * Math.sin(a)];
    if (layout === 1) return i ? [510, 100 * i] : [175, height / 2];
    return [layout === 3 ? 310 : 280, 80 + 108 * i];
  });
  async function summarize() {
    const api = (window as Window & { LanguageModel?: LocalModel })
      .LanguageModel;
    wait(true);
    try {
      if (!api || (await api.availability()) !== "available") {
        note(
          "Chưa có AI trên thiết bị. Dùng dấu →, dấu phẩy hoặc xuống dòng để vẽ trực tiếp.",
        );
        return;
      }
      const session = await api.create();
      try {
        const reply = await session.prompt(
          "Return 2 to 8 short labels in the original language, each under 38 characters, one per line, no formatting. Summarize this process: " +
            text,
        );
        if (reply.trim()) {
          set(reply.trim().slice(0, 700));
          note("Đã tách ý bằng AI trên thiết bị. Xem lại trước khi tải.");
        }
      } finally {
        session.destroy();
      }
    } catch {
      note("Trình duyệt chưa xử lý được mô tả này. Hãy nhập từng ý.");
    } finally {
      wait(false);
    }
  }
  async function download(png: boolean) {
    if (!image.current || error) return;
    const xml = new XMLSerializer().serializeToString(image.current);
    const url = URL.createObjectURL(
      new Blob([xml], { type: "image/svg+xml;charset=utf-8" }),
    );
    try {
      const a = document.createElement("a");
      a.download = "academy-diagram." + (png ? "png" : "svg");
      a.href = url;
      if (png) {
        const img = new Image();
        img.src = url;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = width * 2;
        canvas.height = height * 2;
        canvas
          .getContext("2d")!
          .drawImage(img, 0, 0, canvas.width, canvas.height);
        a.href = canvas.toDataURL();
      }
      a.click();
    } catch {
      note("Chưa xuất được ảnh. Thử định dạng SVG.");
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
  }
  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-20">
      <Link href="/studio" className="inline-flex items-center gap-2 font-bold">
        <ArrowLeft size={18} /> Slide & Word
      </Link>
      <h1 className="text-3xl font-black">Diagram Design</h1>
      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="space-y-4 rounded-3xl border bg-card p-5">
          <p className="font-bold">Chọn bố cục</p>
          <div className="flex flex-wrap gap-2">
            {samples.map(([name], i) => (
              <button
                key={name}
                aria-pressed={layout === i}
                onClick={() => pick(i)}
                className={
                  style + " aria-pressed:bg-cyan-700 aria-pressed:text-white"
                }
              >
                {name}
              </button>
            ))}
          </div>
          <label className="block text-sm font-bold">
            Nhập các ý hoặc mô tả quy trình
            <textarea
              disabled={busy}
              rows={5}
              maxLength={700}
              className="mt-2 w-full rounded-xl border bg-background p-3 font-normal"
              value={text}
              onChange={(e) => {
                set(e.target.value);
                note("");
              }}
            />
          </label>
          <p className="text-xs text-muted-foreground">
            Phân cách bằng →, “rồi” hoặc xuống dòng. Tối đa 8 ý.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              disabled={busy}
              className={style}
              onClick={() => set(samples[layout][1])}
            >
              Nạp ví dụ
            </button>
            <button
              disabled={busy}
              className={style + " inline-flex items-center gap-1"}
              onClick={summarize}
            >
              <Sparkles size={16} />
              {busy ? "Đang tách…" : "AI trên máy"}
            </button>
          </div>
          <p role="status" className="text-sm">
            {msg || error}
          </p>
          <div className="flex gap-2">
            {["SVG", "PNG"].map((t) => (
              <button
                key={t}
                disabled={!!error}
                className="flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
                onClick={() => download(t === "PNG")}
              >
                <Download size={16} />
                {t}
              </button>
            ))}
          </div>
        </section>
        <div
          className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-3xl border p-4 pt-14"
          style={{ background: bg }}
        >
          <button
            className={style + " absolute right-4 top-4"}
            onClick={() => theme(!dark)}
          >
            {dark ? "Nền sáng" : "Nền tối"}
          </button>
          {error ? (
            <p style={{ color: ink }}>{error}</p>
          ) : (
            <svg
              ref={image}
              aria-label="Sơ đồ xem trước"
              xmlns="http://www.w3.org/2000/svg"
              width={width}
              height={height}
              viewBox={"0 0 " + width + " " + height}
              style={{ width: "100%", height: "auto", maxHeight: 560 }}
              fontFamily="Arial,sans-serif"
            >
              <rect width={width} height={height} fill={bg} />
              {pos.map(([x, y], i) => {
                if (!i && layout !== 2) return null;
                const [a, b] = pos[layout === 1 ? 0 : (i + n - 1) % n];
                return (
                  <path
                    key={i}
                    d={
                      layout === 3
                        ? "M100 " + b + "V" + y
                        : layout === 1
                          ? "M" + a + " " + b + "H340V" + y + "H" + x
                          : "M" + a + " " + b + "L" + x + " " + y
                    }
                    fill="none"
                    stroke={accent}
                    strokeWidth="2.5"
                  />
                );
              })}
              {nodes.map((name, i) => {
                const [x, y] = pos[i];
                const lines =
                  name.length > 20
                    ? [
                        name.slice(0, Math.max(18, name.lastIndexOf(" ", 21))),
                        name.slice(Math.max(18, name.lastIndexOf(" ", 21))),
                      ]
                    : [name];
                return (
                  <g key={i}>
                    {layout === 3 && (
                      <circle cx={100} cy={y} r="8" fill={accent} />
                    )}
                    <rect
                      x={x - 146}
                      y={y - 38}
                      width={292}
                      height={76}
                      rx={layout === 4 ? 3 : 14}
                      fill={bg}
                      stroke={accent}
                      strokeWidth="2"
                    />
                    <text x={x - 130} y={y + 5} fill={accent} fontSize="14">
                      0{i + 1}
                    </text>
                    {lines.map((l, j) => (
                      <text
                        key={j}
                        x={x + 13}
                        y={y + (lines.length === 1 ? 6 : j * 22 - 5)}
                        textAnchor="middle"
                        fill={ink}
                        fontWeight="bold"
                        fontSize={l.length > 16 ? 15 : 18}
                        textLength={l.length > 16 ? 206 : undefined}
                        lengthAdjust="spacingAndGlyphs"
                      >
                        {l.trim()}
                      </text>
                    ))}
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>
      <details className="rounded-2xl border bg-card p-4">
        <summary className="cursor-pointer font-bold">
          {catalog.length} kiểu tham khảo · cathrynlavery/diagram-design
        </summary>
        <p className="my-3 text-sm">
          5 bố cục có thể vẽ trực tiếp. Chọn tài liệu GitHub bên dưới để xem
          hướng dẫn từng kiểu.{" "}
          <a href="/diagram-design-LICENSE.txt" className="underline">
            MIT
          </a>
        </p>
        <input
          className={style}
          value={filter}
          onChange={(e) => search(e.target.value)}
          aria-label="Tìm kiểu"
          placeholder="Flowchart, timeline…"
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {catalog
            .filter(([name]) =>
              name.toLowerCase().includes(filter.toLowerCase()),
            )
            .map(([name, file]) => (
              <a
                key={file}
                className={style}
                href={root + file}
                target="_blank"
                rel="noreferrer"
              >
                {name} ↗
              </a>
            ))}
        </div>
      </details>
    </div>
  );
}
