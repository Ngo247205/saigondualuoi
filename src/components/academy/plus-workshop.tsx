"use client";
import { useState } from "react";
import type { Decision } from "@/lib/academy/plus-cases.server";
import Link from "next/link";

export function PlusWorkshop({
  steps,
  en,
  title,
  code,
}: {
  steps: Decision[];
  en: boolean;
  title: string;
  code: string;
}) {
  const [index, move] = useState(0);
  const [choice, choose] = useState<number | null>(null);
  const [notes, write] = useState(["", "", "", ""]);
  const fields = en
    ? [
        "Impact and scope",
        "Evidence and limitations",
        "Owner and due date",
        "What to verify next",
      ]
    : [
        "Tác động và phạm vi",
        "Bằng chứng và giới hạn",
        "Người phụ trách và thời hạn",
        "Điều cần xác minh tiếp",
      ];
  const completed = notes.filter((n) => n.trim()).length;

  const current = steps[index],
    l = +en;
  const correct = choice === current?.correct;
  const report = [
    title,
    ...steps.map((s) =>
      [s.evidence, s.answers[s.correct][l], s.why[l]].join("\n"),
    ),
    ...notes.map((note, i) => fields[i] + "\n" + note),
  ].join("\n\n");
  return (
    <section className="lab-split mt-7">
      <div className="lab-visual">
        <p className="px-5 pt-5 font-semibold text-slate-200">{title}</p>
        {!current &&
          steps.map((step, i) => (
            <div key={i} className="border-b border-slate-700 p-5">
              <pre className="whitespace-pre-wrap text-xs leading-6 text-teal-100">
                {step.evidence}
              </pre>
              <p className="mt-2 text-sm">{step.why[l]}</p>
            </div>
          ))}
        {current && (
          <pre className="whitespace-pre-wrap break-words p-5 text-xs leading-6 text-teal-100 sm:text-sm">
            {current.evidence}
          </pre>
        )}
      </div>
      <div>
        {current ? (
          <>
            <p className="lesson-number">
              {en ? "Case file" : "Hồ sơ mô phỏng"} · {index + 1}/{steps.length}
            </p>
            <h2>{current.question[l]}</h2>
            {current.answers.map((a, i) => (
              <button
                key={i}
                className="mb-2 block w-full rounded-lg border p-3 text-left text-sm aria-pressed:border-cyan-600 aria-pressed:bg-cyan-500/10"
                aria-pressed={choice === i}
                onClick={() => choose(i)}
              >
                {a[l]}
              </button>
            ))}
            <p aria-live="polite" className="lab-intro mt-3">
              {choice !== null &&
                (correct
                  ? current.why[l]
                  : en
                    ? "Check the evidence and try again."
                    : "Đối chiếu lại hồ sơ rồi thử lại.")}
            </p>
            {correct && (
              <button
                className="lab-action mt-4"
                onClick={() => {
                  choose(null);
                  move(index + 1);
                }}
              >
                {index === steps.length - 1
                  ? en
                    ? "Write report"
                    : "Viết báo cáo"
                  : en
                    ? "Continue"
                    : "Tiếp tục"}
              </button>
            )}
          </>
        ) : (
          <>
            <h2>{en ? "Handover report" : "Báo cáo bàn giao"}</h2>
            <p>
              {en
                ? "Summarize the impact, owner and next check. Your export includes the three evidence records and conclusions."
                : "Ghi tác động, người phụ trách và lần kiểm tra kế tiếp. Tệp tải về sẽ kèm ba bằng chứng và kết luận vừa chọn."}
            </p>
            {fields.map((field, i) => (
              <label key={i} className="mt-4 block text-sm font-semibold">
                {field}
                <textarea
                  rows={2}
                  className="mt-1 block w-full rounded-lg border bg-background p-3 font-normal"
                  value={notes[i]}
                  onChange={(e) =>
                    write(notes.map((n, j) => (i === j ? e.target.value : n)))
                  }
                  maxLength={1000}
                />
              </label>
            ))}
            <p role="status" className="mt-2 text-sm">
              {completed}/4{" "}
              {en
                ? "fields filled. Review the evidence before exporting."
                : "mục đã điền. Đối chiếu lại hồ sơ trước khi xuất."}
            </p>
            <div className="lab-tools">
              {completed === 4 && (
                <a
                  className="lab-action"
                  download={code + ".txt"}
                  href={
                    "data:text/plain;charset=utf-8," +
                    encodeURIComponent(report)
                  }
                >
                  {en ? "Download" : "Tải báo cáo"}
                </a>
              )}
              <button onClick={() => move(0)}>
                {en ? "Replay" : "Làm lại"}
              </button>
              {code === "pentest" && (
                <Link
                  href={"/learn/pro/patch-validation" + (en ? "?lang=en" : "")}
                >
                  {en ? "Next course" : "Khóa tiếp theo"} →
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
