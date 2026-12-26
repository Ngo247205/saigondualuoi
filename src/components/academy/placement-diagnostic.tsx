"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { PLACEMENT_QUESTIONS } from "@/lib/academy/taxonomy";

export function PlacementDiagnostic() {
  const [open, setOpen] = React.useState(false);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [submitted, setSubmitted] = React.useState(false);

  const answeredCount = Object.keys(answers).length;
  const results = PLACEMENT_QUESTIONS.map((q) => {
    const picked = answers[q.id];
    const opt = q.options.find((o) => o.id === picked);
    return { q, correct: Boolean(opt?.isCorrect), picked };
  });
  const correctCount = results.filter((r) => r.correct).length;
  const missing = results.filter((r) => !r.correct);

  return (
    <section className="academy-glass-panel rounded-3xl border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Kiểm tra đầu vào nhanh (5 câu · 2 phút)
          </p>
          <h2 className="text-lg font-extrabold">
            Xác định đúng cấp độ (Cấp 0 → 4) &amp; kỹ năng cần ôn lại
          </h2>
          <p className="text-xs text-muted-foreground">
            Trả lời nhanh 5 tình huống cốt lõi về Web, JavaScript, Bảo mật, SRE và AI — hệ thống gợi ý đúng phòng cần học lại nếu thiếu.
          </p>
        </div>

        <button
          type="button"
          aria-expanded={open}
          data-testid="toggle-placement-btn"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-cyan-600 px-4 text-xs font-extrabold text-white hover:bg-cyan-700"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {open ? "Thu gọn bài kiểm tra" : "Làm kiểm tra đầu vào"}
        </button>
      </div>

      {open ? (
        <div className="mt-5 space-y-4 border-t pt-4">
          {PLACEMENT_QUESTIONS.map((q, idx) => {
            const picked = answers[q.id];
            return (
              <fieldset key={q.id} className="space-y-2 rounded-2xl border bg-background/70 p-4">
                <legend className="text-sm font-bold">
                  Câu {idx + 1}/5 · {q.promptVi}
                </legend>
                <div className="grid gap-2">
                  {q.options.map((opt) => {
                    const selected = picked === opt.id;
                    const tone =
                      submitted && selected
                        ? opt.isCorrect
                          ? "border-emerald-500 bg-emerald-500/15"
                          : "border-rose-500 bg-rose-500/10"
                        : selected
                          ? "border-cyan-500 bg-cyan-500/10"
                          : "hover:bg-accent/50";
                    return (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs font-medium transition-colors ${tone}`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={opt.id}
                          checked={selected}
                          onChange={() => {
                            setSubmitted(false);
                            setAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                          }}
                          className="mt-0.5 accent-cyan-600"
                        />
                        <span>{opt.labelVi}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold hover:bg-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Làm lại
            </button>

            <button
              type="button"
              disabled={answeredCount < PLACEMENT_QUESTIONS.length}
              onClick={() => setSubmitted(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-cyan-600 px-5 text-xs font-extrabold text-white hover:bg-cyan-700 disabled:opacity-45"
            >
              Chấm đầu vào ({answeredCount}/{PLACEMENT_QUESTIONS.length})
            </button>
          </div>

          {submitted ? (
            <div
              role="status"
              className="space-y-3 rounded-2xl border border-cyan-500/40 bg-cyan-500/10 p-4 text-xs"
            >
              <p className="text-sm font-extrabold">
                Kết quả đầu vào: {correctCount}/{PLACEMENT_QUESTIONS.length} · Gợi ý bắt đầu từ{" "}
                <span className="text-cyan-700 dark:text-cyan-300">
                  {correctCount >= 4
                    ? "Cấp 3 (Xử lý tình huống có dữ liệu nhiễu)"
                    : correctCount >= 2
                      ? "Cấp 1–2 (Thực hành theo mẫu & tự xây)"
                      : "Cấp 0 (Nhập môn có hướng dẫn đầy đủ)"}
                </span>
              </p>

              {missing.length === 0 ? (
                <p className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Bạn nắm chắc cả 5 kỹ năng nền. Có thể vào thẳng các lab chuyên sâu Cấp 3–4!
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-200">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Kỹ năng cần học lại trước ({missing.length}):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {missing.map(({ q }) => (
                      <Link
                        key={q.id}
                        href={q.remediateHref}
                        className="inline-flex items-center gap-1.5 rounded-xl border bg-background px-3 py-2 font-bold hover:border-cyan-500"
                      >
                        Ôn {q.remediateCourseCode}: {q.skillLabelVi}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
