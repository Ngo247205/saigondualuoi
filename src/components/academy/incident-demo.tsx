"use client";
import { useState } from "react";
import {
  ArrowRight,
  Clock3,
  Download,
  RotateCcw,
  TriangleAlert,
  Terminal,
  Undo2,
  Waves,
  CheckCircle2,
  Circle,
} from "lucide-react";
import {
  actions,
  baseline,
  scenarios,
  terminalOutput,
  tick,
  type Scenario,
  type Sample,
  type Intervention,
} from "@/lib/academy/incident";

function ConsolePanel({
  rows,
  scenario,
  en,
}: {
  rows: Sample[];
  scenario: Scenario;
  en: boolean;
}) {
  const [cmd, run] = useState("systemctl status travel");
  const [typed, type] = useState("");
  const reply = terminalOutput(rows.at(-1)!, rows, scenario, cmd);
  return (
    <div className="terminal">
      <Terminal size={18} /> student@travel-01 · Ubuntu Server
      <pre aria-live="polite">
        <span>$ {cmd}</span>
        {"\n"}
        {reply ??
          (en
            ? "Unknown command. Type help."
            : "Lệnh ngoài mô phỏng. Gõ help để xem danh sách.")}
      </pre>
      <form
        className="flex w-full items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(typed.trim() || "help");
          type("");
        }}
      >
        <span>$</span>
        <input
          className="min-w-0 flex-1 rounded border border-slate-600 bg-transparent px-2 py-1 text-white placeholder:text-slate-400"
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="off"
          maxLength={60}
          value={typed}
          onChange={(e) => type(e.target.value)}
          aria-label={en ? "Simulated command" : "Lệnh mô phỏng"}
          placeholder={en ? "Try help" : "Gõ help để xem lệnh"}
        />
        <button className="rounded bg-slate-700 px-3 py-1">
          {en ? "Run" : "Chạy"}
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {[
          "systemctl status travel",
          "journalctl -u travel -n 3",
          "df -h /",
        ].map((c, i) => (
          <button
            key={c}
            onClick={() => run(c)}
            aria-pressed={cmd === c}
            className="rounded border border-slate-600 px-2 py-1 text-sm aria-pressed:bg-slate-700"
          >
            {
              (en
                ? ["Service", "Logs", "Disk"]
                : ["Dịch vụ", "Nhật ký", "Ổ đĩa"])[i]
            }
          </button>
        ))}
      </div>
    </div>
  );
}

function readout(
  s: Sample,
  prev: Sample | undefined,
  en: boolean,
  server: boolean,
) {
  const t = (vi: string, eng: string) => (en ? eng : vi);
  if (!prev)
    return t(
      "Ghi lại số liệu bình thường. Bắt đầu ca trực để thấy điều gì thay đổi trong phút tiếp theo.",
      "Note the baseline. Start your shift to see what changes in the next minute.",
    );
  if (s.stable >= 3)
    return t(
      "Ba phút liên tiếp đạt mục tiêu. Tải nhật ký để bàn giao, rồi kiểm tra một tình huống khác.",
      "Three consecutive minutes met the target. Export the log for handover and study a different case.",
    );
  if (s.stable)
    return t(
      "Chỉ số phút này đã đạt. Đo thêm để loại trừ một lần phục hồi ngắn ngủi.",
      "This minute passed. Take more samples to rule out a transient recovery.",
    );
  if (server) {
    if (s.disk === 100)
      return (
        (s.action === "rollback"
          ? t(
              "Đổi phiên bản vẫn còn lỗi. ",
              "The rollback did not clear the errors. ",
            )
          : "") +
        t(
          "Đọc nhật ký và kiểm tra ổ đĩa. ENOSPC nghĩa là không còn chỗ để ghi. Hãy chuyển log cũ sang kho lưu trữ.",
          "Check the logs and disk. ENOSPC means writes have no space left. Archive old logs.",
        )
      );
    if (s.errors >= 20)
      return t(
        "Tiến trình vẫn chạy nhưng lỗi tăng cùng bản v9. So nhật ký hai phiên bản và thử quay lui. Đĩa và phiên bản là hai vấn đề riêng.",
        "The service runs but errors jumped with v9. Compare logs and try a rollback. Disk and release are separate issues.",
      );
    return t(
      "Tỉ lệ lỗi đã giảm dưới 1%. Đĩa vẫn vượt ngưỡng 95%, cần lưu trữ log cũ trước khi kết thúc.",
      "Errors dropped below 1%. Disk use is still above 95%. Archive old logs before closure.",
    );
  }
  if (s.queued < prev.queued)
    return t(
      "Trang đã trả 200 nhưng còn yêu cầu đang chờ. Mỗi phút, phần công suất dư sẽ xử lý hàng đợi cũ.",
      "The page returns 200, but some visitors still wait. Spare capacity clears the backlog each minute.",
    );
  if (!s.worker)
    return (
      (s.limited
        ? t(
            "Lọc yêu cầu lặp không giúp ích. ",
            "Filtering repeats did not help. ",
          )
        : "") +
      t(
        "Lượng truy cập không đổi. Sức xử lý giảm từ 60 xuống 10. Kiểm tra tiến trình xử lý và khôi phục nó.",
        "Traffic is flat. Capacity fell from 60 to 10. Check and restore the worker.",
      )
    );
  return (
    (s.action === "restore"
      ? t("Tiến trình vốn vẫn hoạt động. ", "The worker was already running. ")
      : "") +
    t(
      "Mỗi phút có thêm 30 yêu cầu tồn. Đo tiếp để xem khi hàng đợi đầy, hoặc lọc yêu cầu lặp trước khi khách gặp lỗi.",
      "The queue grows by 30 per minute. Measure until it fills or filter repeats before visitors see an error.",
    )
  );
}

export function IncidentDemo({
  server,
  en,
  onNext,
}: {
  server: boolean;
  en: boolean;
  onNext: () => void;
}) {
  const t = (vi: string, eng: string) => (en ? eng : vi);
  const choices: Scenario[] = server
    ? ["release", "storage"]
    : ["surge", "worker"];
  const [scenario, pick] = useState(choices[0]);
  const [rows, save] = useState<Sample[]>(() => [baseline(server)]);
  const [cursor, seek] = useState(0);
  const s = rows[cursor],
    prev = rows[cursor - 1],
    first = cursor === 0,
    done = s.stable >= 3,
    slow = s.queued > 0;
  const color = s.status === 503 ? "#fca798" : slow ? "#efcb82" : "#9be3cd";
  const ops: Intervention[] = server
    ? ["rollback", "archive"]
    : ["limit", "restore"];
  function reset(next: Scenario) {
    pick(next);
    save([baseline(server)]);
    seek(0);
  }
  function act(action: Intervention) {
    save([...rows.slice(0, cursor + 1), tick(scenario, s, action)]);
    seek(cursor + 1);
  }
  const checks = server
    ? ([
        [t("Lỗi 5xx dưới 1%", "5xx below 1%"), s.errors < 20],
        [t("Đĩa dưới 95%", "Disk below 95%"), s.disk < 95],
      ] as const)
    : ([
        [t("Khách mở được trang", "Page accessible"), s.status === 200],
        [t("Hết yêu cầu chờ", "Queue empty"), s.queued === 0],
      ] as const);
  const metrics = server
    ? [
        ["Release", "v" + s.version],
        ["5xx / 2.000", s.errors],
        [t("Tỉ lệ lỗi", "Errors"), s.errors / 20 + "%"],
        [t("Ổ đĩa", "Disk"), s.disk + "%"],
      ]
    : [
        [t("Đến", "In"), s.arrivals],
        [t("Sau lọc", "Admitted"), s.accepted],
        [t("Công suất", "Capacity"), s.capacity],
        [t("Chờ", "Queue"), s.queued + "/60"],
      ];
  const history = JSON.stringify(
    { scenario, rows: rows.slice(0, cursor + 1) },
    null,
    2,
  );
  return (
    <>
      <div className="case-switch">
        {choices.map((c, i) => (
          <button
            key={c}
            aria-pressed={c === scenario}
            onClick={() => {
              if (c !== scenario) reset(c);
            }}
          >
            {t("Ca", "Case")} {i + 1} · {scenarios[c][+en]}
          </button>
        ))}
      </div>
      <section className="lab-split drill">
        <div className="lab-visual">
          {server ? (
            <ConsolePanel
              key={scenario}
              en={en}
              rows={rows.slice(0, cursor + 1)}
              scenario={scenario}
            />
          ) : (
            <>
              <div className="browser-bar">
                <span>● ● ●</span>bien.test{" "}
                <b style={{ color }}>HTTP {s.status}</b>
              </div>
              <div className="site-preview" aria-live="polite">
                {s.status === 503 ? (
                  <div>
                    <TriangleAlert className="mx-auto" size={28} />
                    <b>503</b>
                    {t(
                      "Dịch vụ tạm thời không khả dụng",
                      "Service temporarily unavailable",
                    )}
                  </div>
                ) : (
                  <div className="mock-coast">
                    <Waves size={38} />
                    <strong>
                      {t("Một ngày bên biển", "A day by the sea")}
                    </strong>
                    <small>
                      {slow
                        ? t("Phản hồi chậm", "Delayed response")
                        : t("Trang đã tải xong", "Page loaded")}
                    </small>
                  </div>
                )}
              </div>
            </>
          )}
          <div className="metrics">
            {metrics.map(([name, value]) => (
              <div key={name}>
                {name}
                <b>{value}</b>
              </div>
            ))}
          </div>
          <div className="run-meter">
            <div className="flex justify-between gap-2">
              <span>
                {server
                  ? t("Lỗi 5xx mỗi phút", "5xx per minute")
                  : t("Hàng đợi mỗi phút", "Requests queued per minute")}
              </span>
              <span>09:{String(cursor).padStart(2, "0")}</span>
            </div>
            <div className="run-bars">
              {rows.map((r, n) => (
                <button
                  key={n}
                  aria-pressed={n === cursor}
                  onClick={() => seek(n)}
                  aria-label={t("Xem phút ", "View minute ") + n}
                  style={{ opacity: n > cursor ? 0.4 : 1 }}
                >
                  <span
                    style={{
                      height:
                        Math.max(
                          5,
                          100 * (server ? r.errors / 360 : r.queued / 60),
                        ) + "%",
                      background: r.status === 503 ? "#f49b89" : "#8bc1d4",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div>
          <div className="lesson-number">
            <Clock3 size={16} />
            {t("Phút", "Minute")} {cursor} ·{" "}
            {first ? t("Mốc ban đầu", "Baseline") : actions[s.action][+en]}
          </div>
          <div aria-live="polite">
            <h2>
              {first
                ? t("Trước khi có cảnh báo", "Before the alert")
                : done
                  ? t("Đã xác minh phục hồi", "Recovery verified")
                  : s.stable
                    ? t("Theo dõi sau xử lý", "Verify the fix")
                    : server
                      ? t("Dịch vụ cần kiểm tra", "Check service health")
                      : s.status === 503
                        ? t(
                            "Khách không mở được web",
                            "Visitors cannot load the page",
                          )
                        : t("Trang đang chậm", "Page slowing down")}
            </h2>
            <p className="lab-intro">{readout(s, prev, en, server)}</p>
          </div>
          <ul className="targets">
            {[
              ...checks,
              [
                t("Ổn định", "Stable") +
                  " " +
                  s.stable +
                  "/3 " +
                  t("phút", "min"),
                done,
              ] as const,
            ].map(([label, ok]) => (
              <li key={label}>
                {ok && !first ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Circle size={16} />
                )}
                {label}
              </li>
            ))}
          </ul>
          <div className="run-buttons">
            {done ? (
              <button className="lab-action" onClick={onNext}>
                {server
                  ? t("Luyện đọc số liệu", "Practice diagnosis")
                  : t("Phân tích ca 403 riêng", "Study a separate 403 case")}
                <ArrowRight size={17} />
              </button>
            ) : (
              <button
                className="lab-action"
                onClick={() => act(first ? "start" : "wait")}
                disabled={cursor >= 59}
              >
                {first
                  ? t("Bắt đầu ca trực", "Start shift")
                  : actions.wait[+en]}
                <ArrowRight size={16} />
              </button>
            )}
            {!first &&
              !done &&
              ops.map((op) => (
                <button
                  key={op}
                  disabled={
                    cursor >= 59 ||
                    (op === "limit" && s.limited) ||
                    (op === "archive" && s.disk < 95) ||
                    (op === "rollback" && s.version === 8)
                  }
                  onClick={() => act(op)}
                >
                  {actions[op][+en]}
                </button>
              ))}
          </div>
          {cursor >= 59 && (
            <p>
              {t(
                "Hết ca. Xem lại một phút trước để thử cách khác.",
                "Shift ended. Rewind to try another action.",
              )}
            </p>
          )}
          <p className="mt-3 text-sm text-muted-foreground">
            {t(
              "Dữ liệu giả lập. Mỗi thao tác xử lý mất một phút.",
              "Simulated data. Each intervention costs one minute.",
            )}
          </p>
        </div>
      </section>
      <div className="lab-tools">
        <button disabled={first} onClick={() => seek(cursor - 1)}>
          <Undo2 size={16} />
          {t("Lùi một phút", "Rewind")}
        </button>
        <button onClick={() => reset(scenario)}>
          <RotateCcw size={16} />
          {t("Làm lại", "Reset")}
        </button>
        <a
          download={scenario + "-log.json"}
          href={
            "data:application/json;charset=utf-8," + encodeURIComponent(history)
          }
        >
          <Download size={16} />
          {t("Tải nhật ký", "Export log")}
        </a>
      </div>
      <details className="lab-file">
        <summary>
          {t("Nhật ký quyết định", "Decision history")} · {rows.length}
        </summary>
        <p>
          {t(
            "Chọn một phút để xem lại. Thao tác mới sẽ thay các mốc sau đó.",
            "Select a minute to review it. A new action replaces later entries.",
          )}
        </p>
        {rows.map((r, n) => (
          <button
            key={n}
            className="history-row"
            onClick={() => seek(n)}
            aria-pressed={n === cursor}
          >
            <b>09:{String(n).padStart(2, "0")}</b>{" "}
            <span>
              {n === 0 ? t("Mốc ban đầu", "Baseline") : actions[r.action][+en]}
            </span>
            <span>
              {server
                ? "v" + r.version + " · 5xx " + r.errors + " · " + r.disk + "%"
                : "HTTP " +
                  r.status +
                  " · " +
                  t("chờ ", "queue ") +
                  r.queued +
                  " · " +
                  t("từ chối ", "rejected ") +
                  r.rejected}
            </span>
          </button>
        ))}
      </details>
      <details className="lab-file">
        <summary>
          {t("Mã nguồn và cách tính", "Source and calculations")} ·{" "}
          {server ? "health.js" : "queue.js"}
        </summary>
        {server ? (
          <>
            <pre>{`function healthy(errors, total, disk) {
  return total > 0 && errors / total < 0.01 && disk < 95
}
healthy(${s.errors}, 2000, ${s.disk}) // ${s.errors < 20 && s.disk < 95}`}</pre>
            <p>
              {t(
                "Mỗi phút có 2.000 yêu cầu. 19 lỗi vẫn đạt, 20 lỗi là đúng 1% nên trượt. Không có lưu lượng thì không thể xác minh. Ba phút liên tục là tiêu chí riêng của bài này.",
                "With 2,000 requests, 19 failures pass and 20 hit the strict 1% boundary. No traffic is inconclusive. This exercise requires three consecutive passes.",
              )}
            </p>
          </>
        ) : (
          <>
            <pre>{`function sample(queue, accepted, capacity) {
  const pending = Math.max(0, queue + accepted - capacity)
  return { queue: Math.min(60, pending),
    rejected: Math.max(0, pending - 60),
    probe: pending >= 60 ? 503 : 200 }
}
sample(${prev?.queued ?? 0}, ${s.accepted}, ${s.capacity})
// queue: ${s.queued}, rejected: ${s.rejected}, probe: ${s.status}`}</pre>
            <p>
              {t(
                "Phép thử mở trang là một lượt riêng sau mỗi phút. Khi đủ 60 chỗ chờ, lượt thử bị từ chối ngay cả khi chưa có yêu cầu nào tràn. Mã 503 không tự chứng minh có tấn công.",
                "The page probe is a separate visitor after each minute. At 60 queued requests it fails even before overflow. A 503 alone cannot prove an attack.",
              )}
            </p>
            <a
              className="block px-5 pb-4 underline"
              href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503"
            >
              MDN · HTTP 503
            </a>
          </>
        )}
      </details>
    </>
  );
}
