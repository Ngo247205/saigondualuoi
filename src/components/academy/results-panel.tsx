"use client";

import { AlertTriangle, CheckCircle2, Clock, Info, XCircle } from "lucide-react";
import type { EvaluationSummary } from "@/lib/academy/types";

export function ResultsPanel({
  evaluation,
  isStale = false,
}: {
  evaluation: EvaluationSummary | null;
  isStale?: boolean;
}) {
  if (!evaluation) {
    return (
      <div className="rounded-2xl border border-dashed bg-muted/20 p-5 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">Chưa có kết quả kiểm tra</p>
        <p className="mt-1 text-xs leading-relaxed">
          Nhấn nút <strong>Kiểm tra</strong> để xem đánh giá theo từng tiêu chí, lý do sai cụ thể
          và hướng dẫn sửa.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border bg-card p-4" aria-live="polite">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {evaluation.passed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Đạt luyện tập
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Chưa đạt — Cần sửa
              </span>
            )}
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold">
              Điểm luyện tập: {evaluation.score}/{evaluation.maxScore}
            </span>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300">
              Luyện tập cục bộ (M1)
            </span>
          </div>
          <p className="text-sm font-medium">{evaluation.summary}</p>
        </div>
      </div>

      {isStale ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200"
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Nội dung hiện tại đã thay đổi sau lần kiểm tra gần nhất. Hãy nhấn{" "}
            <strong>Kiểm tra</strong> lại để cập nhật kết quả mới nhất.
          </span>
        </div>
      ) : null}

      {evaluation.warnings.length > 0 ? (
        <div
          role="alert"
          className="space-y-1 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200"
        >
          {evaluation.warnings.map((w) => (
            <p key={w} className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{w}</span>
            </p>
          ))}
        </div>
      ) : null}

      <ul className="space-y-2.5">
        {evaluation.criteria.map((c) => (
          <li
            key={c.id}
            className={`rounded-xl border p-3 text-sm ${
              c.passed
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-rose-500/30 bg-rose-500/5"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-semibold">
                {c.passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                )}
                <span>{c.label}</span>
              </span>
              <div className="flex items-center gap-1.5 text-xs">
                {c.mandatory ? (
                  <span className="rounded bg-muted px-1.5 py-0.5 font-semibold">Bắt buộc</span>
                ) : null}
                {c.pendingManualReview ? (
                  <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-medium text-sky-700 dark:text-sky-300">
                    Tự đánh giá M1
                  </span>
                ) : null}
                <span className="font-mono font-bold">
                  {c.points}/{c.maxPoints}
                </span>
              </div>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{c.feedback}</p>
            {c.highlight ? (
              <p className="mt-1 inline-block rounded bg-rose-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-rose-700 dark:text-rose-300">
                Vị trí cần xem: {c.highlight}
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      <p className="flex items-start gap-2 rounded-xl bg-muted/40 p-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Kết quả này giúp bạn luyện tập và sửa lỗi ngay lập tức trên thiết bị. Chấm điểm chính
          thức và xét chứng nhận sẽ kích hoạt khi mở hệ thống chấm phía máy chủ (M2–M3).
        </span>
      </p>
    </div>
  );
}
