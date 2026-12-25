"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Activity,
  ChartColumn,
  Check,
  CheckCircle2,
  DatabaseBackup,
  KeyRound,
  Lightbulb,
  RotateCcw,
  Wifi,
  X,
} from "lucide-react";
import {
  access,
  backups,
  evidence,
  feedback,
  initialValue,
  metrics,
  missions,
  samples,
  stages,
  topics,
} from "@/lib/academy/defense";
import { NetworkMap } from "./network-map";

type Board = { step: number; value: number; set: (value: number) => void };
const icons = [Wifi, KeyRound, Activity, ChartColumn, DatabaseBackup];
const tips = [
  "Nhấn vào mỗi thiết bị để đổi tuyến. Dấu ✓ là mở, biểu tượng khóa là chặn.",
  "Mỗi ô là một phép thử. Cùng một hành động nhưng khác lớp sẽ cần quyết định riêng.",
  "Tìm dòng làm mốc rồi so cột phiên với từng dòng còn lại.",
  "Precision là tỷ lệ cảnh báo đúng trong số đã báo. Recall là tỷ lệ sự cố đã phát hiện trong tổng số sự cố.",
  "Bên trái là số phút dữ liệu có thể mất (RPO). Bên phải là số phút cần để mở lại (RTO).",
];

function BoardView({ step, value, set }: Board) {
  const v = step % 2;
  if (step < 2)
    return (
      <>
        <NetworkMap
          value={value}
          onChange={set}
          group={v ? "Wi-Fi lớp" : "Wi-Fi khách"}
        />
        <p className="text-center text-sm text-slate-300">
          Chạm vào thiết bị để đổi trạng thái · ✓ Mở
        </p>
      </>
    );
  if (step < 4)
    return (
      <div className="cy-matrix">
        <span>Trợ giảng</span>
        <b>Lớp A</b>
        <b>Lớp B</b>
        {access.map((name, i) => (
          <div className="contents" key={name}>
            <strong>{name}</strong>
            {["A", "B"].map((group, j) => {
              const bit = 1 << (i + j * 4);
              const allow = !!(value & bit);
              return (
                <button
                  key={group}
                  aria-label={name + " lớp " + group}
                  aria-pressed={allow}
                  onClick={() => set(value ^ bit)}
                >
                  {allow ? <Check size={18} /> : <X size={18} />}
                  {allow ? "Cho phép" : "Chặn"}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    );
  if (step < 6)
    return (
      <div className="cy-log">
        {evidence.map(([time, source, action, session], i) => (
          <button
            key={i}
            aria-pressed={!!(value & (1 << i))}
            onClick={() => set(value ^ (1 << i))}
          >
            <span className="flex items-center gap-1 font-mono">
              {value & (1 << i) ? (
                <CheckCircle2 size={16} />
              ) : (
                <Activity size={16} />
              )}
              {time}
            </span>
            <span className="hidden text-slate-300 sm:inline">{source}</span>
            <b>{action}</b>
            <span>{session}</span>
          </button>
        ))}
      </div>
    );
  if (step < 8) {
    const m = metrics(v, value);
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-200">
          <span>● Sự cố &nbsp; ○ Bình thường</span>
          <span>Trên vạch hoặc bằng → Báo</span>
        </div>
        <div className="cy-chart">
          {samples[v].map(([n, actual]) => (
            <div
              key={n}
              style={{
                height: n + "%",
                background:
                  n >= value
                    ? actual
                      ? "#45e8c5"
                      : "#fbbf24"
                    : actual
                      ? "#fb7185"
                      : "#415575",
              }}
            >
              <span>{actual ? "●" : "○"}</span>
              <small>{n}</small>
            </div>
          ))}
          <div className="cy-line" style={{ bottom: value + "%" }} />
        </div>
        <label className="flex items-center gap-4 font-bold">
          Ngưỡng {value}
          <input
            className="min-w-0 flex-1 accent-cyan-300"
            type="range"
            aria-label="Ngưỡng"
            min={0}
            max={100}
            step={5}
            value={value}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          {[
            ["Bắt đúng", m.tp],
            ["Báo nhầm", m.fp],
            ["Bỏ sót", m.miss],
          ].map(([title, count], i) => (
            <div key={title} className="rounded-xl bg-white/5 p-2">
              {title}
              <strong
                className={
                  "block text-2xl " +
                  ["text-teal-300", "text-amber-300", "text-rose-300"][i]
                }
              >
                {count}
              </strong>
            </div>
          ))}
        </div>
        <p className="text-center font-mono text-sm text-sky-200">
          Precision {m.precision === null ? "—" : m.precision + "%"} · Recall{" "}
          {m.recall}%
        </p>
      </div>
    );
  }
  return (
    <div className="cy-backup">
      <div>
        <span>Bản</span>
        <span>Mất dữ liệu</span>
        <span>Khôi phục</span>
        <span>Đã kiểm</span>
      </div>
      {backups[v].map(([loss, time, ok], i) => (
        <button key={i} aria-pressed={value === i} onClick={() => set(i)}>
          <strong>{"ABCD"[i]}</strong>
          {[loss, time].map((n, j) => (
            <span key={j}>
              {n} phút
              <i
                style={{
                  width: (n / 60) * 100 + "%",
                  background: j ? "#60a5fa" : "#fbbf24",
                }}
              />
            </span>
          ))}
          {ok ? (
            <Check className="mx-auto text-teal-300" aria-label="Đã kiểm" />
          ) : (
            <X className="mx-auto text-amber-300" aria-label="Chưa kiểm" />
          )}
        </button>
      ))}
    </div>
  );
}

const start = () => missions.map((_, i) => initialValue(i));
export function DefenseStudio({ userId }: { userId: string }) {
  const key = "saigondualuoi:cyber:v1:" + userId;
  const [step, go] = useState(0);
  const [values, change] = useState(start);
  const [done, mark] = useState<number[]>([]);
  const [checked, check] = useState(false);
  const [loaded, load] = useState(false);
  const [saved, save] = useState(true);
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(key) || "null");
      if (
        Array.isArray(d?.values) &&
        d.values.length === stages &&
        d.values.every(Number.isSafeInteger) &&
        Array.isArray(d.done)
      ) {
        change(d.values);
        mark(missions.flatMap((_, i) => (d.done.includes(i) ? [i] : [])));
        if (Number.isInteger(d.step) && d.step >= 0 && d.step < stages)
          go(d.step);
      }
    } catch {
      save(false);
    }
    load(true);
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(key, JSON.stringify({ values, step, done }));
      save(true);
    } catch {
      save(false);
    }
  }, [key, values, step, done, loaded]);
  const topic = Math.floor(step / 2);
  const [title, task, lesson] = missions[step];
  const value = values[step],
    problem = feedback(step, value);
  const passed = checked && !problem;
  const select = (i: number) => {
    go(i);
    check(false);
    if (window.innerWidth < 1024) window.scrollTo({top: 0, behavior: "instant"});
  };
  const set = (v: number) => {
    change(values.map((x, i) => (i === step ? v : x)));
    check(false);
  };
  const next = missions.findIndex((_, i) => !done.includes(i));
  const completed = done.length === stages;
  return (
    <div className="mx-auto max-w-[1160px] space-y-3 pb-10 lg:space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold"
          href="/learn"
        >
          <ArrowLeft size={16} /> Học tập
        </Link>
        <span className="text-xs text-muted-foreground">
          {saved ? "Lưu trên thiết bị" : "Chưa lưu được"} · Đã đạt {done.length}
          /{stages}
        </span>
      </header>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
        Thực hành phòng thủ mạng
      </h1>
      <nav className="grid grid-cols-5 gap-1.5 sm:gap-3" aria-label="Chuyên đề">
        {topics.map((t, i) => {
          const Icon = icons[i];
          const count = done.filter((x) => Math.floor(x / 2) === i).length;
          return (
            <button
              key={t}
              aria-label={t}
              aria-pressed={i === topic}
              onClick={() =>
                select(i * 2 + (count === 1 && done.includes(i * 2) ? 1 : 0))
              }
              className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-xl border bg-card px-1 py-3 text-xs font-bold aria-pressed:border-cyan-500 aria-pressed:bg-cyan-500/15 sm:text-sm"
            >
              <Icon size={22} />
              <span className="hidden sm:inline">{t}</span>
              <span className="sm:hidden">
                {["Wi-Fi", "Quyền", "Nhật ký", "Ngưỡng", "Sao lưu"][i]}
              </span>
              <span className="flex w-4/5 gap-1" aria-hidden>
                {[0, 1].map((j) => (
                  <i
                    key={j}
                    className={
                      "h-1 flex-1 rounded-full " +
                      (done.includes(i * 2 + j)
                        ? "bg-teal-500"
                        : "bg-slate-400/35")
                    }
                  />
                ))}
              </span>
            </button>
          );
        })}
      </nav>
      <section className="grid overflow-hidden rounded-3xl border bg-card shadow-xl shadow-blue-950/5 lg:grid-cols-[1.45fr_1fr] lg:grid-rows-[1fr_auto]">
        <div className="flex flex-col gap-2 p-4 lg:gap-4 lg:col-start-2 lg:row-start-1 lg:p-7">
          <div className="flex gap-2">
            {["Bài tập", "Thử thách"].map((t, i) => (
              <button
                key={i}
                onClick={() => select(topic * 2 + i)}
                aria-pressed={step % 2 === i}
                className="inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-bold aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {done.includes(topic * 2 + i) && <Check size={14} />}
                {t}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <h2 className="text-xl font-extrabold sm:text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed sm:text-base">{task}</p>
          </div>
          <details key={step} className="text-sm leading-relaxed">
            <summary className="cursor-pointer font-bold text-cyan-800 dark:text-cyan-300">
              <Lightbulb size={16} className="mr-1 inline" />
              Gợi ý
            </summary>
            {tips[topic]}
          </details>
        </div>
        <div className="cy-board lg:col-start-1 lg:row-start-1 lg:row-span-2">
          <div className="mb-4 flex justify-between font-mono text-xs uppercase tracking-wide text-cyan-200">
            <span>
              0{topic + 1} / {topics[topic]}
            </span>
            <span>Dữ liệu mẫu</span>
          </div>
          <div className="my-auto">
            <BoardView step={step} value={value} set={set} />
          </div>
        </div>
        <div className="p-4 lg:col-start-2 lg:p-7 lg:pt-0">
          <Actions
            {...{
              checked,
              problem,
              lesson,
              passed,
              completed,
              next,
              step,
              select,
            }}
            reset={() => set(initialValue(step))}
            submit={() => {
              check(true);
              if (!problem && !done.includes(step)) mark([...done, step]);
            }}
          />
        </div>
      </section>
      <div className="flex flex-wrap justify-between gap-4 text-sm font-semibold">
        <Link
          className="inline-flex items-center gap-2"
          href="/learn/rooms/wifi1-01"
        >
          <Wifi size={16} />
          Mở phòng mô phỏng Wi-Fi <ArrowRight size={16} />
        </Link>
        <details>
          <summary className="cursor-pointer">Tài liệu tham khảo</summary>
          <div className="mt-2 grid gap-2 underline">
            <a href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html">
              OWASP · Phân quyền
            </a>
            <a href="https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall">
              Precision &amp; Recall
            </a>
            <a href="https://csrc.nist.gov/glossary/term/recovery_point_objective">
              NIST · RPO
            </a>
            <a href="https://csrc.nist.gov/glossary/term/recovery_time_objective">
              NIST · RTO
            </a>
          </div>
        </details>
      </div>
    </div>
  );
}

function Actions({
  checked,
  problem,
  lesson,
  passed,
  completed,
  next,
  step,
  select,
  reset,
  submit,
}: {
  checked: boolean;
  problem: string | null;
  lesson: string;
  passed: boolean;
  completed: boolean;
  next: number;
  step: number;
  select: (i: number) => void;
  reset: () => void;
  submit: () => void;
}) {
  return (
    <div className="space-y-4">
      <div aria-live="polite">
        {checked && (
          <p
            className={
              "rounded-xl p-3 text-sm leading-relaxed " +
              (passed ? "bg-emerald-500/15" : "bg-amber-400/15")
            }
          >
            <strong>
              {passed
                ? completed
                  ? "Đã đạt cả 10 bài! "
                  : "Chính xác! "
                : "Thử lại. "}
            </strong>
            {problem || lesson}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={reset}
          className="rounded-xl border p-3.5"
          aria-label="Làm lại bài này"
          title="Làm lại bài này"
        >
          <RotateCcw size={18} />
        </button>
        <button
          onClick={() =>
            passed
              ? select(
                  completed
                    ? (step + 1) % stages
                    : step % 2 === 0 && next > step
                      ? step + 1
                      : next,
                )
              : submit()
          }
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-700 px-3 py-3 text-sm font-bold text-white hover:bg-cyan-800"
        >
          {passed ? (completed ? "Ôn tiếp" : "Bài tiếp theo") : "Kiểm tra"}{" "}
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
