"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  AudioLines,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  ADS_RAW_ORDERS,
  DEEP_LAB_PASS_THRESHOLD,
  SOC_100_SAMPLES,
  SOC_SAMPLE_EVENTS,
  checkAabbOverlap,
  generateServerRecoveryDataset,
  generateWebIncidentDataset,
  gradeAdsLab,
  gradeEnglishReportLab,
  gradeGameLab,
  gradeIamLab,
  gradeServerRecoveryLab,
  gradeSocLab,
  gradeWebIncidentLab,
  simulateGameMotionAtFps,
  type DeepLabGradeResult,
  type DeepLabHint,
  type DeepLabSourceRef,
  type IamCellKey,
  type ServerRecoverySeed,
  type WebIncidentSeed,
} from "@/lib/academy/deep-labs";

const DEEP_SLUGS = new Set([
  "web-defense",
  "server-recovery",
  "identity-review",
  "telemetry",
  "soc-triage",
  "game-development",
  "ads-performance",
  "technical-english",
]);

export function hasDeepLabWorkbench(slug: string): boolean {
  return DEEP_SLUGS.has(slug);
}

function RubricCard({
  grade,
  en,
}: {
  grade: DeepLabGradeResult;
  en: boolean;
}) {
  return (
    <div
      data-testid="deep-lab-grade-result"
      role="status"
      aria-live="polite"
      className={`space-y-3 rounded-2xl border-2 p-4 text-xs ${
        grade.passed
          ? "border-emerald-500/60 bg-emerald-500/10"
          : "border-amber-500/60 bg-amber-500/10"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {grade.passed ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <XCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          )}
          <strong className="text-sm">
            {grade.passed
              ? en
                ? `Practice Passed · ${grade.score}/${grade.maxScore}`
                : `Đạt bài thực hành · ${grade.score}/${grade.maxScore}`
              : en
                ? `Needs Revision · ${grade.score}/${grade.maxScore} (Threshold ${DEEP_LAB_PASS_THRESHOLD} + core criteria)`
                : `Chưa đạt · ${grade.score}/${grade.maxScore} (Cần ≥ ${DEEP_LAB_PASS_THRESHOLD} & đủ điều kiện cốt lõi)`}
          </strong>
        </div>
        <span className="rounded-full bg-background px-2.5 py-0.5 font-mono text-[11px] font-bold">
          {grade.mandatoryPassed
            ? en
              ? "Core checks: PASS"
              : "Điều kiện cốt lõi: ĐẠT"
            : en
              ? "Core checks: MISSING"
              : "Thiếu điều kiện cốt lõi"}
        </span>
      </div>

      <div className="grid gap-2">
        {grade.rubric.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-start justify-between gap-2 rounded-xl border bg-background/85 p-3"
          >
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`font-bold ${
                    item.passed
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {item.passed ? "✓" : "✕"} {en ? item.labelEn : item.labelVi}
                </span>
                {item.mandatory ? (
                  <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                    {en ? "Core" : "Cốt lõi"}
                  </span>
                ) : null}
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {item.autoGraded
                    ? en
                      ? "Auto-graded"
                      : "Tự chấm đo được"
                    : en
                      ? "Self / Reviewer check"
                      : "Tự nhận xét / Người chấm"}
                </span>
              </div>
              <p className="text-muted-foreground">
                {en ? item.feedbackEn : item.feedbackVi}
              </p>
            </div>
            <span className="shrink-0 font-mono font-extrabold">
              {item.points}/{item.maxPoints}
            </span>
          </div>
        ))}
      </div>

      {grade.manualReviewNoteVi ? (
        <p className="text-[11px] text-muted-foreground">
          {en ? grade.manualReviewNoteEn : grade.manualReviewNoteVi}
        </p>
      ) : null}
    </div>
  );
}

function ProgressiveHints({
  hints,
  en,
}: {
  hints: readonly DeepLabHint[];
  en: boolean;
}) {
  const [shown, setShown] = React.useState(0);
  return (
    <div className="space-y-2 rounded-2xl border bg-muted/30 p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <HelpCircle className="h-4 w-4 text-cyan-600" aria-hidden="true" />
          {en
            ? `Progressive Hints (${shown}/${hints.length})`
            : `Gợi ý mở dần (${shown}/${hints.length})`}
        </span>
        <div className="flex gap-2">
          {shown < hints.length ? (
            <button
              type="button"
              data-testid="reveal-hint-btn"
              onClick={() => setShown((s) => Math.min(hints.length, s + 1))}
              className="rounded-lg bg-cyan-600 px-3 py-1 font-bold text-white hover:bg-cyan-700"
            >
              {en ? `Show Hint ${shown + 1}` : `Mở gợi ý ${shown + 1}`}
            </button>
          ) : null}
          {shown > 0 ? (
            <button
              type="button"
              onClick={() => setShown(0)}
              className="rounded-lg border px-2.5 py-1 font-semibold hover:bg-accent"
            >
              {en ? "Hide" : "Ẩn"}
            </button>
          ) : null}
        </div>
      </div>
      {hints.slice(0, shown).map((h) => (
        <p
          key={h.level}
          className="rounded-xl border bg-background p-2.5 leading-relaxed"
        >
          <strong className="text-cyan-700 dark:text-cyan-300">
            {en ? `Hint ${h.level}: ` : `Gợi ý ${h.level}: `}
          </strong>
          {en ? h.en : h.vi}
        </p>
      ))}
    </div>
  );
}

function SourcesAndTransfer({
  transferVi,
  transferEn,
  sources,
  en,
}: {
  transferVi: string;
  transferEn: string;
  sources: readonly DeepLabSourceRef[];
  en: boolean;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-1.5 rounded-2xl border bg-card p-4 text-xs">
        <p className="inline-flex items-center gap-1.5 font-extrabold text-cyan-700 dark:text-cyan-300">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {en ? "Transfer Challenge" : "Bài chuyển giao sang tình huống mới"}
        </p>
        <p className="leading-relaxed text-muted-foreground">
          {en ? transferEn : transferVi}
        </p>
      </div>
      <div className="space-y-2 rounded-2xl border bg-card p-4 text-xs">
        <p className="font-extrabold">
          {en ? "Verified Primary Sources" : "Tài liệu gốc đã đối chiếu"}
        </p>
        {sources.map((s) => (
          <div key={s.url} className="space-y-0.5 text-[11px]">
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-cyan-700 underline dark:text-cyan-300"
            >
              {s.title} · {s.chapter}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <p className="text-muted-foreground">
              {en ? `Checked ${s.verifiedOn}: ${s.authoredNoteEn}` : `Kiểm tra ${s.verifiedOn}: ${s.authoredNoteVi}`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// LAB 1: WEB INCIDENT INTERACTIVE WORKBENCH
// ----------------------------------------------------------------------------
function WebIncidentWorkbench({ en, storageKey }: { en: boolean; storageKey: string }) {
  const [seed, setSeed] = React.useState<WebIncidentSeed>("baseline");
  const dataset = React.useMemo(() => generateWebIncidentDataset(seed), [seed]);

  const [statusFilter, setStatusFilter] = React.useState<"all" | "200" | "403">("all");
  const [authFilter, setAuthFilter] = React.useState<"all" | "ALLOW" | "DENY" | "MISSING_TRACE">("all");
  const [roleFilter, setRoleFilter] = React.useState<string>("all");
  const [hourFilter, setHourFilter] = React.useState<string>("all");
  const [idSearch, setIdSearch] = React.useState("");

  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [missingPct, setMissingPct] = React.useState("");
  const [conclusion, setConclusion] = React.useState<
    "reconcile_missing_no_proven_leak" | "all_200_are_data_leak" | "ignore_because_403_blocked"
  >("all_200_are_data_leak");
  const [matrix, setMatrix] = React.useState({
    ownerStatus: 200,
    ownerRows: 1,
    guestStatus: 200,
    guestRows: 0,
    tutorStatus: 200,
    tutorRows: 1,
  });
  const [handoverOwner, setHandoverOwner] = React.useState("");
  const [handoverRecheck, setHandoverRecheck] = React.useState("");
  const [handoverNote, setHandoverNote] = React.useState("");
  const [grade, setGrade] = React.useState<DeepLabGradeResult | null>(null);

  // Restore saved state across reload & VI/EN toggle
  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && typeof saved === "object") {
        if (saved.seed) setSeed(saved.seed);
        if (Array.isArray(saved.selectedIds)) setSelectedIds(saved.selectedIds);
        if (typeof saved.missingPct === "string") setMissingPct(saved.missingPct);
        if (saved.conclusion) setConclusion(saved.conclusion);
        if (saved.matrix) setMatrix(saved.matrix);
        if (typeof saved.handoverOwner === "string") setHandoverOwner(saved.handoverOwner);
        if (typeof saved.handoverRecheck === "string") setHandoverRecheck(saved.handoverRecheck);
        if (typeof saved.handoverNote === "string") setHandoverNote(saved.handoverNote);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  React.useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          seed,
          selectedIds,
          missingPct,
          conclusion,
          matrix,
          handoverOwner,
          handoverRecheck,
          handoverNote,
        }),
      );
    } catch {
      // ignore
    }
  }, [
    storageKey,
    seed,
    selectedIds,
    missingPct,
    conclusion,
    matrix,
    handoverOwner,
    handoverRecheck,
    handoverNote,
  ]);

  const filtered = React.useMemo(() => {
    const q = idSearch.trim().toLowerCase();
    return dataset.records.filter((r) => {
      if (statusFilter !== "all" && String(r.httpStatus) !== statusFilter) return false;
      if (authFilter !== "all" && r.authDecision !== authFilter) return false;
      if (roleFilter !== "all" && r.role !== roleFilter) return false;
      if (hourFilter !== "all" && String(r.hourUtc) !== hourFilter) return false;
      if (q && !r.requestId.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [dataset.records, statusFilter, authFilter, roleFilter, hourFilter, idSearch]);

  const toggleId = (reqId: string) => {
    setGrade(null);
    setSelectedIds((prev) =>
      prev.includes(reqId) ? prev.filter((x) => x !== reqId) : [...prev, reqId],
    );
  };

  const selectAllFilteredUnique = () => {
    setGrade(null);
    const ids = Array.from(new Set(filtered.map((r) => r.requestId)));
    setSelectedIds(ids);
  };

  const runGrade = () => {
    setGrade(
      gradeWebIncidentLab(dataset, {
        selectedIds,
        missingPercentInput: Number(missingPct),
        conclusionChoice: conclusion,
        matrix,
        handoverOwner,
        handoverRecheck,
        handoverNote,
      }),
    );
  };

  return (
    <div className="space-y-5">
      {/* Variant Selector + KPI Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/30 p-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold">
            {en ? "Dataset Seed:" : "Bộ dữ liệu giả lập:"}
          </span>
          {(["baseline", "variant_denom", "variant_tz"] as WebIncidentSeed[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={seed === s}
              onClick={() => {
                setSeed(s);
                setSelectedIds([]);
                setGrade(null);
              }}
              className={`rounded-lg border px-2.5 py-1 font-bold ${
                seed === s ? "border-cyan-500 bg-cyan-600 text-white" : "bg-background hover:bg-accent"
              }`}
            >
              {s === "baseline"
                ? en
                  ? "Baseline (200+48)"
                  : "Chuẩn (200+48)"
                : s === "variant_denom"
                  ? en
                    ? "Variant A (250 + dup)"
                    : "Biến thể A (250 + trùng)"
                  : en
                    ? "Variant B (+07:00 TZ)"
                    : "Biến thể B (Lệch múi giờ)"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-[11px] font-bold">
          <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
            HTTP 200: {dataset.successTotal}
          </span>
          <span className="rounded bg-amber-500/15 px-2 py-0.5 text-amber-800 dark:text-amber-300">
            HTTP 403 (tập riêng): {dataset.deniedTotal}
          </span>
          <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-cyan-800 dark:text-cyan-300">
            {en ? "Flagged IDs:" : "ID đã chọn:"} {selectedIds.length}
          </span>
        </div>
      </div>

      {/* Filterable Log Table */}
      <div className="space-y-3 rounded-2xl border bg-card p-4">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5 text-xs">
          <input
            type="search"
            aria-label="Lọc theo Request ID"
            value={idSearch}
            onChange={(e) => setIdSearch(e.target.value)}
            placeholder="Tìm Request ID (REQ-200...)"
            className="rounded-xl border bg-background px-2.5 py-2"
          />
          <select
            aria-label="Lọc HTTP status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "200" | "403")}
            className="rounded-xl border bg-background px-2.5 py-2 font-semibold"
          >
            <option value="all">Mọi HTTP status ({dataset.records.length})</option>
            <option value="200">HTTP 200 (Tập thành công)</option>
            <option value="403">HTTP 403 (Tập từ chối riêng)</option>
          </select>
          <select
            aria-label="Lọc quyết định quyền"
            data-testid="web-inc-auth-filter"
            value={authFilter}
            onChange={(e) =>
              setAuthFilter(e.target.value as "all" | "ALLOW" | "DENY" | "MISSING_TRACE")
            }
            className="rounded-xl border bg-background px-2.5 py-2 font-semibold"
          >
            <option value="all">Mọi dấu vết quyền</option>
            <option value="MISSING_TRACE">MISSING_TRACE (Thiếu đối chiếu)</option>
            <option value="ALLOW">ALLOW (Khớp quyền)</option>
            <option value="DENY">DENY (Từ chối)</option>
          </select>
          <select
            aria-label="Lọc theo vai trò"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border bg-background px-2.5 py-2 font-semibold"
          >
            <option value="all">Mọi vai trò</option>
            <option value="owner">owner</option>
            <option value="guest">guest</option>
            <option value="tutor">tutor</option>
            <option value="admin">admin</option>
          </select>
          <select
            aria-label="Lọc theo giờ UTC"
            value={hourFilter}
            onChange={(e) => setHourFilter(e.target.value)}
            className="rounded-xl border bg-background px-2.5 py-2 font-semibold"
          >
            <option value="all">Mọi giờ (08–11h UTC)</option>
            <option value="8">08:00 UTC</option>
            <option value="9">09:00 UTC</option>
            <option value="10">10:00 UTC</option>
            <option value="11">11:00 UTC</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">
            {en
              ? `Showing ${Math.min(filtered.length, 30)} of ${filtered.length} matching records`
              : `Hiển thị ${Math.min(filtered.length, 30)}/${filtered.length} bản ghi khớp lọc`}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              data-testid="web-inc-select-filtered-btn"
              disabled={filtered.length === 0 || filtered.length > 30}
              onClick={selectAllFilteredUnique}
              className="rounded-lg border border-cyan-500/50 bg-cyan-500/10 px-3 py-1 font-bold text-cyan-800 hover:bg-cyan-500/20 disabled:opacity-40 dark:text-cyan-200"
            >
              {en ? "Flag all filtered unique IDs" : "Chọn toàn bộ ID duy nhất đang lọc"}
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="rounded-lg border px-2.5 py-1 font-semibold hover:bg-accent"
            >
              {en ? "Clear selection" : "Bỏ chọn hết"}
            </button>
          </div>
        </div>

        <div className="max-h-64 overflow-auto rounded-xl border">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="sticky top-0 bg-muted">
              <tr>
                <th className="p-2">Chọn</th>
                <th className="p-2">Request ID</th>
                <th className="p-2">Timestamp</th>
                <th className="p-2">Role</th>
                <th className="p-2">HTTP</th>
                <th className="p-2">Rows</th>
                <th className="p-2">Auth Decision</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 30).map((row, idx) => {
                const checked = selectedIds.includes(row.requestId);
                return (
                  <tr
                    key={`${row.requestId}-${idx}`}
                    className={`border-t ${
                      row.authDecision === "MISSING_TRACE" ? "bg-amber-500/5" : ""
                    }`}
                  >
                    <td className="p-2">
                      <input
                        type="checkbox"
                        aria-label={`Chọn ${row.requestId}`}
                        checked={checked}
                        onChange={() => toggleId(row.requestId)}
                        className="accent-cyan-600"
                      />
                    </td>
                    <td className="p-2 font-bold">
                      {row.requestId}
                      {row.isDuplicate ? (
                        <span className="ml-1 rounded bg-rose-500/20 px-1 text-[9px] text-rose-600">
                          DUP
                        </span>
                      ) : null}
                    </td>
                    <td className="p-2 text-muted-foreground">{row.timestampIso}</td>
                    <td className="p-2">{row.role}</td>
                    <td className="p-2">{row.httpStatus}</td>
                    <td className="p-2">{row.rowsReturned}</td>
                    <td className="p-2">
                      <span
                        className={`rounded px-1.5 py-0.5 font-bold ${
                          row.authDecision === "MISSING_TRACE"
                            ? "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                            : row.authDecision === "ALLOW"
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-slate-500/20"
                        }`}
                      >
                        {row.authDecision}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submission Form: % + 3-Role Matrix + Bounded Conclusion + Handover */}
      <div className="grid gap-4 md:grid-cols-2 text-xs">
        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <label className="block space-y-1">
            <span className="font-bold">
              {en
                ? "1. Missing-trace percentage of successful (HTTP 200) responses (%)"
                : "1. Tỷ lệ phần trăm thiếu dấu vết trên tập phản hồi thành công (%)"}
            </span>
            <input
              data-testid="web-inc-pct-input"
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={missingPct}
              onChange={(e) => {
                setMissingPct(e.target.value);
                setGrade(null);
              }}
              placeholder="Ví dụ: 5"
              className="w-36 rounded-xl border bg-background px-3 py-2 font-mono"
            />
          </label>

          <fieldset className="space-y-1.5">
            <legend className="font-bold">
              {en ? "2. Bounded Conclusion" : "2. Kết luận có giới hạn"}
            </legend>
            {(
              [
                [
                  "reconcile_missing_no_proven_leak",
                  en
                    ? "Separate missing-trace IDs for reconciliation; HTTP 200 alone (especially 0-row) does not prove exposure."
                    : "Tách các ID thiếu dấu vết để đối soát; HTTP 200 đơn lẻ (kể cả 0 bản ghi) chưa chứng minh lộ dữ liệu.",
                ],
                [
                  "all_200_are_data_leak",
                  en
                    ? "Every HTTP 200 response proves confirmed data leakage immediately."
                    : "Mọi phản hồi HTTP 200 đều chứng minh chắc chắn đã rò rỉ dữ liệu.",
                ],
                [
                  "ignore_because_403_blocked",
                  en
                    ? "Because 48 requests got 403, close incident without reconciling missing logs."
                    : "Do đã chặn được 48 lượt 403 nên đóng sự cố, bỏ qua các dòng thiếu dấu vết.",
                ],
              ] as const
            ).map(([val, label]) => (
              <label key={val} className="flex cursor-pointer items-start gap-2 rounded-xl border p-2.5">
                <input
                  type="radio"
                  name="web-inc-conclusion"
                  checked={conclusion === val}
                  onChange={() => {
                    setConclusion(val);
                    setGrade(null);
                  }}
                  className="mt-0.5 accent-cyan-600"
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <p className="font-bold">
            {en
              ? "3. Three-Role Regression Matrix (Private Student Record)"
              : "3. Ma trận kiểm thử hồi quy 3 vai trò (Bản ghi học viên riêng tư)"}
          </p>
          <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
            <span className="font-bold">Role</span>
            <span className="font-bold">Expected HTTP</span>
            <span className="font-bold">Expected Rows</span>

            {(
              [
                ["owner", "ownerStatus", "ownerRows"],
                ["guest", "guestStatus", "guestRows"],
                ["tutor (unassigned)", "tutorStatus", "tutorRows"],
              ] as const
            ).map(([label, sKey, rKey]) => (
              <React.Fragment key={label}>
                <span className="self-center font-semibold">{label}</span>
                <select
                  aria-label={`${label} status`}
                  value={matrix[sKey]}
                  onChange={(e) =>
                    setMatrix((m) => ({ ...m, [sKey]: Number(e.target.value) }))
                  }
                  className="rounded-lg border bg-background px-2 py-1"
                >
                  <option value={200}>200</option>
                  <option value={403}>403</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={5}
                  aria-label={`${label} rows`}
                  value={matrix[rKey]}
                  onChange={(e) =>
                    setMatrix((m) => ({ ...m, [rKey]: Number(e.target.value) }))
                  }
                  className="rounded-lg border bg-background px-2 py-1"
                />
              </React.Fragment>
            ))}
          </div>

          <div className="space-y-2 border-t pt-2.5">
            <p className="font-bold">{en ? "4. Handover Brief" : "4. Bàn giao đối soát"}</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={handoverOwner}
                onChange={(e) => setHandoverOwner(e.target.value)}
                placeholder={en ? "Owner (e.g. An)" : "Người phụ trách (vd: An)"}
                className="rounded-xl border bg-background px-2.5 py-1.5"
              />
              <input
                type="text"
                value={handoverRecheck}
                onChange={(e) => setHandoverRecheck(e.target.value)}
                placeholder={en ? "Recheck (e.g. 10:30 UTC)" : "Mốc kiểm lại (vd: 10:30)"}
                className="rounded-xl border bg-background px-2.5 py-1.5"
              />
            </div>
            <textarea
              rows={2}
              value={handoverNote}
              onChange={(e) => setHandoverNote(e.target.value)}
              placeholder={
                en
                  ? "Summarize scope, reconciliation plan, and evidence limits..."
                  : "Tóm tắt phạm vi đối soát, giới hạn bằng chứng và bước tiếp theo..."
              }
              className="w-full rounded-xl border bg-background p-2"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-testid="web-inc-grade-btn"
          onClick={runGrade}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-cyan-600 px-5 text-xs font-extrabold text-white hover:bg-cyan-700"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {en ? "Grade Deep Lab (100 pts)" : "Chấm bài thực hành (Thang 100)"}
        </button>
      </div>

      {grade ? <RubricCard grade={grade} en={en} /> : null}
      <ProgressiveHints hints={dataset.hints} en={en} />
      <SourcesAndTransfer
        transferVi={dataset.transferPromptVi}
        transferEn={dataset.transferPromptEn}
        sources={dataset.sources}
        en={en}
      />
    </div>
  );
}

// ----------------------------------------------------------------------------
// LAB 2: SERVER RECOVERY 15-MINUTE TELEMETRY WORKBENCH
// ----------------------------------------------------------------------------
function ServerRecoveryWorkbench({ en, storageKey }: { en: boolean; storageKey: string }) {
  const [seed, setSeed] = React.useState<ServerRecoverySeed>("baseline");
  const dataset = React.useMemo(() => generateServerRecoveryDataset(seed), [seed]);

  const [markedMinute, setMarkedMinute] = React.useState<number | null>(null);
  const [rolledBack, setRolledBack] = React.useState(false);
  const [maxAllowed, setMaxAllowed] = React.useState("");
  const [boundary20, setBoundary20] = React.useState<"pass" | "fail">("pass");
  const [zeroTraffic, setZeroTraffic] = React.useState<
    "undefined_wait_traffic" | "zero_percent_pass"
  >("zero_percent_pass");
  const [closure, setClosure] = React.useState<
    "close_release_track_disk_separately" | "close_all_immediately" | "delete_logs_to_free_disk"
  >("close_all_immediately");
  const [owner, setOwner] = React.useState("");
  const [recheck, setRecheck] = React.useState("");
  const [stopCond, setStopCond] = React.useState("");
  const [grade, setGrade] = React.useState<DeepLabGradeResult | null>(null);

  React.useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (s && typeof s === "object") {
        if (s.seed) setSeed(s.seed);
        if (typeof s.markedMinute === "number") setMarkedMinute(s.markedMinute);
        if (typeof s.rolledBack === "boolean") setRolledBack(s.rolledBack);
        if (typeof s.maxAllowed === "string") setMaxAllowed(s.maxAllowed);
        if (s.boundary20) setBoundary20(s.boundary20);
        if (s.zeroTraffic) setZeroTraffic(s.zeroTraffic);
        if (s.closure) setClosure(s.closure);
        if (typeof s.owner === "string") setOwner(s.owner);
        if (typeof s.recheck === "string") setRecheck(s.recheck);
        if (typeof s.stopCond === "string") setStopCond(s.stopCond);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  React.useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          seed,
          markedMinute,
          rolledBack,
          maxAllowed,
          boundary20,
          zeroTraffic,
          closure,
          owner,
          recheck,
          stopCond,
        }),
      );
    } catch {
      // ignore
    }
  }, [storageKey, seed, markedMinute, rolledBack, maxAllowed, boundary20, zeroTraffic, closure, owner, recheck, stopCond]);

  const activeWindows = rolledBack
    ? dataset.windowsAfterRollback
    : dataset.windowsBeforeRollback;

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/30 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold">{en ? "Scenario:" : "Biến thể:"}</span>
          {(["baseline", "variant_canary"] as ServerRecoverySeed[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={seed === s}
              onClick={() => {
                setSeed(s);
                setRolledBack(false);
                setGrade(null);
              }}
              className={`rounded-lg border px-2.5 py-1 font-bold ${
                seed === s ? "border-cyan-500 bg-cyan-600 text-white" : "bg-background"
              }`}
            >
              {s === "baseline"
                ? "Chuẩn (2.000 req · <1%)"
                : "Biến thể Canary (5.000 req · <0,5%)"}
            </button>
          ))}
        </div>
        <button
          type="button"
          data-testid="srv-rollback-btn"
          aria-pressed={rolledBack}
          onClick={() => {
            setRolledBack((r) => !r);
            setGrade(null);
          }}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 font-extrabold text-white ${
            rolledBack ? "bg-emerald-600 hover:bg-emerald-700" : "bg-orange-600 hover:bg-orange-700"
          }`}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {rolledBack
            ? en
              ? "Rollback Active (Viewing Post-Rollback v8)"
              : "Đang xem Sau quay lui (v8) — Bấm xem Trước"
            : en
              ? "Simulate Rollback v9 → v8"
              : "Chạy mô phỏng quay lui v9 → v8"}
        </button>
      </div>

      {/* 15 one-minute telemetry table + clickable release marker */}
      <div className="rounded-2xl border bg-card p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold">
            {en
              ? "15 One-Minute Windows — Click the exact v9 release minute:"
              : "15 cửa sổ 1 phút — Bấm chọn đúng mốc phát hành v9:"}
          </p>
          <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-mono font-bold text-rose-700 dark:text-rose-300">
            Disk: 96% ({rolledBack ? "VẪN 96% sau rollback!" : "Nguy cơ đầy đĩa"})
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="bg-muted">
              <tr>
                <th className="p-2">Cửa sổ</th>
                <th className="p-2">Ver</th>
                <th className="p-2">Traffic</th>
                <th className="p-2">5xx</th>
                <th className="p-2">Error %</th>
                <th className="p-2">p95</th>
                <th className="p-2">Disk</th>
                <th className="p-2">Đánh dấu</th>
              </tr>
            </thead>
            <tbody>
              {activeWindows.map((w) => {
                const isMarked = markedMinute === w.minute;
                return (
                  <tr
                    key={w.minute}
                    className={`border-t ${
                      isMarked
                        ? "bg-cyan-500/15"
                        : w.requests === 0
                          ? "bg-slate-500/10"
                          : (w.errorPct ?? 0) >= 1
                            ? "bg-orange-500/10"
                            : ""
                    }`}
                  >
                    <td className="p-2 font-bold">{w.label}</td>
                    <td className="p-2">{w.version}</td>
                    <td className="p-2">{w.requests}</td>
                    <td className="p-2">{w.errors5xx}</td>
                    <td className="p-2 font-bold">
                      {w.errorPct === null ? "N/A (0 req)" : `${w.errorPct}%`}
                    </td>
                    <td className="p-2">{w.p95Ms ? `${w.p95Ms}ms` : "—"}</td>
                    <td className="p-2 font-bold text-orange-600 dark:text-orange-300">
                      {w.diskPct}%
                    </td>
                    <td className="p-2">
                      <button
                        type="button"
                        data-testid={`srv-mark-min-${w.minute}`}
                        onClick={() => {
                          setMarkedMinute(w.minute);
                          setGrade(null);
                        }}
                        className={`rounded-lg border px-2 py-0.5 font-sans text-[11px] font-bold ${
                          isMarked
                            ? "border-cyan-500 bg-cyan-600 text-white"
                            : "bg-background hover:bg-accent"
                        }`}
                      >
                        {isMarked ? "★ Mốc v9" : "Chọn"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quantitative boundary + closure + handover */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <label className="block space-y-1">
            <span className="font-bold">
              {en
                ? `Max 5xx errors strictly under ${dataset.thresholdPct}% of ${dataset.verifyRequests.toLocaleString("en-US")} requests:`
                : `Với ${dataset.verifyRequests.toLocaleString("vi-VN")} yêu cầu và ngưỡng DƯỚI ${dataset.thresholdPct}%, tối đa bao nhiêu lỗi 5xx vẫn ĐẠT?`}
            </span>
            <input
              data-testid="srv-max-errors-input"
              type="number"
              value={maxAllowed}
              onChange={(e) => setMaxAllowed(e.target.value)}
              placeholder={String(dataset.maxAllowedErrors)}
              className="w-32 rounded-xl border bg-background px-3 py-2 font-mono"
            />
          </label>

          <div className="space-y-1.5">
            <span className="block font-bold">
              {en
                ? `Does exactly ${dataset.failingBoundaryErrors} errors pass?`
                : `Nếu xuất hiện đúng ${dataset.failingBoundaryErrors} lỗi 5xx thì ĐẠT hay TRƯỢT?`}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                aria-pressed={boundary20 === "pass"}
                onClick={() => setBoundary20("pass")}
                className={`rounded-xl border px-3 py-1.5 font-bold ${boundary20 === "pass" ? "border-cyan-500 bg-cyan-500/15" : ""}`}
              >
                Đạt (Pass)
              </button>
              <button
                type="button"
                data-testid="srv-boundary-fail-btn"
                aria-pressed={boundary20 === "fail"}
                onClick={() => setBoundary20("fail")}
                className={`rounded-xl border px-3 py-1.5 font-bold ${boundary20 === "fail" ? "border-cyan-500 bg-cyan-500/15" : ""}`}
              >
                Trượt (Fail — đúng bằng {dataset.thresholdPct}%)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block font-bold">
              Cửa sổ T+11 có 0 lưu lượng (0 req) có được xem là &ldquo;0% lỗi đạt chuẩn&rdquo; không?
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="srv-zero-undefined-btn"
                aria-pressed={zeroTraffic === "undefined_wait_traffic"}
                onClick={() => setZeroTraffic("undefined_wait_traffic")}
                className={`rounded-xl border px-3 py-1.5 font-bold ${zeroTraffic === "undefined_wait_traffic" ? "border-cyan-500 bg-cyan-500/15" : ""}`}
              >
                Không xác định — phải chờ có lưu lượng thực
              </button>
              <button
                type="button"
                aria-pressed={zeroTraffic === "zero_percent_pass"}
                onClick={() => setZeroTraffic("zero_percent_pass")}
                className={`rounded-xl border px-3 py-1.5 font-bold ${zeroTraffic === "zero_percent_pass" ? "border-cyan-500 bg-cyan-500/15" : ""}`}
              >
                Tính 0% lỗi, đạt ngay
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <fieldset className="space-y-1.5">
            <legend className="font-bold">Quyết định đóng sự cố &amp; Ổ đĩa 96%</legend>
            {(
              [
                [
                  "close_release_track_disk_separately",
                  "Giữ nhật ký, xác nhận v8 ổn định < 1% và mở luồng riêng xử lý ổ đĩa 96%.",
                ],
                [
                  "close_all_immediately",
                  "Dịch vụ v8 đã chạy nên đóng sạch mọi cảnh báo kể cả ổ đĩa 96%.",
                ],
                [
                  "delete_logs_to_free_disk",
                  "Xóa toàn bộ log hệ thống ngay để hạ dung lượng đĩa.",
                ],
              ] as const
            ).map(([val, label]) => (
              <label key={val} className="flex cursor-pointer items-start gap-2 rounded-xl border p-2">
                <input
                  type="radio"
                  name="srv-closure"
                  checked={closure === val}
                  onChange={() => setClosure(val)}
                  className="mt-0.5 accent-cyan-600"
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>

          <div className="space-y-2 border-t pt-2.5">
            <p className="font-bold">Kế hoạch bàn giao (bắt buộc đủ 3 mục)</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Người phụ trách (vd: Minh)"
                className="rounded-xl border bg-background px-2.5 py-1.5"
              />
              <input
                type="text"
                value={recheck}
                onChange={(e) => setRecheck(e.target.value)}
                placeholder="Mốc kiểm lại (vd: +15 phút)"
                className="rounded-xl border bg-background px-2.5 py-1.5"
              />
            </div>
            <input
              type="text"
              value={stopCond}
              onChange={(e) => setStopCond(e.target.value)}
              placeholder="Điều kiện dừng (vd: 5xx >= 1% hoặc disk >= 97%)"
              className="w-full rounded-xl border bg-background px-2.5 py-1.5"
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        data-testid="srv-grade-btn"
        onClick={() =>
          setGrade(
            gradeServerRecoveryLab(dataset, {
              markedReleaseMinute: markedMinute,
              rollbackSimulated: rolledBack,
              maxErrorsAllowedInput: Number(maxAllowed),
              boundary20PassesChoice: boundary20,
              zeroTrafficMeaningChoice: zeroTraffic,
              closureDecision: closure,
              planOwner: owner,
              planRecheck: recheck,
              planStopCondition: stopCond,
            }),
          )
        }
        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-cyan-600 px-5 text-xs font-extrabold text-white hover:bg-cyan-700"
      >
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        {en ? "Grade Recovery Lab (100 pts)" : "Chấm bài phục hồi (Thang 100)"}
      </button>

      {grade ? <RubricCard grade={grade} en={en} /> : null}
      <ProgressiveHints hints={dataset.hints} en={en} />
      <SourcesAndTransfer
        transferVi={dataset.transferPromptVi}
        transferEn={dataset.transferPromptEn}
        sources={dataset.sources}
        en={en}
      />
    </div>
  );
}

// ----------------------------------------------------------------------------
// LAB 3: IAM 2×2×3 MATRIX + SIMULATED EXPIRY CLOCK
// ----------------------------------------------------------------------------
function IamMatrixWorkbench({ en }: { en: boolean }) {
  const [allowed, setAllowed] = React.useState<IamCellKey[]>([]);
  const [clockMin, setClockMin] = React.useState(16 * 60 + 15); // 16:15
  const [testedExpired, setTestedExpired] = React.useState(false);
  const [countInput, setCountInput] = React.useState("");
  const [note, setNote] = React.useState("");
  const [grade, setGrade] = React.useState<DeepLabGradeResult | null>(null);

  const isClockExpired = clockMin >= 17 * 60;
  const clockLabel = `${String(Math.floor(clockMin / 60)).padStart(2, "0")}:${String(
    clockMin % 60,
  ).padStart(2, "0")}`;

  const toggleCell = (key: IamCellKey) => {
    setGrade(null);
    setAllowed((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const rows: {
    label: string;
    window: "active" | "expired";
    prefix: "c1_active" | "c1_expired" | "c2_active" | "c2_expired";
  }[] = [
    { label: "Lớp 1 · Trong hạn (< 17:00)", window: "active", prefix: "c1_active" },
    { label: "Lớp 1 · Hết hạn (≥ 17:00)", window: "expired", prefix: "c1_expired" },
    { label: "Lớp 2 · Trong hạn (< 17:00)", window: "active", prefix: "c2_active" },
    { label: "Lớp 2 · Hết hạn (≥ 17:00)", window: "expired", prefix: "c2_expired" },
  ];

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/30 p-3.5">
        <div className="flex items-center gap-2 font-bold">
          <Clock className="h-4 w-4 text-cyan-600" aria-hidden="true" />
          <span>Đồng hồ giả lập:</span>
          <span className="rounded-lg bg-slate-950 px-2.5 py-1 font-mono text-cyan-300">
            {clockLabel} {isClockExpired ? "(ĐÃ HẾT HẠN ≥ 17:00)" : "(TRONG HẠN)"}
          </span>
        </div>
        <input
          type="range"
          aria-label="Đồng hồ giả lập IAM"
          min={15 * 60}
          max={18 * 60}
          step={15}
          value={clockMin}
          onChange={(e) => {
            const v = Number(e.target.value);
            setClockMin(v);
            if (v >= 17 * 60) setTestedExpired(true);
          }}
          className="w-56 accent-cyan-600"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border bg-card p-4">
        <p className="mb-3 font-bold">
          Bấm bật/tắt quyền tạm thời cho Trợ giảng A (chỉ đọc &amp; nhận xét Lớp 1 trước 17:00):
        </p>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b">
              <th className="p-2">Phạm vi × Thời điểm</th>
              <th className="p-2">Đọc (Read)</th>
              <th className="p-2">Nhận xét (Comment)</th>
              <th className="p-2">Sửa điểm (Grade)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.prefix} className="border-b">
                <td className="p-2 font-semibold">{r.label}</td>
                {(["read", "comment", "grade"] as const).map((perm) => {
                  const key = `${r.prefix}_${perm}` as IamCellKey;
                  const on = allowed.includes(key);
                  const effectiveNow =
                    on && ((r.window === "active" && !isClockExpired) || (r.window === "expired" && isClockExpired));
                  return (
                    <td key={key} className="p-2">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleCell(key)}
                        className={`w-full rounded-xl border px-2.5 py-2 font-bold transition-colors ${
                          on
                            ? "border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                            : "bg-background text-muted-foreground hover:bg-accent"
                        }`}
                      >
                        {on ? "ALLOW" : "DENY"}
                        {effectiveNow ? " · Đang mở" : ""}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="font-bold">Tổng số ô ĐƯỢC PHÉP trong 12 ô:</span>
          <input
            type="number"
            value={countInput}
            onChange={(e) => setCountInput(e.target.value)}
            placeholder="2"
            className="w-28 rounded-xl border bg-background px-3 py-2 font-mono"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold">Cách xác minh thu hồi sau 17:00 (chống quyền lưu đệm):</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Thử gọi lại API Lớp 1 lúc 17:01 xác nhận 403..."
            className="w-full rounded-xl border bg-background px-3 py-2"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={() =>
          setGrade(
            gradeIamLab({
              allowedCells: allowed,
              testedExpiredClock: testedExpired,
              allowedCountInput: Number(countInput),
              handoverNote: note,
            }),
          )
        }
        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-cyan-600 px-5 font-extrabold text-white hover:bg-cyan-700"
      >
        Chấm ma trận IAM (Thang 100)
      </button>

      {grade ? <RubricCard grade={grade} en={en} /> : null}
    </div>
  );
}

// ----------------------------------------------------------------------------
// LAB 4: SOC CORRELATION & 100-SAMPLE P95 WORKBENCH
// ----------------------------------------------------------------------------
function SocTriageWorkbench({ en }: { en: boolean }) {
  const [picked, setPicked] = React.useState<string[]>([]);
  const [p95Input, setP95Input] = React.useState("");
  const [knownFacts, setKnownFacts] = React.useState("");
  const [unknownGaps, setUnknownGaps] = React.useState("");
  const [grade, setGrade] = React.useState<DeepLabGradeResult | null>(null);

  const toggleEv = (id: string) => {
    setGrade(null);
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-2xl border bg-card p-4 space-y-2.5">
        <p className="font-bold">
          1. Chọn đúng các sự kiện duy nhất thuộc TraceId <code className="text-cyan-600">T9</code> (loại bản trùng &amp; không ghép nhầm <code className="text-rose-500">T8</code> cùng giây):
        </p>
        <div className="space-y-1.5 font-mono">
          {SOC_SAMPLE_EVENTS.map((ev) => {
            const on = picked.includes(ev.eventId);
            return (
              <button
                key={ev.eventId}
                type="button"
                aria-pressed={on}
                onClick={() => toggleEv(ev.eventId)}
                className={`flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 text-left ${
                  on ? "border-cyan-500 bg-cyan-500/15" : "bg-background hover:bg-accent"
                }`}
              >
                <span>
                  {on ? "☑" : "☐"} <strong>{ev.eventId}</strong> · {ev.ts} · {ev.service}
                </span>
                <span>
                  TraceId=<strong>{ev.traceId}</strong> · {ev.latencyMs}ms
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2 rounded-2xl border bg-card p-4">
          <p className="font-bold">
            2. Bộ 100 mẫu độ trễ đã sắp tăng (94 mẫu đầu = 100 ms, 6 mẫu cuối = 900 ms)
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">
            Mẫu #1..94: {SOC_100_SAMPLES[0]}ms · Mẫu #95..100: {SOC_100_SAMPLES[94]}ms
          </p>
          <label className="block space-y-1">
            <span className="font-bold">Tính p95 (hạng ceil(0.95 × 100) = hạng 95) theo ms:</span>
            <input
              type="number"
              value={p95Input}
              onChange={(e) => setP95Input(e.target.value)}
              placeholder="900"
              className="w-32 rounded-xl border bg-background px-3 py-2 font-mono"
            />
          </label>
        </div>

        <div className="space-y-2 rounded-2xl border bg-card p-4">
          <p className="font-bold">3. Biên bản bàn giao ca (tách Điều đã biết / Chưa biết)</p>
          <textarea
            rows={2}
            value={knownFacts}
            onChange={(e) => setKnownFacts(e.target.value)}
            placeholder="Điều đã biết (vd: p95 = 900ms ở 6% yêu cầu, Trace T9 gồm edge/api/db...)"
            className="w-full rounded-xl border bg-background p-2"
          />
          <textarea
            rows={2}
            value={unknownGaps}
            onChange={(e) => setUnknownGaps(e.target.value)}
            placeholder="Điều chưa biết (vd: chưa có bằng chứng liên kết worker T8 với T9...)"
            className="w-full rounded-xl border bg-background p-2"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          setGrade(
            gradeSocLab({
              correlatedT9EventIds: picked,
              p95Input: Number(p95Input),
              knownFacts,
              unknownGaps,
            }),
          )
        }
        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-cyan-600 px-5 font-extrabold text-white hover:bg-cyan-700"
      >
        Chấm bài SOC (Thang 100)
      </button>

      {grade ? <RubricCard grade={grade} en={en} /> : null}
    </div>
  );
}

// ----------------------------------------------------------------------------
// LAB 6: GAME 30/60/120 FPS & AABB COLLISION WORKBENCH
// ----------------------------------------------------------------------------
function GamePhysicsWorkbench({ en }: { en: boolean }) {
  const [useDelta, setUseDelta] = React.useState(true);
  const [ranSim, setRanSim] = React.useState(false);
  const [errInput, setErrInput] = React.useState("");
  const [edgeChoice, setEdgeChoice] = React.useState<"hit" | "no_hit">("hit");
  const [missChoice, setMissChoice] = React.useState<"hit" | "no_hit">("hit");
  const [note, setNote] = React.useState("");
  const [grade, setGrade] = React.useState<DeepLabGradeResult | null>(null);

  const sims = React.useMemo(
    () =>
      ([30, 60, 120] as const).map((fps) =>
        simulateGameMotionAtFps(fps, 120, useDelta),
      ),
    [useDelta],
  );

  const boxA = { x: 0, y: 0, w: 8, h: 8 };
  const cases = [
    { label: "Chồng diện tích (4,4)", b: { x: 4, y: 4, w: 8, h: 8 } },
    { label: "Chỉ chạm cạnh (8,0)", b: { x: 8, y: 0, w: 8, h: 8 } },
    { label: "Lệch trục Y (1,9)", b: { x: 1, y: 9, w: 8, h: 8 } },
  ];

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/30 p-3">
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={useDelta}
            onClick={() => {
              setUseDelta(true);
              setRanSim(true);
            }}
            className={`rounded-xl border px-3 py-1.5 font-bold ${useDelta ? "border-cyan-500 bg-cyan-600 text-white" : "bg-background"}`}
          >
            Dùng delta-time (speed × Δt)
          </button>
          <button
            type="button"
            aria-pressed={!useDelta}
            onClick={() => {
              setUseDelta(false);
              setRanSim(true);
            }}
            className={`rounded-xl border px-3 py-1.5 font-bold ${!useDelta ? "border-amber-500 bg-amber-600 text-white" : "bg-background"}`}
          >
            Lỗi bước cố định (2 px/frame)
          </button>
        </div>
        <button
          type="button"
          onClick={() => setRanSim(true)}
          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-bold text-white"
        >
          <Play className="h-3.5 w-3.5 fill-current" /> Chạy so sánh 30/60/120 FPS
        </button>
      </div>

      {/* Position vs Time SVG Plot across 30/60/120 FPS */}
      <div className="grid gap-3 md:grid-cols-3">
        {sims.map((s) => (
          <div key={s.fps} className="rounded-2xl border bg-slate-950 p-3.5 text-white">
            <div className="flex justify-between font-mono text-[11px]">
              <strong className="text-cyan-300">{s.fps} FPS</strong>
              <span>
                x(1s) = <strong>{s.finalX}px</strong> · sai số {s.errorPx}px
              </span>
            </div>
            <svg viewBox="0 0 220 74" className="mt-2 w-full">
              <line x1="10" y1="62" x2="210" y2="62" stroke="#334155" />
              <line x1="10" y1="34" x2="210" y2="34" stroke="#10b981" strokeDasharray="4 3" />
              <polyline
                fill="none"
                stroke={s.errorPx === 0 ? "#22d3ee" : "#fb923c"}
                strokeWidth="3"
                points={s.positions
                  .map((pt) => `${10 + pt.t * 200},${62 - Math.min(54, (pt.x / 240) * 54)}`)
                  .join(" ")}
              />
            </svg>
          </div>
        ))}
      </div>

      {/* AABB Edge Cases */}
      <div className="grid gap-2 sm:grid-cols-3">
        {cases.map((c) => {
          const res = checkAabbOverlap(boxA, c.b);
          return (
            <div key={c.label} className="rounded-xl border bg-card p-3">
              <p className="font-bold">{c.label}</p>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                Chồng diện tích: <strong>{res.areaOverlap ? "CÓ (HIT)" : "KHÔNG"}</strong>
                {res.edgeTouchOnly ? " · Chỉ chạm cạnh!" : ""}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1">
          <span className="font-bold">Sai số vị trí sau 1s khi dùng delta-time (px):</span>
          <input
            type="number"
            value={errInput}
            onChange={(e) => setErrInput(e.target.value)}
            placeholder="0"
            className="w-28 rounded-xl border bg-background px-3 py-2 font-mono"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold">Hai hộp 8×8 ở (0,0) &amp; (8,0) chạm cạnh:</span>
          <select
            value={edgeChoice}
            onChange={(e) => setEdgeChoice(e.target.value as "hit" | "no_hit")}
            className="w-full rounded-xl border bg-background px-2.5 py-2"
          >
            <option value="hit">Tính va chạm</option>
            <option value="no_hit">Không va chạm (không chồng diện tích)</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="font-bold">Hai hộp lệch trục Y ở (0,0) &amp; (1,9):</span>
          <select
            value={missChoice}
            onChange={(e) => setMissChoice(e.target.value as "hit" | "no_hit")}
            className="w-full rounded-xl border bg-background px-2.5 py-2"
          >
            <option value="hit">Tính va chạm</option>
            <option value="no_hit">Không va chạm</option>
          </select>
        </label>
      </div>

      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Ghi chú kiểm thử Godot Area2D trong _physics_process(delta)..."
        className="w-full rounded-xl border bg-background px-3 py-2"
      />

      <button
        type="button"
        onClick={() =>
          setGrade(
            gradeGameLab({
              testedAll3Fps: ranSim,
              deltaError120Input: Number(errInput),
              edgeTouchHitsChoice: edgeChoice,
              verticalMissHitsChoice: missChoice,
              handoverNote: note,
            }),
          )
        }
        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-cyan-600 px-5 font-extrabold text-white hover:bg-cyan-700"
      >
        Chấm bài Game 2D (Thang 100)
      </button>

      {grade ? <RubricCard grade={grade} en={en} /> : null}
    </div>
  );
}

// ----------------------------------------------------------------------------
// LAB 7A: ADS CONTRADICTORY CTR vs CPA + DUPLICATE ORDER DEDUP WORKBENCH
// ----------------------------------------------------------------------------
function AdsMeasurementWorkbench({ en }: { en: boolean }) {
  const [flaggedDups, setFlaggedDups] = React.useState<number[]>([]);
  const [breakEven, setBreakEven] = React.useState("");
  const [betterGroup, setBetterGroup] = React.useState<"A" | "B">("A");
  const [caveat, setCaveat] = React.useState("");
  const [grade, setGrade] = React.useState<DeepLabGradeResult | null>(null);

  const toggleDup = (idx: number) => {
    setGrade(null);
    setFlaggedDups((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
    );
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border bg-card p-3.5">
          <strong className="text-amber-600 dark:text-amber-300">Nhóm A (Giả lập · Không gửi chiến dịch thật)</strong>
          <p className="mt-1 font-mono">5.000 hiển thị · 150 nhấp (CTR 3,0%) · Chi 250k · 4 đơn sạch → CPA 62,5k</p>
        </div>
        <div className="rounded-2xl border bg-card p-3.5">
          <strong className="text-emerald-600 dark:text-emerald-300">Nhóm B (Giả lập · Không gửi chiến dịch thật)</strong>
          <p className="mt-1 font-mono">5.000 hiển thị · 100 nhấp (CTR 2,0%) · Chi 250k · 6 đơn sạch → CPA 41,7k</p>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-4 space-y-2">
        <p className="font-bold">1. Chọn đúng các dòng ĐƠN TRÙNG trong nhật ký pixel mua hàng (12 dòng thô → 10 đơn thật):</p>
        <div className="grid gap-1.5 sm:grid-cols-3 font-mono text-[11px]">
          {ADS_RAW_ORDERS.map((ord, idx) => {
            const on = flaggedDups.includes(idx);
            return (
              <button
                key={`${ord.orderId}-${idx}`}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDup(idx)}
                className={`rounded-xl border px-2.5 py-2 text-left ${
                  on ? "border-amber-500 bg-amber-500/20 font-bold" : "bg-background hover:bg-accent"
                }`}
              >
                {on ? "☑ TRÙNG · " : "☐ "}#{idx + 1} · {ord.orderId} · Nhóm {ord.group} ({ord.revenueK}k)
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="font-bold">2. CPA hòa vốn khi đơn 200k₫ và biên gộp 30% (nghìn ₫):</span>
          <input
            type="number"
            value={breakEven}
            onChange={(e) => setBreakEven(e.target.value)}
            placeholder="60"
            className="w-32 rounded-xl border bg-background px-3 py-2 font-mono"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold">3. Nhóm nào đạt CPA dưới ngưỡng hòa vốn dù CTR thấp hơn?</span>
          <select
            value={betterGroup}
            onChange={(e) => setBetterGroup(e.target.value as "A" | "B")}
            className="w-full rounded-xl border bg-background px-3 py-2 font-semibold"
          >
            <option value="A">Nhóm A (CTR 3,0% · CPA 62,5k)</option>
            <option value="B">Nhóm B (CTR 2,0% · CPA 41,67k)</option>
          </select>
        </label>
      </div>

      <textarea
        rows={2}
        value={caveat}
        onChange={(e) => setCaveat(e.target.value)}
        placeholder="4. Nêu hạn chế cỡ mẫu nhỏ (10 đơn) trước khi tăng ngân sách..."
        className="w-full rounded-xl border bg-background p-2.5"
      />

      <button
        type="button"
        onClick={() =>
          setGrade(
            gradeAdsLab({
              flaggedDuplicateIndices: flaggedDups,
              breakEvenCpaK: Number(breakEven),
              betterCpaGroup: betterGroup,
              sampleSizeCaveat: caveat,
            }),
          )
        }
        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-cyan-600 px-5 font-extrabold text-white hover:bg-cyan-700"
      >
        Chấm bài Ads &amp; Đo lường (Thang 100)
      </button>

      {grade ? <RubricCard grade={grade} en={en} /> : null}
    </div>
  );
}

// ----------------------------------------------------------------------------
// LAB 7B: TECHNICAL ENGLISH 50-WORD INCIDENT UPDATE + SPEAKING WORKBENCH
// ----------------------------------------------------------------------------
function EnglishReportWorkbench({ en }: { en: boolean }) {
  const [text, setText] = React.useState("");
  const [practiced, setPracticed] = React.useState(false);
  const [grade, setGrade] = React.useState<DeepLabGradeResult | null>(null);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const speakReport = () => {
    setPracticed(true);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(
        text.trim() ||
          "We observed timeouts at 09:04 following the 09:00 release. The team restored service at 09:20. We will publish an update at 10:00.",
      );
      u.lang = "en-US";
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-2xl border bg-slate-950 p-4 font-mono text-cyan-200">
        Timeline: 09:00 release → 09:04 timeouts observed → 09:20 service restored → 10:00 next update (root cause unverified)
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between font-bold">
          <span>Viết báo cáo ca trực tiếng Anh (≤ 50 từ, tách sự kiện khỏi suy đoán):</span>
          <span
            className={`font-mono ${
              wordCount > 50 ? "text-rose-600" : "text-cyan-700 dark:text-cyan-300"
            }`}
          >
            {wordCount}/50 words
          </span>
        </div>
        <textarea
          rows={4}
          lang="en"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setGrade(null);
          }}
          placeholder="We observed timeouts at 09:04 after the 09:00 release. The team restored access at 09:20. We will post an update at 10:00."
          className="w-full rounded-xl border bg-background p-3 text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={speakReport}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-4 font-bold hover:bg-accent"
        >
          <Volume2 className="h-4 w-4 text-cyan-600" aria-hidden="true" />
          Nghe &amp; luyện đọc to
        </button>
        <Link
          href="/music/voice"
          onClick={() => setPracticed(true)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-4 font-bold hover:bg-accent"
        >
          <AudioLines className="h-4 w-4 text-pink-500" aria-hidden="true" />
          Luyện giọng với VoiceStudio
        </Link>
        <button
          type="button"
          onClick={() =>
            setGrade(
              gradeEnglishReportLab({
                reportText: text,
                practicedSpeaking: practiced,
              }),
            )
          }
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-cyan-600 px-5 font-extrabold text-white hover:bg-cyan-700"
        >
          Chấm báo cáo 50 từ (Thang 100)
        </button>
      </div>

      {grade ? <RubricCard grade={grade} en={en} /> : null}
    </div>
  );
}

// ----------------------------------------------------------------------------
// TOP-LEVEL DISPATCHER
// ----------------------------------------------------------------------------
export function DeepLabWorkbench({
  slug,
  en,
  userId,
}: {
  slug: string;
  en: boolean;
  userId: string;
}) {
  if (!hasDeepLabWorkbench(slug)) return null;
  const storageKey = `sdl:deeplab:v1:${userId}:${slug}`;

  return (
    <section
      data-testid={`deep-lab-${slug}`}
      className="space-y-4 rounded-3xl border-2 border-cyan-500/40 bg-card p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            {en
              ? "Tier 3–4 Deep Hands-On Workbench · 100-Point Rubric"
              : "Bài thực hành có chấm điểm"}
          </p>
          <h2 className="mt-1 text-xl font-extrabold">
            {en
              ? "Review the sample data and check your results"
              : "Đọc dữ liệu mô phỏng và kiểm tra kết quả"}
          </h2>
        </div>
        <span className="rounded-full bg-muted px-3 py-1 font-mono text-[11px] font-bold text-muted-foreground">
          {en
            ? `Practice threshold ≥ ${DEEP_LAB_PASS_THRESHOLD}/100`
            : `Ngưỡng luyện tập ≥ ${DEEP_LAB_PASS_THRESHOLD}/100`}
        </span>
      </div>

      {slug === "web-defense" ? (
        <WebIncidentWorkbench en={en} storageKey={storageKey} />
      ) : slug === "server-recovery" ? (
        <ServerRecoveryWorkbench en={en} storageKey={storageKey} />
      ) : slug === "identity-review" ? (
        <IamMatrixWorkbench en={en} />
      ) : slug === "soc-triage" || slug === "telemetry" ? (
        <SocTriageWorkbench en={en} />
      ) : slug === "game-development" ? (
        <GamePhysicsWorkbench en={en} />
      ) : slug === "ads-performance" ? (
        <AdsMeasurementWorkbench en={en} />
      ) : slug === "technical-english" ? (
        <EnglishReportWorkbench en={en} />
      ) : null}

      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
        {en
          ? "Local practice grading only — does not issue official certificates."
          : "Chấm luyện tập cục bộ trên dữ liệu giả lập — không tự cấp chứng chỉ chính thức."}
      </p>
    </section>
  );
}
