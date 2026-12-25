"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Server,
  Database,
  Check,
  Volume2,
  RotateCcw,
} from "lucide-react";
import type { tracks } from "@/lib/academy/pro";
type Item = (typeof tracks)[number];
type Options = { item: Item; en: boolean };
const action =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-4 py-3 text-sm font-bold text-white hover:bg-cyan-800 disabled:opacity-50";
function Motion({ en }: { en: boolean }) {
  const [speed, setSpeed] = useState(120),
    [y, setY] = useState(65),
    [time, setTime] = useState(0),
    [play, run] = useState(false);
  useEffect(() => {
    if (!play) return;
    const start = performance.now();
    let frame = 0;
    function move(now: number) {
      const elapsed = Math.min(2, (now - start) / 1000);
      setTime(elapsed);
      if (elapsed < 2) frame = requestAnimationFrame(move);
      else run(false);
    }
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [play]);
  const x = speed * time,
    hit = x + 8 > 30 && x < 42 && y + 8 > 56 && y < 74;
  return (
    <div className="space-y-4">
      <svg
        viewBox="-5 0 260 100"
        className="w-full rounded-xl bg-[#111e3a]"
        aria-label="2D"
      >
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={"M" + i * 20 + " 0v100"} stroke="#243759" />
        ))}
        <path d="M0 75H250" stroke="#7484b1" />
        <rect
          x="30"
          y="56"
          width="12"
          height="18"
          fill={hit ? "#ffbb44" : "#1d4ed8"}
        />
        <rect x={x} y={y} width="8" height="8" rx="2" fill="#34edce" />
        <text x="7" y="13" fontSize="7" fill="#fff">
          x = {x.toFixed(1)} px · {time.toFixed(2)} s · {hit ? "HIT" : "—"}
        </text>
        <text x="28" y="86" fill="#bae6fd" fontSize="6">
          30
        </text>
      </svg>
      <div className="flex flex-wrap gap-3">
        <button className={action} onClick={() => run(!play)}>
          {play ? "Stop" : "▶ Run"}
        </button>
        <label>
          px/s · {speed}
          <input
            className="block"
            type="range"
            min={10}
            max={120}
            value={speed}
            onChange={(e) => setSpeed(+e.target.value)}
          />
        </label>
        <label>
          Y · {y}
          <input
            className="block"
            type="range"
            min={20}
            max={67}
            value={y}
            onChange={(e) => setY(+e.target.value)}
          />
        </label>
      </div>
      <label>
        {en ? "Scrub time" : "Kéo để xem từng thời điểm"}
        <input
          className="w-full"
          type="range"
          min={0}
          max={2}
          step={0.01}
          value={time}
          onChange={(e) => {
            run(false);
            setTime(+e.target.value);
          }}
        />
      </label>
      <code className="block text-sm text-teal-200">
        x = speed × Δt • hit = overlapX &amp;&amp; overlapY
      </code>
      <a
        className="underline"
        href="https://github.com/godotengine/godot-demo-projects"
      >
        GitHub / Godot demos
      </a>
    </div>
  );
}
function Ads({ en }: { en: boolean }) {
  const [v, set] = useState([10000, 250, 10, 500, 2000]);
  const [views, clicks, sales, cost, revenue] = v;
  const div = (a: number, b: number) => (b ? (a / b).toFixed(2) : "—");
  return (
    <div className="space-y-3">
      {(en
        ? ["Impressions", "Clicks", "Orders", "Spend (k₫)", "Revenue (k₫)"]
        : ["Hiển thị", "Nhấp", "Đơn", "Chi (nghìn ₫)", "Thu (nghìn ₫)"]
      ).map((t, i) => (
        <label key={i} className="flex items-center justify-between gap-2">
          {t}
          <input
            type="number"
            min="0"
            className="w-28 rounded-lg border border-slate-500 bg-slate-900 p-2"
            value={v[i]}
            onChange={(e) =>
              set(
                v.map((n, j) =>
                  j === i
                    ? Math.min(1e9, Math.max(0, Math.trunc(+e.target.value)))
                    : n,
                ),
              )
            }
          />
        </label>
      ))}
      {sales > clicks || clicks > views ? (
        <p role="alert">Orders ≤ Clicks ≤ Impressions</p>
      ) : (
        <>
          <div className="flex h-20 items-end gap-3 border-b border-slate-500">
            {[cost, revenue].map((n, i) => (
              <div
                key={i}
                className={
                  "w-1/2 rounded-t-lg " + (i ? "bg-cyan-300" : "bg-violet-400")
                }
                style={{ height: (n / Math.max(cost, revenue, 1)) * 100 + "%" }}
              />
            ))}
          </div>
          <div className="flex justify-around text-xs">
            <span>{en ? "Spend" : "Chi"}</span>
            <span>{en ? "Revenue" : "Thu"}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 font-mono text-cyan-200">
            <span>CTR {div(clicks * 100, views)}%</span>
            <span>CVR {div(sales * 100, clicks)}%</span>
            <span>CPA {div(cost, sales)}k₫</span>
            <span>ROAS {div(revenue, cost)}×</span>
          </div>
        </>
      )}
      <button
        className="text-sm underline"
        onClick={() => set([10000, 250, 10, 500, 2000])}
      >
        {en ? "Reset to brief" : "Về số liệu đề bài"}
      </button>
      <a
        className="ml-4 text-sm underline"
        href="https://support.google.com/google-ads/answer/6268637"
      >
        Google Ads / ROAS
      </a>
    </div>
  );
}
function Playback({ item, en }: Options) {
  const [tick, seek] = useState(2),
    [mitigate, set] = useState(false);
  const web = item.slug === "web-defense";
  const errors = web ? [0, 8, 48, 55, 64, 81] : [0.2, 0.4, 12, 14, 13, 15];
  const values = mitigate
    ? [...errors.slice(0, 3), ...(web ? [21, 6, 1] : [6, 1, 0.3])]
    : errors;
  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs">
        <span>{web ? "HTTP 403 / min" : "HTTP 5xx (%)"}</span>
        <span>
          T+{tick} min · {values[tick]}
        </span>
      </div>
      <div className="flex h-32 items-end gap-2 border-b border-slate-600">
        {values.map((n, i) => (
          <button
            key={i}
            aria-label={"T+" + i}
            onClick={() => seek(i)}
            className={
              "relative w-full rounded-t-lg " +
              (i > tick
                ? "bg-slate-700"
                : mitigate && i > 2
                  ? "bg-teal-300"
                  : "bg-orange-400")
            }
            style={{
              height: Math.max(3, (n / Math.max(...errors)) * 80) + "%",
            }}
          >
            <span className="absolute -top-5 inset-x-0 text-xs">{n}</span>
          </button>
        ))}
      </div>
      <input
        aria-label="Timeline"
        type="range"
        min={0}
        max={5}
        className="w-full"
        value={tick}
        onChange={(e) => seek(+e.target.value)}
      />
      <button
        aria-pressed={mitigate}
        className={action}
        onClick={() => {
          set(!mitigate);
          seek(5);
        }}
      >
        {mitigate
          ? en
            ? "Undo"
            : "Hoàn tác"
          : web
            ? en
              ? "Limit repeated requests"
              : "Hạn chế yêu cầu lặp"
            : en
              ? "Return to v8"
              : "Quay về v8"}
      </button>
      <p className="text-sm text-slate-200">
        {web
          ? en
            ? "A lower 403 count does not prove data safety. Check the response separately."
            : "Ít lỗi 403 hơn chưa chứng minh dữ liệu an toàn. Hãy kiểm tra phản hồi riêng."
          : en
            ? "Disk usage stays at 96%. Track it separately from release errors."
            : "Ổ đĩa vẫn ở 96%. Theo dõi dung lượng riêng với lỗi phát hành."}
      </p>
    </div>
  );
}

function Scene({ item, en, at }: { item: Item; en: boolean; at: number }) {
  const [focus, set] = useState(0);
  if (item.area === "game") return <Motion en={en} />;
  if (item.area === "ads") return <Ads en={en} />;
  const icons = [Server, Activity, Database];
  return (
    <div className="space-y-5">
      <div className="flex items-stretch justify-between gap-1">
        {item.trace.split(" → ").map((text, i) => {
          const Icon = icons[i];
          return (
            <button
              key={i}
              onClick={() => set(i)}
              aria-pressed={focus === i}
              className="flex min-w-0 flex-1 flex-col items-center gap-3 rounded-xl border border-slate-600 bg-slate-900 px-1 py-4 text-xs font-bold aria-pressed:border-cyan-300 aria-pressed:bg-cyan-950 sm:text-sm"
            >
              <Icon className={at > i ? "text-teal-300" : "text-sky-300"} />
              {text}
            </button>
          );
        })}
      </div>
      <div className="rounded-xl bg-slate-950 p-3 font-mono text-xs text-teal-200">
        <p>
          {en ? "Evidence" : "Dữ kiện"} 0{focus + 1} / 03
        </p>
        <p className="mt-1 text-base">{item.trace.split(" → ")[focus]}</p>
      </div>
      {["web-defense", "server-recovery"].includes(item.slug) ? (
        <Playback item={item} en={en} />
      ) : null}
      {item.area === "english" && (
        <Link className="underline" href="/music/voice">
          VoiceStudio →
        </Link>
      )}
    </div>
  );
}
function Workshop({ item, en }: Options) {
  const [input, change] = useState("");
  const [checked, mark] = useState(false);
  const { questions, solutions, value } = item.calculation;
  const ui = (vi: string, english: string) => (en ? english : vi);
  const ok = Number(input) === value;
  return (
    <section className="space-y-4 rounded-3xl border bg-card p-5 sm:p-7">
      <h2 className="text-xl font-bold">
        {ui("Thử thách tính toán", "Calculation challenge")}
      </h2>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          mark(true);
        }}
      >
        <label htmlFor="lab-calc" className="block">
          {questions[+en]}
        </label>
        <div className="flex flex-wrap gap-3">
          <input
            id="lab-calc"
            required
            type="number"
            min="0"
            step="1"
            className="w-36 rounded-xl border bg-background px-3 py-2"
            value={input}
            onChange={(e) => {
              change(e.target.value);
              mark(false);
            }}
            placeholder={ui("Nhập số", "Number")}
          />
          <button className={action}>{ui("So đáp án", "Check result")}</button>
        </div>
        <div aria-live="polite">
          {checked && (
            <p
              className={
                "rounded-xl p-4 " + (ok ? "bg-teal-500/15" : "bg-amber-500/15")
              }
            >
              <strong>
                {ok
                  ? ui("Chính xác. ", "Correct. ")
                  : ui("Xem lại cách tính. ", "Check the calculation. ")}
              </strong>
              {solutions[+en]}
            </p>
          )}
        </div>
      </form>
      {item.area !== "security" && (
        <details className="rounded-xl border p-4">
          <summary className="cursor-pointer font-bold">
            {ui("Thực hành từng bước", "Guided workshop")}
          </summary>
          {item.area === "game" ? (
            <div className="mt-4 space-y-3">
              <p>
                {ui(
                  "1. Trong Godot 4, tạo Node2D với hai Area2D là Player và Gate. Mỗi vùng có Sprite2D và CollisionShape2D hình chữ nhật. Đặt kích thước 8×8 và 12×18. Đặt tâm lần lượt tại (4,69) và (36,65).",
                  "1. In Godot 4 add two Area2D nodes, Player and Gate, under Node2D. Give each a Sprite2D and rectangular CollisionShape2D. Use sizes 8×8 and 12×18 centered at (4,69) and (36,65) respectively.",
                )}
              </p>
              <p>
                {ui(
                  "2. Gắn đoạn mã sau vào Player. Nối tín hiệu area_entered của Gate tới hàm xử lý trên Player. Kiểm tra lớp và mặt nạ va chạm khớp nhau.",
                  "2. Attach this script to Player. Connect Gate’s area_entered signal to the handler on Player. Check that layers and collision masks match.",
                )}
              </p>
              <pre className="overflow-auto rounded-xl bg-slate-950 p-4 text-sm text-cyan-200">{`extends Area2D
@export var speed := 120.0

func _physics_process(delta: float) -> void:
    position.x += speed * delta

func _on_gate_area_entered(area: Area2D) -> void:
    if area == self:
        print("Gate reached ", position.x)`}</pre>
              <p>
                {ui(
                  "3. Ghi lại lần chạm. Thử lại với tâm Y = 24 để kiểm tra trường hợp đi lệch. Đổi giới hạn FPS hiển thị, giữ nhịp vật lý cố định rồi so quãng đường sau một giây.",
                  "3. Record the overlap. Repeat with center Y = 24 to test a miss. Change the render FPS cap, keep physics ticks fixed and compare distance traveled in one second.",
                )}
              </p>
              <a
                className="underline"
                href="https://docs.godotengine.org/en/stable/tutorials/scripting/idle_and_physics_processing.html"
              >
                Godot · Physics processing ↗
              </a>
            </div>
          ) : item.area === "ads" ? (
            <ol className="mt-4 list-decimal space-y-3 pl-5">
              <li>
                {ui(
                  "Lập bản nháp cho cửa hàng sổ tay. Chỉ đếm giao dịch đã xác nhận, khử trùng theo mã đơn. Tách nhóm tìm mua sổ A5 và nhóm tìm quà tặng.",
                  "Draft a notebook store campaign. Count confirmed purchases once per order ID. Separate A5 shopping intent from gift searches.",
                )}
              </li>
              <li>
                {ui(
                  "Viết hai tiêu đề cùng trang đích. A nhấn vào giấy dày, B nhấn vào bìa bền. Chia lượt hiển thị 50/50 trong cùng nhóm. Giữ nguyên giá và ưu đãi.",
                  "Write two headlines for the same landing page. A emphasizes thick paper, B a durable cover. Split impressions evenly within one group and hold price and offer constant.",
                )}
              </li>
              <li>
                {ui(
                  "Nhập từng bộ số vào máy tính theo thứ tự hiển thị, nhấp, đơn, chi, thu. A = 5000 / 150 / 4 / 250 / 800. B = 5000 / 100 / 6 / 250 / 1200.",
                  "Enter impressions, clicks, orders, spend and revenue for each variant. A = 5000 / 150 / 4 / 250 / 800. B = 5000 / 100 / 6 / 250 / 1200.",
                )}
              </li>
              <li>
                {ui(
                  "So CPA với ngưỡng 60 nghìn. A thu hút nhiều nhấp hơn nhưng CPA là 62,5 nghìn. B đạt khoảng 41,67 nghìn. Ghi hạn chế của mẫu 10 đơn trước khi chọn thử nghiệm kế tiếp.",
                  "Compare CPA against 60k. A wins clicks but costs 62.5k per order. B costs about 41.67k. Document the limitations of ten orders before choosing a follow-up experiment.",
                )}
              </li>
            </ol>
          ) : (
            <ol className="mt-4 list-decimal space-y-3 pl-5">
              <li>
                {ui(
                  "Đổi câu suy đoán sau thành quan sát có mốc thời gian.",
                  "Rewrite this claim as a timestamped observation.",
                )}{" "}
                <i>Our release broke everything.</i>
              </li>
              <li>
                {ui(
                  "Tách triệu chứng, phục hồi và bước tiếp theo. Đọc to mẫu rồi đóng hướng dẫn và viết lại.",
                  "Separate symptom, recovery and next action. Read the model aloud, close this guide and rewrite it.",
                )}{" "}
                <blockquote
                  className="my-3 border-l-4 border-cyan-500 pl-3"
                  lang="en"
                >
                  We observed timeouts at 09:04 after the 09:00 release. Service
                  recovered at 09:20. We will compare logs and publish an update
                  at 10:00.
                </blockquote>
              </li>
              <li>
                {ui(
                  "Viết lại cho học viên, bỏ thuật ngữ kỹ thuật. Sau đó viết cho kỹ sư và nêu bằng chứng cần đối chiếu. Kiểm cả hai bản không quy kết nguyên nhân.",
                  "Rewrite for students without jargon. Then write for engineers and name the evidence to compare. Check that neither draft assumes a cause.",
                )}
              </li>
            </ol>
          )}
        </details>
      )}
    </section>
  );
}
export function ProLab({
  item,
  english,
  id,
  next,
}: {
  item: Item;
  english: boolean;
  id: string;
  next: string;
}) {
  const [en, lang] = useState(english),
    [at, move] = useState(0),
    [note, write] = useState(""),
    [loaded, ready] = useState(false),
    [local, save] = useState(true);
  const [choice, choose] = useState<number | null>(null);
  const key = "sdl:pro:v1:" + id + ":" + item.slug;
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(key) || "{}");
      if ([0, 1, 2, 3, 4].includes(d.at)) move(d.at);
      if (typeof d.note === "string") write(d.note.slice(0, 5000));
    } catch {
      save(false);
    }
    ready(true);
  }, [key]);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem(key, JSON.stringify({ at, note }));
      } catch {
        save(false);
      }
  }, [loaded, key, at, note]);
  const ui = (vi: string, english: string) => (en ? english : vi);
  const q = en ? "?lang=en" : "",
    off = en ? 3 : 0;
  const title = ui(item.vi, item.en),
    prompt = ui(item.context, item.scenario);
  const step = item.steps[at];
  const [flagged, flag] = useState<number[]>([]);
  const [graded, grade] = useState(false);
  const targets = item.audit[6];
  const right =
    flagged.length === targets.length &&
    flagged.every((i) => targets.includes(String(i)));
  const rubric = item.audit[+en];
  const first = (item.slug.length + at + item.slug.charCodeAt(0)) % 2;
  const report = [
    title,
    prompt,
    item.trace,
    ...item.steps.slice(0, at).map((s) => s[off] + " — " + s[off + 2]),
    rubric,
    ...targets.split("").map((i) => item.audit[2 + Number(i)]),
    item.project[+en],
    note,
    item.url,
  ].join("\n\n");
  const [speakingError, error] = useState(false);
  return (
    <div lang={en ? "en" : "vi"} className="mx-auto max-w-6xl space-y-5">
      <div className="flex items-center justify-between font-bold">
        <Link href={"/learn/pro" + q}>← Academy Pro</Link>
        <button
          className="rounded-xl border bg-card px-4 py-2"
          onClick={() => lang(!en)}
        >
          {en ? "Tiếng Việt" : "English"}
        </button>
      </div>
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <section className="grid overflow-hidden rounded-3xl border bg-card lg:grid-cols-2">
        <div className="academy-hero-tech min-w-0 space-y-5 p-4 text-white sm:p-7">
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-cyan-200">
            <span>
              {item.code} / {ui("Mô phỏng", "Simulation")}
            </span>
            <span>VI • EN</span>
          </div>
          <p className="text-lg font-semibold">{prompt}</p>
          <Scene item={item} en={en} at={at} />
        </div>
        <div className="min-w-0 space-y-4 p-5 sm:p-7">
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={
                  "h-1.5 flex-1 rounded-full " +
                  (i < at
                    ? "bg-teal-500"
                    : i === at
                      ? "bg-sky-500"
                      : "bg-slate-400/30")
                }
              />
            ))}
          </div>
          {step ? (
            <>
              <p className="text-xs font-bold text-muted-foreground">
                {ui("Quyết định", "Decision")} {at + 1} / 3
              </p>
              <h2 className="text-xl font-bold">
                {item.area === "security"
                  ? [
                      ui("Đánh giá ban đầu", "Assess the evidence"),
                      ui("Chọn biện pháp", "Choose a control"),
                      ui("Xác minh kết quả", "Verify the outcome"),
                    ][at]
                  : ui("Chọn câu trả lời phù hợp", "Choose the best answer")}
              </h2>
              {[first, 1 - first].map((v, i) => (
                <button
                  key={v}
                  aria-pressed={choice === v}
                  onClick={() => choose(v)}
                  className="block w-full rounded-2xl border p-4 text-left font-medium hover:border-cyan-500 aria-pressed:border-cyan-600 aria-pressed:bg-cyan-500/10"
                >
                  {i ? "B" : "A"} · {step[v + off]}
                </button>
              ))}
              <div aria-live="polite">
                {choice !== null && (
                  <p
                    className={
                      "rounded-xl p-4 text-sm " +
                      (choice === 0 ? "bg-emerald-500/15" : "bg-amber-500/15")
                    }
                  >
                    <strong>
                      {choice === 0
                        ? ui("Chính xác. ", "Correct. ")
                        : ui("Thử lại. ", "Try again. ")}
                    </strong>
                    {step[off + 2]}
                  </p>
                )}
              </div>
              {item.area === "english" && (
                <button
                  className="flex items-center gap-2 text-sm"
                  onClick={() => {
                    if (!("speechSynthesis" in window)) {
                      error(true);
                      return;
                    }
                    speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(step[3]);
                    u.lang = "en-US";
                    u.onerror = () => error(true);
                    speechSynthesis.speak(u);
                  }}
                >
                  <Volume2 size={16} />
                  {speakingError
                    ? ui("Thiếu giọng đọc", "Voice unavailable")
                    : ui("Nghe câu mẫu", "Listen")}
                </button>
              )}
              <button
                className={action}
                disabled={choice !== 0}
                onClick={() => {
                  move(at + 1);
                  choose(null);
                }}
              >
                {at === 2
                  ? ui("Kiểm định", "Validate evidence")
                  : ui("Tiếp tục", "Continue")}
                <ArrowRight size={16} />
              </button>
            </>
          ) : at === 3 ? (
            <>
              <h2 className="text-xl font-bold">
                {ui(
                  "Kiểm định · Chọn mọi dòng vi phạm",
                  "Validation · Flag every exception",
                )}
              </h2>
              <p>{rubric}</p>
              {item.audit.slice(2, 6).map((row, i) => {
                const on = flagged.includes(i);
                const mismatch = graded && on !== targets.includes(String(i));
                return (
                  <button
                    key={i}
                    aria-pressed={on}
                    onClick={() => {
                      grade(false);
                      flag(
                        on ? flagged.filter((n) => n !== i) : [...flagged, i],
                      );
                    }}
                    className={
                      "block w-full rounded-xl border p-3 text-left font-mono text-sm aria-pressed:bg-cyan-500/15 " +
                      (mismatch ? "border-amber-500" : "")
                    }
                  >
                    {on ? "☑ " : "☐ "}
                    {row}
                    {mismatch && (
                      <span className="ml-2 text-xs">
                        {on
                          ? ui("Báo nhầm", "False alarm")
                          : ui("Bỏ sót", "Missed")}
                      </span>
                    )}
                  </button>
                );
              })}
              <p aria-live="polite">
                {graded &&
                  (right
                    ? ui("Đúng tất cả các dòng.", "All rows correct.")
                    : ui("Đối chiếu lại điều kiện.", "Recheck the rule."))}
              </p>
              <button
                className={action}
                onClick={() => (graded && right ? move(4) : grade(true))}
              >
                {graded && right
                  ? ui("Mở đồ án", "Open project")
                  : ui("Kiểm tra", "Validate")}
              </button>
            </>
          ) : (
            <>
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <Check />
                {ui("Đồ án tự luyện", "Practice project")}
              </h2>
              <p>{item.project[+en]}</p>
              <textarea
                aria-label={ui("Báo cáo", "Report")}
                maxLength={5000}
                rows={6}
                className="w-full rounded-xl border bg-background p-3"
                value={note}
                onChange={(e) => write(e.target.value)}
                placeholder={ui(
                  "Ghi lại kết quả, bằng chứng và giới hạn…",
                  "Record outcomes, evidence and limitations…",
                )}
              />
              <div className="flex flex-wrap gap-3">
                <a
                  className={action}
                  download={item.slug + ".txt"}
                  href={
                    "data:text/plain;charset=utf-8," +
                    encodeURIComponent(report)
                  }
                >
                  {ui("Tải báo cáo", "Export report")}
                </a>
                <Link href={"/learn/pro/" + next + q} className={action}>
                  {ui("Lộ trình tiếp", "Next track")} →
                </Link>
              </div>
              <button
                className="inline-flex items-center gap-2 text-sm"
                onClick={() => {
                  move(0);
                  flag([]);
                  grade(false);
                  choose(null);
                }}
              >
                <RotateCcw size={16} />
                {ui("Luyện lại", "Practice again")}
              </button>
            </>
          )}
          <p className="text-xs text-muted-foreground">
            {local
              ? ui(
                  "Lưu trên thiết bị · Tự luyện",
                  "Saved on device · Practice only",
                )
              : ui("Không lưu được", "Storage unavailable")}
          </p>
        </div>
      </section>
      <Workshop item={item} en={en} />
      <div className="flex flex-wrap gap-4 text-sm font-bold underline">
        <a href={item.url}>{ui("Đọc tài liệu gốc", "Read the source")} ↗</a>
        {item.area === "security" && (
          <>
            <a href="https://github.com/OWASP/ASVS">GitHub · OWASP ASVS</a>
            <Link href="/learn/cyber">
              {ui("10 bài phòng thủ", "Defense lab (VI)")}
            </Link>
          </>
        )}
        {item.area === "ads" && (
          <a href="https://github.com/googleads/google-ads-python">
            Google Ads SDK
          </a>
        )}
        <Link href="/studio/diagram">Diagram Design</Link>
      </div>
    </div>
  );
}
