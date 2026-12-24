"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  Eye,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  WifiOff,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HintPanel } from "@/components/academy/hint-panel";
import { HtmlSafePreview } from "@/components/academy/html-safe-preview";
import { RoomConceptVisual } from "@/components/academy/visual-illustrations";
import {
  readLocalDraft,
  removeLocalDraft,
  writeLocalDraft,
  type LocalRoomDraft,
} from "@/components/academy/local-draft-store";
import { ResultsPanel } from "@/components/academy/results-panel";
import { evaluateWeb101, parseSafeHtml } from "@/lib/academy/evaluators/html-evaluator";
import {
  evaluateJs101,
  JS1_01_VISIBLE_CASES,
  type JsEvaluationOutput,
} from "@/lib/academy/evaluators/js-evaluator";
import {
  evaluateSec101,
  INITIAL_SEC1_01_STATE,
  SEC1_01_ACTIONS,
  simulateSec101,
  type LostDeviceChoice,
  type Sec101ActionId,
} from "@/lib/academy/evaluators/sec-simulator";
import type { EvaluationSummary, M1RoomContent } from "@/lib/academy/types";

export function RoomPlayer({
  room,
  courseTitle,
  courseSlug,
  userId,
  nextRoomSlug,
  nextRoomTitle,
}: {
  room: M1RoomContent;
  courseTitle: string;
  courseSlug: string;
  userId: string | null;
  nextRoomSlug?: string;
  nextRoomTitle?: string;
}) {
  // Mobile unified tabs (single state!)
  const [mobileTab, setMobileTab] = React.useState<"brief" | "practice" | "results">("brief");
  const [desktopBriefCollapsed, setDesktopBriefCollapsed] = React.useState(false);

  // Shared draft & evaluation state
  const [code, setCode] = React.useState(room.starterCode);
  const [focusExplanation, setFocusExplanation] = React.useState("");
  const [customTotal, setCustomTotal] = React.useState("30");
  const [customDone, setCustomDone] = React.useState("10");
  const [customExpected, setCustomExpected] = React.useState("20");
  const [jsExplanation, setJsExplanation] = React.useState("");
  const [secActions, setSecActions] = React.useState<Sec101ActionId[]>([]);
  const [secLostChoice, setSecLostChoice] = React.useState<LostDeviceChoice>("");
  const [secReflection, setSecReflection] = React.useState("");

  const [evaluation, setEvaluation] = React.useState<EvaluationSummary | null>(null);
  const [jsOutput, setJsOutput] = React.useState<JsEvaluationOutput | null>(null);
  const [lastCheckedFingerprint, setLastCheckedFingerprint] = React.useState<string>("");
  const [selfCheckAnswer, setSelfCheckAnswer] = React.useState<string>("");
  const [draftStatus, setDraftStatus] = React.useState<string>("Chưa lưu nháp");
  const [resetConfirmOpen, setResetConfirmOpen] = React.useState(false);
  const [guestDraftToImport, setGuestDraftToImport] = React.useState<LocalRoomDraft | null>(null);
  const [isOffline, setIsOffline] = React.useState(false);

  const afterEditorRef = React.useRef<HTMLButtonElement | null>(null);

  const currentFingerprint = React.useMemo(
    () =>
      JSON.stringify({
        code,
        focusExplanation,
        customTotal,
        customDone,
        customExpected,
        jsExplanation,
        secActions,
        secLostChoice,
        secReflection,
      }),
    [
      code,
      focusExplanation,
      customTotal,
      customDone,
      customExpected,
      jsExplanation,
      secActions,
      secLostChoice,
      secReflection,
    ],
  );

  const isStale = Boolean(evaluation && lastCheckedFingerprint && lastCheckedFingerprint !== currentFingerprint);

  // Track browser online/offline state transparently
  React.useEffect(() => {
    const update = () => setIsOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // Load saved draft scoped strictly to current user (or guest); offer explicit consent import when logging in
  React.useEffect(() => {
    const applyDraft = (d: LocalRoomDraft) => {
      if (typeof d.code === "string") setCode(d.code);
      if (typeof d.focusExplanation === "string") setFocusExplanation(d.focusExplanation);
      if (typeof d.customTotal === "string") setCustomTotal(d.customTotal);
      if (typeof d.customDone === "string") setCustomDone(d.customDone);
      if (typeof d.customExpected === "string") setCustomExpected(d.customExpected);
      if (typeof d.jsExplanation === "string") setJsExplanation(d.jsExplanation);
      if (Array.isArray(d.secActions)) setSecActions(d.secActions as Sec101ActionId[]);
      if (typeof d.secLostChoice === "string") setSecLostChoice(d.secLostChoice as LostDeviceChoice);
      if (typeof d.secReflection === "string") setSecReflection(d.secReflection);
      setDraftStatus("Đã khôi phục bản nháp trên thiết bị này");
    };

    const own = readLocalDraft(userId, room.slug);
    if (own) {
      applyDraft(own);
    } else if (userId) {
      const guestDraft = readLocalDraft(null, room.slug);
      if (guestDraft) {
        setGuestDraftToImport(guestDraft);
      }
    }
  }, [room.slug, userId]);

  // Auto-save draft to localStorage scoped by userId
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      const ok = writeLocalDraft(userId, {
        roomSlug: room.slug,
        updatedAt: new Date().toISOString(),
        code,
        focusExplanation,
        customTotal,
        customDone,
        customExpected,
        jsExplanation,
        secActions,
        secLostChoice,
        secReflection,
        lastScore: evaluation?.score,
        lastPassed: evaluation?.passed,
        lastEvaluatedAt: evaluation?.evaluatedAt,
      });
      setDraftStatus(
        ok
          ? userId
            ? "Đã lưu nháp cục bộ (riêng tài khoản trên thiết bị này)"
            : "Luyện thử trên thiết bị này (nháp lưu cục bộ)"
          : "Không thể lưu nháp vào bộ nhớ trình duyệt",
      );
    }, 550);
    return () => window.clearTimeout(timer);
  }, [
    userId,
    room.slug,
    code,
    focusExplanation,
    customTotal,
    customDone,
    customExpected,
    jsExplanation,
    secActions,
    secLostChoice,
    secReflection,
    evaluation,
  ]);

  const parsedHtml = React.useMemo(
    () => (room.exerciseKind === "html_structure" ? parseSafeHtml(code) : null),
    [room.exerciseKind, code],
  );

  const secLiveSim = React.useMemo(
    () => (room.exerciseKind === "sec_simulation" ? simulateSec101(secActions) : null),
    [room.exerciseKind, secActions],
  );

  const runCheck = () => {
    if (room.exerciseKind === "html_structure") {
      const res = evaluateWeb101(code, focusExplanation);
      setEvaluation(res.evaluation);
      setLastCheckedFingerprint(currentFingerprint);
      if (res.evaluation.passed) toast.success("Đạt mức luyện tập WEB1-01!");
      else toast.info("Xem chi tiết từng tiêu chí để sửa chính xác.");
      setMobileTab("results");
    } else if (room.exerciseKind === "js_contract") {
      const res = evaluateJs101({
        code,
        customTotal,
        customDone,
        customExpected,
        explanation: jsExplanation,
      });
      setJsOutput(res);
      setEvaluation(res.evaluation);
      setLastCheckedFingerprint(currentFingerprint);
      if (res.evaluation.passed) toast.success("Đạt mức luyện tập JS1-01!");
      else toast.info("Kiểm tra bảng ca biên và lỗi bên dưới.");
      setMobileTab("results");
    } else if (room.exerciseKind === "sec_simulation") {
      const res = evaluateSec101({
        actions: secActions,
        lostDeviceChoice: secLostChoice,
        reflection: secReflection,
      });
      setEvaluation(res.evaluation);
      setLastCheckedFingerprint(currentFingerprint);
      if (res.evaluation.passed) toast.success("Đạt mức luyện tập SEC1-01!");
      else toast.info("Xem nhật ký mô phỏng và tiêu chí còn thiếu.");
      setMobileTab("results");
    }
  };

  const handleConfirmReset = () => {
    setCode(room.starterCode);
    setFocusExplanation("");
    setCustomTotal("30");
    setCustomDone("10");
    setCustomExpected("20");
    setJsExplanation("");
    setSecActions([]);
    setSecLostChoice("");
    setSecReflection("");
    setEvaluation(null);
    setJsOutput(null);
    setLastCheckedFingerprint("");
    removeLocalDraft(userId, room.slug);
    setResetConfirmOpen(false);
    setDraftStatus("Đã đặt lại về mã/trạng thái ban đầu");
    toast.success("Đã đặt lại bài làm về ban đầu.");
  };

  const handleImportGuestDraft = (accept: boolean) => {
    if (accept && guestDraftToImport) {
      if (typeof guestDraftToImport.code === "string") setCode(guestDraftToImport.code);
      if (typeof guestDraftToImport.focusExplanation === "string")
        setFocusExplanation(guestDraftToImport.focusExplanation);
      if (Array.isArray(guestDraftToImport.secActions))
        setSecActions(guestDraftToImport.secActions as Sec101ActionId[]);
      if (typeof guestDraftToImport.secLostChoice === "string")
        setSecLostChoice(guestDraftToImport.secLostChoice as LostDeviceChoice);
      if (typeof guestDraftToImport.secReflection === "string")
        setSecReflection(guestDraftToImport.secReflection);
      removeLocalDraft(null, room.slug);
      toast.success("Đã nhập bản nháp luyện thử vào tài khoản của bạn trên thiết bị này.");
    }
    setGuestDraftToImport(null);
  };

  const addSecAction = (id: Sec101ActionId) => {
    setSecActions((prev) => [...prev, id]);
  };
  const moveSecAction = (index: number, delta: -1 | 1) => {
    setSecActions((prev) => {
      const nextIdx = index + delta;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };
  const removeSecAction = (index: number) => {
    setSecActions((prev) => prev.filter((_, i) => i !== index));
  };

  const briefPanel = (
    <div className="space-y-4">
      <section className="space-y-3 rounded-2xl border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-teal-500/15 px-2 py-0.5 font-mono font-bold text-teal-700 dark:text-teal-300">
            {room.id}
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {room.minutes} phút
          </span>
        </div>
        <h1 className="text-xl font-extrabold tracking-tight">{room.title}</h1>
        <RoomConceptVisual roomId={room.id} />
        <p className="text-sm leading-relaxed text-muted-foreground">{room.openingScenario}</p>
      </section>

      <details className="group rounded-2xl border bg-card p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold">
          <span className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            Xem nhanh kiến thức, ví dụ &amp; thuật ngữ
          </span>
          <span className="text-xs text-teal-700 dark:text-teal-300 group-open:hidden">Mở xem</span>
          <span className="hidden text-xs text-muted-foreground group-open:inline">Thu gọn</span>
        </summary>
        <div className="mt-3 space-y-3 border-t pt-3">
          {room.conceptBlocks.map((block) => (
            <div key={block.heading} className="space-y-1">
              <h3 className="text-xs font-bold">{block.heading}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{block.body}</p>
            </div>
          ))}
          <div className="space-y-1.5 rounded-xl border bg-muted/20 p-3">
            <p className="text-xs font-bold">{room.workedExample.title}</p>
            {room.workedExample.code ? (
              <pre className="academy-code-editor overflow-x-auto rounded-lg p-2.5 text-xs">
                <code>{room.workedExample.code}</code>
              </pre>
            ) : null}
            <p className="text-xs text-teal-700 dark:text-teal-300">{room.workedExample.takeaway}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {room.glossary.map((item) => (
              <span
                key={item.term}
                title={item.meaning}
                className="rounded-lg bg-muted px-2 py-1 text-[11px]"
              >
                <strong className="font-mono">{item.term}</strong>: {item.meaning}
              </span>
            ))}
          </div>
        </div>
      </details>

      <section className="space-y-3 rounded-2xl border bg-card p-5">
        <h2 className="text-base font-bold">Checklist nhiệm vụ (Thang 100 điểm)</h2>
        <ol className="space-y-2">
          {room.steps.map((step) => {
            const matched = evaluation?.criteria.find((c) => c.id === step.id);
            return (
              <li
                key={step.id}
                className="flex items-start gap-2.5 rounded-xl border bg-background p-3 text-sm"
              >
                <span className="mt-0.5 shrink-0">
                  {matched?.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-muted text-xs font-bold">
                      {step.order}
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm">{step.title}</strong>
                    <span className="text-xs text-muted-foreground">
                      {step.mandatory ? "Bắt buộc · " : ""}
                      {step.points} điểm
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <HintPanel hints={room.hints} />

      <section className="space-y-3 rounded-2xl border bg-card p-5">
        <h2 className="text-base font-bold">Câu tự kiểm tra nhanh</h2>
        <p className="text-sm font-medium">{room.selfCheck.question}</p>
        <div className="space-y-2">
          {room.selfCheck.options.map((opt) => {
            const selected = selfCheckAnswer === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelfCheckAnswer(opt.id)}
                className={`w-full rounded-xl border p-3 text-left text-sm transition-colors ${
                  selected
                    ? opt.isCorrect
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-rose-500 bg-rose-500/10"
                    : "hover:bg-accent"
                }`}
              >
                <span className="block font-medium">{opt.label}</span>
                {selected ? (
                  <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground">
                    {opt.explanation}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2 rounded-2xl border bg-card p-5 text-sm">
        <h2 className="font-bold">{room.transferChallenge.title}</h2>
        <p className="text-xs leading-relaxed text-muted-foreground">{room.transferChallenge.prompt}</p>
        <p className="text-xs font-medium text-teal-700 dark:text-teal-300">
          {room.transferChallenge.guidance}
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border bg-muted/20 p-4 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">Nguồn tham khảo &amp; liên kết ôn lại</p>
        <ul className="list-disc space-y-1 pl-4">
          {room.sources.map((src) => (
            <li key={src.url}>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal-700 underline dark:text-teal-300"
              >
                {src.label}
              </a>{" "}
              (truy cập {src.accessedOn}) — {src.note}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 pt-1">
          {room.reviewLinks.map((l) => (
            <Link key={l.href} href={l.href} className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
              {l.label} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );

  const practicePanel = (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            ref={afterEditorRef}
            type="button"
            size="sm"
            onClick={runCheck}
            className="bg-teal-600 text-white hover:bg-teal-700"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {room.exerciseKind === "sec_simulation" ? "Chạy mô phỏng & Kiểm tra" : "Kiểm tra bài làm"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setResetConfirmOpen(true)}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Làm lại
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {isOffline ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-800 dark:text-amber-300">
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              Đang ngoại tuyến (giữ nháp cục bộ)
            </span>
          ) : null}
          <span>{draftStatus}</span>
        </div>
      </div>

      {/* WEB1-01 HTML Editor & Safe AST Preview */}
      {room.exerciseKind === "html_structure" ? (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border bg-card">
            <div className="flex items-center justify-between border-b bg-slate-900 px-4 py-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-mono font-semibold">
                <Code2 className="h-4 w-4 text-teal-400" aria-hidden="true" />
                index.html (chỉ phần thân trang)
              </span>
              <span>Nhấn Esc để thoát khung soạn thảo bằng bàn phím</span>
            </div>
            <label htmlFor="html-code-editor" className="sr-only">
              Trình soạn thảo HTML cho bài WEB1-01
            </label>
            <textarea
              id="html-code-editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  afterEditorRef.current?.focus();
                }
              }}
              spellCheck={false}
              rows={13}
              className="academy-code-editor block w-full resize-y p-4 outline-none"
            />
          </div>

          <div className="space-y-2 rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold">
                <Eye className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                Xem trước an toàn (dựng từ cây phần tử đã kiểm lọc)
              </h2>
              <span className="text-[11px] text-muted-foreground">Chặn script &amp; mạng ngoài</span>
            </div>
            <HtmlSafePreview nodes={parsedHtml?.nodes ?? []} />
          </div>

          <div className="space-y-2 rounded-2xl border bg-card p-4">
            <label htmlFor="web-focus-explanation" className="block text-sm font-bold">
              Bước 5 · Ghi chú kiểm tra bàn phím (Tab → Enter)
            </label>
            <p className="text-xs text-muted-foreground">
              Thử nhấn Tab đến liên kết “Xem lịch học” rồi nhấn Enter. Mô tả ngắn điều xảy ra với
              vị trí focus của người dùng bàn phím:
            </p>
            <Textarea
              id="web-focus-explanation"
              rows={2}
              maxLength={400}
              value={focusExplanation}
              onChange={(e) => setFocusExplanation(e.target.value)}
              placeholder="Ví dụ: Khi nhấn Tab vào liên kết Xem lịch học và bấm Enter, tiêu điểm (focus) nhảy thẳng tới mục Lịch học mà không cần cuộn..."
            />
          </div>
        </div>
      ) : null}

      {/* JS1-01 Safe Subset Interpreter Workspace */}
      {room.exerciseKind === "js_contract" ? (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-slate-900 px-4 py-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-mono font-semibold">
                <Terminal className="h-4 w-4 text-teal-400" aria-hidden="true" />
                remaining.js · Bộ diễn giải JS an toàn (giới hạn bước, không eval)
              </span>
              <span>Nhấn Esc để thoát trình soạn thảo</span>
            </div>
            <label htmlFor="js-code-editor" className="sr-only">
              Trình soạn thảo JavaScript cho bài JS1-01
            </label>
            <textarea
              id="js-code-editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  afterEditorRef.current?.focus();
                }
              }}
              spellCheck={false}
              rows={13}
              className="academy-code-editor block w-full resize-y p-4 outline-none"
            />
          </div>

          <div className="space-y-2 rounded-2xl border bg-card p-4">
            <h2 className="text-sm font-bold">Bảng ca kiểm thử công khai (6 ca)</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="py-2 pr-3">Lời gọi</th>
                    <th className="py-2 pr-3">Kỳ vọng</th>
                    <th className="py-2 pr-3">Kết quả chạy</th>
                    <th className="py-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {JS1_01_VISIBLE_CASES.map((tc, idx) => {
                    const ran = jsOutput?.caseResults[idx];
                    return (
                      <tr key={tc.label}>
                        <td className="py-2 pr-3 font-mono font-semibold">{tc.label}</td>
                        <td className="py-2 pr-3 font-mono">{String(tc.expected)}</td>
                        <td className="py-2 pr-3 font-mono">
                          {ran ? String(ran.actual) : "—"}
                        </td>
                        <td className="py-2">
                          {!ran ? (
                            <span className="text-muted-foreground">Chưa chạy</span>
                          ) : ran.passed ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Đạt
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Sai
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {jsOutput && jsOutput.caseResults.filter((r) => r.hidden).length > 0 ? (
              <p className="text-xs text-muted-foreground">
                Ca kiểm tra bổ sung (số lẻ, số âm ở total, NaN, vượt MAX_SAFE_INTEGER, thiếu tham số):{" "}
                <strong>
                  {jsOutput.caseResults.filter((r) => r.hidden && r.passed).length}/
                  {jsOutput.caseResults.filter((r) => r.hidden).length} đạt
                </strong>
                .
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-sm font-bold">Bước 4 · Tự thêm 1 ca kiểm thử mới</p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="custom-total" className="text-[11px] text-muted-foreground">
                    total
                  </label>
                  <Input
                    id="custom-total"
                    value={customTotal}
                    onChange={(e) => setCustomTotal(e.target.value)}
                    placeholder="30"
                  />
                </div>
                <div>
                  <label htmlFor="custom-done" className="text-[11px] text-muted-foreground">
                    done
                  </label>
                  <Input
                    id="custom-done"
                    value={customDone}
                    onChange={(e) => setCustomDone(e.target.value)}
                    placeholder="10"
                  />
                </div>
                <div>
                  <label htmlFor="custom-expected" className="text-[11px] text-muted-foreground">
                    Kỳ vọng
                  </label>
                  <Input
                    id="custom-expected"
                    value={customExpected}
                    onChange={(e) => setCustomExpected(e.target.value)}
                    placeholder="20 hoặc null"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="js-explain" className="block text-sm font-bold">
                Bước 5 · Giải thích hợp đồng hàm
              </label>
              <Textarea
                id="js-explain"
                rows={2}
                maxLength={400}
                value={jsExplanation}
                onChange={(e) => setJsExplanation(e.target.value)}
                placeholder="Vì sao không tự ép kiểu chuỗi sang số và không trả phút âm..."
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* SEC1-01 Deterministic State-Machine Simulator */}
      {room.exerciseKind === "sec_simulation" ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-3 text-xs text-teal-900 dark:text-teal-200">
            <strong className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Môi trường mô phỏng hoàn toàn hư cấu (không đụng tài khoản thật)
            </strong>
            <p className="mt-1">
              Mọi thao tác dưới đây chỉ chạy trên mô hình lớp học giả của Lan. Tuyệt đối không nhập
              mật khẩu, email hay mã OTP thật.
            </p>
          </div>

          {/* Live Asset Cards */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {(() => {
              const s = secLiveSim?.state ?? INITIAL_SEC1_01_STATE;
              return [
                {
                  code: "D1 · Máy tính riêng",
                  status: s.d1Session === "active" ? "Phiên hợp lệ (đang kiểm soát)" : "Đã đăng xuất",
                  ok: s.d1Session === "active",
                },
                {
                  code: "D2 · Điện thoại cũ (sắp giao)",
                  status: `F1: ${s.f1Status === "active" ? "Còn hoạt động" : "Đã gỡ"} · Phiên: ${
                    s.d2Session === "active" ? "Còn đăng nhập" : "Đã kết thúc"
                  }`,
                  ok: s.f1Status === "removed" && s.d2Session === "revoked",
                },
                {
                  code: "D3 · Điện thoại mới",
                  status:
                    s.f2Status === "not_added"
                      ? "Chưa thêm F2"
                      : s.f2Status === "pending_verify"
                        ? "Đã thêm F2 · Chờ xác minh"
                        : s.f2Status === "verified_untested"
                          ? "F2 đã xác minh · Chưa đăng nhập thử"
                          : "F2 đã đăng nhập thử thành công",
                  ok: s.f2Status === "login_tested",
                },
                {
                  code: "R1 · Kênh phục hồi dự phòng",
                  status: s.r1Status === "checked" ? "Đã kiểm tra sẵn sàng" : "Chưa kiểm tra",
                  ok: s.r1Status === "checked",
                },
              ];
            })().map((asset) => (
              <div
                key={asset.code}
                className={`rounded-xl border p-3 text-xs ${
                  asset.ok
                    ? "border-emerald-500/35 bg-emerald-500/5"
                    : "bg-card"
                }`}
              >
                <p className="font-bold text-foreground">{asset.code}</p>
                <p className="mt-1 text-muted-foreground">{asset.status}</p>
              </div>
            ))}
          </div>

          {/* Action Palette */}
          <div className="space-y-2 rounded-2xl border bg-card p-4">
            <h2 className="text-sm font-bold">Chọn các hành động thêm vào quy trình của Lan</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {SEC1_01_ACTIONS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => addSecAction(act.id)}
                  className={`rounded-xl border p-3 text-left text-xs transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    act.category === "trap" ? "border-dashed border-amber-500/40" : ""
                  }`}
                >
                  <strong className="block text-foreground">{act.label}</strong>
                  <span className="mt-0.5 block text-muted-foreground">{act.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Ordered Sequence with Keyboard Up/Down/Remove */}
          <div className="space-y-2 rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">
                Thứ tự bước bạn đã sắp xếp ({secActions.length} bước)
              </h2>
              {secActions.length > 0 ? (
                <Button type="button" size="sm" variant="ghost" onClick={() => setSecActions([])}>
                  Xóa hết bước
                </Button>
              ) : null}
            </div>
            {secActions.length === 0 ? (
              <p className="rounded-xl bg-muted/30 p-3 text-xs text-muted-foreground">
                Chưa có bước nào. Hãy chọn các hành động phía trên theo đúng thứ tự an toàn (dùng
                nút Lên/Xuống bằng bàn phím để điều chỉnh thứ tự).
              </p>
            ) : (
              <ol className="space-y-2">
                {secActions.map((actId, idx) => {
                  const meta = SEC1_01_ACTIONS.find((a) => a.id === actId);
                  const evt = secLiveSim?.events[idx];
                  return (
                    <li
                      key={`${actId}-${idx}`}
                      className={`rounded-xl border p-3 text-xs ${
                        evt?.status === "blocked"
                          ? "border-rose-500/40 bg-rose-500/5"
                          : evt?.status === "warning"
                            ? "border-amber-500/40 bg-amber-500/5"
                            : "bg-background"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-foreground">
                          Bước {idx + 1}: {meta?.label ?? actId}
                        </strong>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            size="iconSm"
                            variant="ghost"
                            aria-label={`Đưa bước ${idx + 1} lên trên`}
                            disabled={idx === 0}
                            onClick={() => moveSecAction(idx, -1)}
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="iconSm"
                            variant="ghost"
                            aria-label={`Đưa bước ${idx + 1} xuống dưới`}
                            disabled={idx === secActions.length - 1}
                            onClick={() => moveSecAction(idx, 1)}
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="iconSm"
                            variant="ghost"
                            aria-label={`Xóa bước ${idx + 1}`}
                            onClick={() => removeSecAction(idx)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                      {evt ? (
                        <p className="mt-1.5 flex items-start gap-1.5 leading-relaxed text-muted-foreground">
                          {evt.status === "blocked" ? (
                            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
                          ) : null}
                          <span>{evt.message}</span>
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* Lost-D2 Variant & Reflection */}
          <div className="space-y-3 rounded-2xl border bg-card p-4">
            <h2 className="text-sm font-bold">
              Bước 5 · Biến thể: Nếu điện thoại cũ D2 đã bị mất thì xử lý thế nào?
            </h2>
            <fieldset className="space-y-2">
              <legend className="sr-only">Chọn quy trình khi mất điện thoại cũ D2</legend>
              {[
                {
                  id: "same_as_keep_d2",
                  label: "Áp nguyên quy trình giống như khi còn cầm D2 trên tay.",
                },
                {
                  id: "official_recovery_and_revoke",
                  label:
                    "Chuyển sang kênh phục hồi chính thức (R1), thu hồi ngay phiên D2, báo đầu mối lớp học, gỡ F1 khi đã bảo vệ quyền truy cập và xác minh lại thiết bị còn tin cậy.",
                },
                {
                  id: "share_otp_support",
                  label: "Gửi mã xác minh hoặc ảnh QR cũ cho người tự xưng hỗ trợ qua tin nhắn để nhờ mở hộ.",
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className="flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs hover:bg-accent"
                >
                  <input
                    type="radio"
                    name="lost-device-variant"
                    checked={secLostChoice === opt.id}
                    onChange={() => setSecLostChoice(opt.id as LostDeviceChoice)}
                    className="mt-0.5 accent-teal-600"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </fieldset>
            <div className="space-y-1.5">
              <label htmlFor="sec-reflection" className="block text-xs font-semibold">
                Giải thích ngắn (≥ 20 ký tự): Vì sao gỡ F1 và đăng xuất D2 là hai bước tách biệt?
              </label>
              <Textarea
                id="sec-reflection"
                rows={2}
                maxLength={400}
                value={secReflection}
                onChange={(e) => setSecReflection(e.target.value)}
                placeholder="Ví dụ: Gỡ F1 chỉ chặn dùng mã xác minh cho lần đăng nhập mới, còn đăng xuất D2 mới chấm dứt phiên đang mở sẵn trên máy cũ..."
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-2.5 text-xs">
        <nav aria-label="Đường dẫn phòng học" className="flex flex-wrap items-center gap-1.5">
          <Link href="/learn" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
            Học tập
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          <Link href={`/learn/courses/${courseSlug}`} className="hover:underline">
            {courseTitle}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          <span className="font-mono font-bold">{room.id}</span>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="hidden lg:inline-flex"
            onClick={() => setDesktopBriefCollapsed((v) => !v)}
          >
            {desktopBriefCollapsed ? "Mở lại cột đề bài" : "Thu gọn đề bài"}
          </Button>
          <Link
            href="/learn"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Về Học tập
          </Link>
        </div>
      </div>

      {/* Explicit Consent Banner if Guest Draft Exists After Login */}
      {guestDraftToImport ? (
        <div
          role="region"
          aria-label="Khôi phục bản nháp khách"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/35 bg-teal-500/10 p-3.5 text-xs"
        >
          <span>
            Phát hiện bản nháp luyện thử trên trình duyệt này trước khi đăng nhập. Bạn có muốn nhập
            bản nháp này vào bài làm của tài khoản hiện tại không? (Điểm tự kiểm tra sẽ không tự
            chuyển thành điểm chính thức.)
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => handleImportGuestDraft(false)}>
              Bỏ qua
            </Button>
            <Button
              size="sm"
              className="bg-teal-600 text-white hover:bg-teal-700"
              onClick={() => handleImportGuestDraft(true)}
            >
              Nhập bản nháp
            </Button>
          </div>
        </div>
      ) : null}

      {/* Mobile 3-tab Switcher (Đề bài / Thực hành / Kết quả) */}
      <div
        role="tablist"
        aria-label="Khu vực phòng học"
        className="grid grid-cols-3 gap-1.5 rounded-xl border bg-muted/50 p-1 lg:hidden"
      >
        {[
          { id: "brief", label: "Đề bài" },
          { id: "practice", label: "Thực hành" },
          {
            id: "results",
            label: evaluation ? `Kết quả (${evaluation.score})` : "Kết quả",
          },
        ].map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={mobileTab === t.id}
            onClick={() => setMobileTab(t.id as "brief" | "practice" | "results")}
            className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              mobileTab === t.id
                ? "bg-card text-teal-700 shadow-sm dark:text-teal-300"
                : "text-muted-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Desktop Split View / Mobile Single Active Tab */}
      <div
        className={`grid gap-5 ${
          desktopBriefCollapsed ? "lg:grid-cols-1" : "lg:grid-cols-[minmax(360px,0.92fr)_minmax(0,1.25fr)]"
        }`}
      >
        <div className={mobileTab === "brief" ? "block" : desktopBriefCollapsed ? "hidden" : "hidden lg:block"}>
          {briefPanel}
        </div>
        <div className="min-w-0 space-y-5">
          <div className={mobileTab === "practice" ? "block" : "hidden lg:block"}>
            {practicePanel}
          </div>
          <div className={mobileTab === "results" ? "block" : "hidden lg:block"}>
            <ResultsPanel evaluation={evaluation} isStale={isStale} />
          </div>

          {nextRoomSlug && nextRoomTitle ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
              <div>
                <p className="text-xs text-muted-foreground">Phòng thực hành M1 tiếp theo</p>
                <p className="text-sm font-bold">{nextRoomTitle}</p>
              </div>
              <Link
                href={`/learn/rooms/${nextRoomSlug}`}
                className={buttonVariants({
                  size: "sm",
                  className: "bg-teal-600 text-white hover:bg-teal-700",
                })}
              >
                Mở phòng tiếp theo
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <Dialog open={resetConfirmOpen} onOpenChange={setResetConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Đặt lại bài làm về ban đầu?</DialogTitle>
            <DialogDescription>
              Mã nguồn, các bước đã chọn và bản nháp cục bộ của phòng {room.id} trên thiết bị này sẽ
              được khôi phục về trạng thái ban đầu.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setResetConfirmOpen(false)}>
              Hủy
            </Button>
            <Button type="button" variant="destructive" onClick={handleConfirmReset}>
              Xác nhận làm lại
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
