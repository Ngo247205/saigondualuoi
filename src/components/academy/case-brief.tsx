"use client";
import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import type { tracks } from "@/lib/academy/pro";
import { goals } from "@/lib/academy/lab-map";
import { models, type Model } from "@/lib/academy/practice-models";
import { LabIcon } from "./lab-icon";

function Experiment({
  model,
  en,
  code,
}: {
  model: Model;
  en: boolean;
  code: string;
}) {
  const initial = model.fields.map((f) => f[4]);
  const [values, set] = useState(initial);
  const [a, b] = values;
  const before = model.rule(initial[0], initial[1]),
    after = model.rule(a, b);
  return (
    <div>
      <div className="experiment">
        <div className="flex items-center gap-3">
          <LabIcon code={code} />
          <b>{model.result[+en]}</b>
        </div>
        <output aria-live="polite">
          {after} {model.unit}
          <small>
            {en ? "Baseline" : "Ban đầu"} · {before} {model.unit}
          </small>
        </output>
        {model.fields.map((field, i) => (
          <label key={i}>
            <span>
              {field[+en]} <b>{values[i]}</b>
            </span>
            <input
              type="range"
              min={field[2]}
              max={field[3]}
              aria-label={String(field[+en])}
              value={values[i]}
              onChange={(e) =>
                set(
                  values.map((x, j) => (j === i ? Number(e.target.value) : x)),
                )
              }
            />
          </label>
        ))}
        <button
          className="flex items-center gap-2 text-sm"
          onClick={() => set(initial)}
        >
          <RotateCcw size={15} />
          {en ? "Reset values" : "Đặt lại số liệu"}
        </button>
      </div>
      <details className="lab-file">
        <summary>{en ? "Sample code" : "Mã nguồn mẫu"} · model.js</summary>
        <pre>
          {model.formula}
          {"\n"}calculate({a}, {b}){"  // "}
          {after}
        </pre>
      </details>
    </div>
  );
}
function Trace({ en }: { en: boolean }) {
  const [id, set] = useState("T9");
  const [start, move] = useState(170);
  const overlap = Math.max(0, 90 - start);
  const uncovered = 250 - (90 + 80 - overlap);
  return (
    <div>
      <div className="trace-lab lab-visual">
        <p>
          {en
            ? "Select the trace ID recorded at 09:04:01."
            : "Chọn mã truy vết được ghi lúc 09:04:01."}
        </p>
        <div className="lab-tools">
          {["T9", "T8"].map((t) => (
            <button key={t} aria-pressed={id === t} onClick={() => set(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="trace-nodes">
          {["Edge", "API", "Worker"].map((name, i) => {
            const tag = i === 2 ? "T8" : "T9";
            return (
              <div key={name} data-match={tag === id}>
                <strong>{name}</strong>
                <span>{tag}</span>
              </div>
            );
          })}
        </div>
        {id === "T9" ? (
          <>
            <div className="time-axis">
              <span>0</span>
              <span>125</span>
              <span>250 ms</span>
            </div>
            {[
              ["Edge", 0, 90],
              ["API", start, 80],
            ].map(([name, offset, duration]) => (
              <div className="span-row" key={name}>
                <span
                  style={{
                    marginLeft: Number(offset) / 2.5 + "%",
                    width: Number(duration) / 2.5 + "%",
                  }}
                >
                  {name} · {duration}
                </span>
              </div>
            ))}
            <label className="my-4 block">
              {en ? "API start" : "API bắt đầu"} · {start} ms
              <input
                aria-label={en ? "API start" : "API bắt đầu"}
                className="block w-full accent-teal-400"
                type="range"
                min={20}
                max={170}
                step={5}
                value={start}
                onChange={(e) => move(+e.target.value)}
              />
            </label>
            <output>
              {en ? "Overlap" : "Trùng nhau"} {overlap} ms ·{" "}
              {en ? "Unaccounted" : "Chưa giải thích"} {uncovered} ms
            </output>
          </>
        ) : (
          <p>
            {en
              ? "The worker has a different ID. Time alone cannot tie it to T9. Confirm a link across the queue before assigning cause."
              : "Worker có mã T8. Cùng giây chưa chứng minh Worker thuộc T9. Cần đối chiếu liên kết giữa tác vụ gửi và tác vụ nhận qua hàng đợi."}
          </p>
        )}
      </div>
      <details className="lab-file">
        <summary>{en ? "Sample code" : "Mã nguồn mẫu"} · trace.js</summary>
        <pre>
          {`const logs = [
  { service: "Edge", traceId: "T9" },
  { service: "API", traceId: "T9" },
  { service: "Worker", traceId: "T8" }
]
const related = logs.filter(row => row.traceId === "${id}")
// ${id === "T9" ? "Edge, API" : "Worker"}`}
          {id === "T9" &&
            `\nconst overlap = Math.max(0, 90 - ${start})
const gap = 250 - (90 + 80 - overlap) // ${uncovered} ms`}
        </pre>
        <a
          href="https://opentelemetry.io/docs/concepts/signals/traces/"
          className="block p-4 underline"
        >
          OpenTelemetry · Traces
        </a>
      </details>
    </div>
  );
}
export function CaseBrief({
  item,
  en,
  onNext,
}: {
  item: (typeof tracks)[number];
  en: boolean;
  onNext: () => void;
}) {
  const model = models[item.code];
  return (
    <section className="lab-split">
      {item.slug === "telemetry" ? (
        <Trace en={en} />
      ) : (
        <Experiment model={model} en={en} code={item.code} />
      )}
      <div>
        <p className="lesson-number">{en ? "Your task" : "Nhiệm vụ"}</p>
        <h2>{goals[item.code][+en]}</h2>
        <p className="lab-intro">{en ? item.scenario : item.context}</p>
        <h3 className="mb-2 mt-6 font-bold">
          {en ? "Try a boundary case" : "Thử thay đổi dữ liệu"}
        </h3>
        <p className="lab-intro">
          {model?.hint[+en] ??
            (en
              ? "Move API start below 90 ms. The intervals now overlap. Count their common time only once. The gap may be waiting or missing telemetry."
              : "Kéo thời điểm bắt đầu API xuống dưới 90 ms. Phần hai đoạn chồng nhau chỉ tính một lần. Khoảng trống có thể do chờ hoặc thiếu dữ liệu đo.")}
        </p>
        <button className="lab-action mt-6" onClick={onNext}>
          {en ? "Start practice" : "Bắt đầu luyện tập"}
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
