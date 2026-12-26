"use client";

import * as React from "react";
import { CheckCircle2, Code2, ExternalLink, RotateCcw, Smartphone, XCircle } from "lucide-react";
import {
  STARTER_BROKEN_CSS,
  evaluateCssOverflowFix,
  type CssOverflowCheckResult,
} from "@/lib/academy/deep-labs";

function buildSandboxedCardDoc(css: string, properLabel: boolean): string {
  const safeCss = css.replace(/<\/style/gi, "");
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 12px; font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; }
  .promo-card { border-radius: 14px; border: 1px solid #334155; background: #1e293b; }
  .promo-btn { background: #0891b2; color: #fff; border: 0; border-radius: 10px; padding: 10px 16px; font-weight: 700; }
  .promo-input { border-radius: 10px; border: 1px solid #64748b; background: #0f172a; color: #fff; padding: 10px 12px; }
  ${safeCss}
</style>
</head>
<body>
  <article class="promo-card">
    <div>
      <h2 style="margin:0 0 6px;font-size:18px">Đăng ký lớp CSS Thực hành</h2>
      <p style="margin:0;font-size:13px;color:#cbd5e1">Không tràn ngang trên 360px, 768px và 1366px.</p>
    </div>
    <form style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
      ${properLabel ? '<label for="email-demo" style="font-size:12px;font-weight:700">Email nhận lịch:</label>' : ""}
      <input id="email-demo" class="promo-input" type="email" placeholder="ten@example.com" />
      <button type="button" class="promo-btn">Đăng ký</button>
    </form>
  </article>
</body>
</html>`;
}

export function CssOverflowLab() {
  const [css, setCss] = React.useState(STARTER_BROKEN_CSS);
  const [properLabel, setProperLabel] = React.useState(false);
  const [explanation, setExplanation] = React.useState("");
  const [compareBefore, setCompareBefore] = React.useState(false);
  const [result, setResult] = React.useState<CssOverflowCheckResult | null>(null);

  const previewCss = compareBefore ? STARTER_BROKEN_CSS : css;
  const srcDoc = React.useMemo(
    () => buildSandboxedCardDoc(previewCss, compareBefore ? false : properLabel),
    [previewCss, compareBefore, properLabel],
  );

  const runCheck = () => {
    setResult(evaluateCssOverflowFix(css, properLabel, explanation));
  };

  return (
    <section
      data-testid="css-overflow-lab"
      className="space-y-4 rounded-3xl border-2 border-teal-500/40 bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase text-teal-700 dark:text-teal-300">
            <Code2 className="h-4 w-4" aria-hidden="true" />
            Khoa Công nghệ Web · Lab 5 · Sửa thẻ CSS bị tràn ngang (Sandbox cô lập)
          </p>
          <h2 className="mt-1 text-xl font-extrabold">
            Sửa lỗi tràn ngang trên 360px / 768px / 1366px, Focus bàn phím &amp; Nhãn Form
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Mã CSS chạy trong <code>&lt;iframe sandbox=&quot;&quot;&gt;</code> cô lập hoàn toàn (không <code>allow-scripts</code>, không <code>eval</code> trong ứng dụng chính).
          </p>
        </div>

        <button
          type="button"
          aria-pressed={compareBefore}
          onClick={() => setCompareBefore((v) => !v)}
          className="rounded-xl border px-3 py-1.5 text-xs font-bold hover:bg-accent"
        >
          {compareBefore ? "Đang xem TRƯỚC (lỗi)" : "So sánh TRƯỚC / SAU"}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Editor */}
        <div className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="font-bold">Chỉnh sửa CSS cho .promo-card &amp; .promo-input:</span>
            <textarea
              data-testid="css-lab-editor"
              rows={10}
              value={css}
              onChange={(e) => {
                setCss(e.target.value);
                setResult(null);
              }}
              className="academy-code-editor w-full rounded-2xl border p-3"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 font-semibold">
            <input
              type="checkbox"
              checked={properLabel}
              onChange={(e) => {
                setProperLabel(e.target.checked);
                setResult(null);
              }}
              className="h-4 w-4 accent-teal-600"
            />
            Gắn nhãn chuẩn WAI <code>&lt;label for=&quot;email-demo&quot;&gt;</code> cho ô nhập liệu
          </label>

          <input
            type="text"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Giải thích ngắn cách kiểm scrollWidth <= clientWidth trên 360px..."
            className="w-full rounded-xl border bg-background px-3 py-2"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="css-lab-check-btn"
              onClick={runCheck}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-teal-600 px-5 font-extrabold text-white hover:bg-teal-700"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Kiểm tra 3 viewport &amp; Chấm điểm
            </button>
            <button
              type="button"
              onClick={() => {
                setCss(STARTER_BROKEN_CSS);
                setProperLabel(false);
                setResult(null);
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-3.5 font-bold hover:bg-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Đặt lại lỗi ban đầu
            </button>
          </div>
        </div>

        {/* Isolated Sandbox Preview at 360px + 768px */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-bold">
              <Smartphone className="h-4 w-4 text-teal-600" aria-hidden="true" />
              Khung cô lập 360px ({compareBefore ? "TRƯỚC" : "SAU"})
            </p>
            <div className="overflow-x-auto rounded-2xl border bg-slate-950 p-2">
              <iframe
                title="Xem trước CSS cô lập 360px"
                sandbox=""
                srcDoc={srcDoc}
                style={{ width: "360px", height: "210px" }}
                className="mx-auto block rounded-xl border border-slate-700 bg-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
            {(result?.viewports ?? [
              { width: 360, overflows: true, cardWidthPx: 680 },
              { width: 768, overflows: false, cardWidthPx: 680 },
              { width: 1366, overflows: false, cardWidthPx: 680 },
            ]).map((v) => (
              <div
                key={v.width}
                className={`rounded-xl border p-2.5 ${
                  v.overflows
                    ? "border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                    : "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                <span className="block font-bold">{v.width}px</span>
                <span>{v.overflows ? "TRÀN NGANG" : "scrollWidth OK"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {result ? (
        <div
          role="status"
          className={`space-y-2 rounded-2xl border-2 p-4 text-xs ${
            result.grade.passed
              ? "border-emerald-500/50 bg-emerald-500/10"
              : "border-amber-500/50 bg-amber-500/10"
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-extrabold">
            {result.grade.passed ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <XCircle className="h-4 w-4 text-amber-600" />
            )}
            Điểm Lab CSS: {result.grade.score}/100 ({result.grade.passed ? "ĐẠT" : "CHƯA ĐẠT"})
          </p>
          {result.grade.rubric.map((r) => (
            <p key={r.id}>
              <strong>
                {r.passed ? "✓" : "✕"} {r.labelVi} ({r.points}/{r.maxPoints}):
              </strong>{" "}
              {r.feedbackVi}
            </p>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-4 text-[11px] font-semibold text-muted-foreground">
        <a
          href="https://developer.mozilla.org/en-US/docs/Learn_web_development"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 underline"
        >
          MDN Learn Web Development (kiểm tra 26/12/2026) <ExternalLink className="h-3 w-3" />
        </a>
        <a
          href="https://www.w3.org/WAI/tutorials/forms/labels/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 underline"
        >
          WAI Forms Labels Tutorial (kiểm tra 26/12/2026) <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </section>
  );
}
