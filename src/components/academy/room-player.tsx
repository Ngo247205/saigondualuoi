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
import { WifiAuditWorkbench } from "@/components/academy/wifi-audit-workbench";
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
import {
  evaluateVapt101,
  VAPT1_01_ARTIFACTS,
  type VaptFixChoice,
  type VaptOwaspChoice,
  type VaptScopeChoice,
  type VaptSeverityChoice,
} from "@/lib/academy/evaluators/vapt-simulator";
import {
  runAi101Simulation,
  type AiEpochs,
  type AiEvalMetric,
  type AiLearningRate,
  type AiScalerOrder,
  type AiSplitChoice,
} from "@/lib/academy/evaluators/ai-simulator";
import {
  evaluateWifi101,
  type WifiCryptoUpgrade,
  type WifiPmfDefense,
  type WifiPrivilegeMode,
} from "@/lib/academy/evaluators/wifi-simulator";
import { getCourseTaxonomy, getFacultyById } from "@/lib/academy/taxonomy";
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
  const [mobileTab, setMobileTab] = React.useState<"brief" | "practice" | "results">(room.exerciseKind==="wifi_audit" ? "practice" : "brief");
  const [desktopBriefCollapsed, setDesktopBriefCollapsed] = React.useState(room.exerciseKind==="wifi_audit");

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

  // VAPT1-01 (Test IO / OWASP IDOR Triage) state
  const [vaptScope, setVaptScope] = React.useState<VaptScopeChoice>("");
  const [vaptOwasp, setVaptOwasp] = React.useState<VaptOwaspChoice>("");
  const [vaptSeverity, setVaptSeverity] = React.useState<VaptSeverityChoice>("");
  const [vaptFix, setVaptFix] = React.useState<VaptFixChoice>("");
  const [vaptRepro, setVaptRepro] = React.useState("");

  // AI1-01 (Train Model Simulator) state
  const [aiSplit, setAiSplit] = React.useState<AiSplitChoice>("100_0_0");
  const [aiScaler, setAiScaler] = React.useState<AiScalerOrder>("fit_all_before_split");
  const [aiLr, setAiLr] = React.useState<AiLearningRate>("0.5");
  const [aiEpochs, setAiEpochs] = React.useState<AiEpochs>(80);
  const [aiMetric, setAiMetric] = React.useState<AiEvalMetric>("accuracy_only");
  const [aiNote, setAiNote] = React.useState("");

  // WIFI1-01 (Airgorah-Inspired Wireless Security Audit PRO) state
  const [wifiPrivilege, setWifiPrivilege] = React.useState<WifiPrivilegeMode>("");
  const [wifiFlaggedAps, setWifiFlaggedAps] = React.useState<string[]>([]);
  const [wifiPmf, setWifiPmf] = React.useState<WifiPmfDefense>("");
  const [wifiCrypto, setWifiCrypto] = React.useState<WifiCryptoUpgrade>("");
  const [wifiReport, setWifiReport] = React.useState("");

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
        vaptScope,
        vaptOwasp,
        vaptSeverity,
        vaptFix,
        vaptRepro,
        aiSplit,
        aiScaler,
        aiLr,
        aiEpochs,
        aiMetric,
        aiNote,
        wifiPrivilege,
        wifiFlaggedAps,
        wifiPmf,
        wifiCrypto,
        wifiReport,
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
      vaptScope,
      vaptOwasp,
      vaptSeverity,
      vaptFix,
      vaptRepro,
      aiSplit,
      aiScaler,
      aiLr,
      aiEpochs,
      aiMetric,
      aiNote,
      wifiPrivilege,
      wifiFlaggedAps,
      wifiPmf,
      wifiCrypto,
      wifiReport,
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
      if (typeof d.vaptScope === "string") setVaptScope(d.vaptScope as VaptScopeChoice);
      if (typeof d.vaptOwasp === "string") setVaptOwasp(d.vaptOwasp as VaptOwaspChoice);
      if (typeof d.vaptSeverity === "string") setVaptSeverity(d.vaptSeverity as VaptSeverityChoice);
      if (typeof d.vaptFix === "string") setVaptFix(d.vaptFix as VaptFixChoice);
      if (typeof d.vaptRepro === "string") setVaptRepro(d.vaptRepro);
      if (typeof d.aiSplit === "string") setAiSplit(d.aiSplit as AiSplitChoice);
      if (typeof d.aiScaler === "string") setAiScaler(d.aiScaler as AiScalerOrder);
      if (typeof d.aiLr === "string") setAiLr(d.aiLr as AiLearningRate);
      if (typeof d.aiEpochs === "number") setAiEpochs(d.aiEpochs as AiEpochs);
      if (typeof d.aiMetric === "string") setAiMetric(d.aiMetric as AiEvalMetric);
      if (typeof d.aiNote === "string") setAiNote(d.aiNote);
      if (typeof d.wifiPrivilege === "string") setWifiPrivilege(d.wifiPrivilege as WifiPrivilegeMode);
      if (Array.isArray(d.wifiFlaggedAps)) setWifiFlaggedAps(d.wifiFlaggedAps);
      if (typeof d.wifiPmf === "string") setWifiPmf(d.wifiPmf as WifiPmfDefense);
      if (typeof d.wifiCrypto === "string") setWifiCrypto(d.wifiCrypto as WifiCryptoUpgrade);
      if (typeof d.wifiReport === "string") setWifiReport(d.wifiReport);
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
        vaptScope,
        vaptOwasp,
        vaptSeverity,
        vaptFix,
        vaptRepro,
        aiSplit,
        aiScaler,
        aiLr,
        aiEpochs,
        aiMetric,
        aiNote,
        wifiPrivilege,
        wifiFlaggedAps,
        wifiPmf,
        wifiCrypto,
        wifiReport,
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
    vaptScope,
    vaptOwasp,
    vaptSeverity,
    vaptFix,
    vaptRepro,
    aiSplit,
    aiScaler,
    aiLr,
    aiEpochs,
    aiMetric,
    aiNote,
    wifiPrivilege,
    wifiFlaggedAps,
    wifiPmf,
    wifiCrypto,
    wifiReport,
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

  const aiLiveSim = React.useMemo(
    () =>
      room.exerciseKind === "ai_training"
        ? runAi101Simulation({
            split: aiSplit,
            scalerOrder: aiScaler,
            learningRate: aiLr,
            epochs: aiEpochs,
            evalMetric: aiMetric,
            diagnosisNote: aiNote,
          })
        : null,
    [room.exerciseKind, aiSplit, aiScaler, aiLr, aiEpochs, aiMetric, aiNote],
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
    } else if (room.exerciseKind === "vapt_triage") {
      const ev = evaluateVapt101({
        scopeChoice: vaptScope,
        owaspChoice: vaptOwasp,
        severityChoice: vaptSeverity,
        fixChoice: vaptFix,
        reproNote: vaptRepro,
      });
      setEvaluation(ev);
      setLastCheckedFingerprint(currentFingerprint);
      if (ev.passed) toast.success("Đạt mức luyện tập VAPT1-01!");
      else toast.info("Xem phản hồi từng tiêu chí báo cáo lỗ hổng bên dưới.");
      setMobileTab("results");
    } else if (room.exerciseKind === "ai_training" && aiLiveSim) {
      setEvaluation(aiLiveSim.evaluation);
      setLastCheckedFingerprint(currentFingerprint);
      if (aiLiveSim.evaluation.passed) toast.success("Đạt mức luyện tập AI1-01!");
      else toast.info("Quan sát biểu đồ Loss và điều chỉnh lại pipeline huấn luyện.");
      setMobileTab("results");
    } else if (room.exerciseKind === "wifi_audit") {
      const res = evaluateWifi101({
        privilegeMode: wifiPrivilege,
        flaggedApIds: wifiFlaggedAps,
        pmfDefense: wifiPmf,
        cryptoUpgrade: wifiCrypto,
        auditReportNote: wifiReport,
      });
      setEvaluation(res.evaluation);
      setLastCheckedFingerprint(currentFingerprint);
      if (res.evaluation.passed) toast.success("Đạt chuẩn phòng thủ Wi-Fi PRO (WIFI1-01)!");
      else toast.info("Xem bảng phân tích từng tiêu chí kiểm định Wi-Fi bên dưới.");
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
    setVaptScope("");
    setVaptOwasp("");
    setVaptSeverity("");
    setVaptFix("");
    setVaptRepro("");
    setAiSplit("100_0_0");
    setAiScaler("fit_all_before_split");
    setAiLr("0.5");
    setAiEpochs(80);
    setAiMetric("accuracy_only");
    setAiNote("");
    setWifiPrivilege("");
    setWifiFlaggedAps([]);
    setWifiPmf("");
    setWifiCrypto("");
    setWifiReport("");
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
        <h2 className="text-base font-bold">Nhiệm vụ · 100 điểm</h2>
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

      <details className="space-y-3">
        <summary className="cursor-pointer rounded-xl border bg-card p-4 text-sm font-bold">Câu hỏi ôn tập và tài liệu</summary>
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
      </details>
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

      {/* VAPT1-01 Test IO / OWASP Vulnerability Triage Workspace */}
      {room.exerciseKind === "vapt_triage" ? (
        <div className="space-y-4">
          <div className="space-y-2.5 rounded-2xl border bg-card p-4">
            <h2 className="text-sm font-bold">
              Hồ sơ 3 mẫu HTTP giả lập (hocvien.internal.example)
            </h2>
            <div className="space-y-2.5">
              {VAPT1_01_ARTIFACTS.map((art) => (
                <div
                  key={art.id}
                  className={`rounded-xl border p-3 text-xs ${
                    art.scopeStatus === "out_of_scope"
                      ? "border-rose-500/35 bg-rose-500/5"
                      : "bg-background"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-foreground">{art.label}</strong>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        art.scopeStatus === "in_scope"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {art.scopeStatus === "in_scope" ? "IN-SCOPE" : "OUT-OF-SCOPE"}
                    </span>
                  </div>
                  <pre className="academy-code-editor mt-2 overflow-x-auto rounded-lg p-2.5 text-[11px]">
                    <code>{art.request}</code>
                  </pre>
                  <pre className="mt-1.5 overflow-x-auto rounded-lg border bg-muted/50 p-2.5 font-mono text-[11px]">
                    <code>{art.response}</code>
                  </pre>
                  <p className="mt-1.5 text-muted-foreground">{art.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="vapt-scope" className="block text-xs font-bold">
                1. Quyết định tuân thủ Scope
              </label>
              <select
                id="vapt-scope"
                value={vaptScope}
                onChange={(e) => setVaptScope(e.target.value as VaptScopeChoice)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value="">-- Chọn quyết định --</option>
                <option value="report_in_scope_idor_only">
                  Chỉ báo cáo lỗi sub_102 trong Scope, bỏ qua /admin/billing/*
                </option>
                <option value="test_billing_out_of_scope">
                  Thử luôn /admin/billing/export để lấy thêm lỗi
                </option>
                <option value="run_flood_scanner">
                  Chạy tool quét tự động tốc độ cao toàn bộ cổng
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vapt-owasp" className="block text-xs font-bold">
                2. Phân loại OWASP Top 10
              </label>
              <select
                id="vapt-owasp"
                value={vaptOwasp}
                onChange={(e) => setVaptOwasp(e.target.value as VaptOwaspChoice)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value="">-- Chọn nhóm lỗ hổng --</option>
                <option value="a01_idor">A01 · Broken Access Control (IDOR / BOLA)</option>
                <option value="a03_xss">A03 · Cross-Site Scripting (XSS)</option>
                <option value="a05_misconfig">A05 · Lỗi hiển thị CSS giao diện</option>
                <option value="csrf">CSRF · Giả mạo yêu cầu liên trang</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vapt-severity" className="block text-xs font-bold">
                3. Mức độ nghiêm trọng (Severity)
              </label>
              <select
                id="vapt-severity"
                value={vaptSeverity}
                onChange={(e) => setVaptSeverity(e.target.value as VaptSeverityChoice)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value="">-- Chọn mức độ --</option>
                <option value="low">Thấp (Low) — Chỉ lỗi thẩm mỹ</option>
                <option value="medium">Trung bình (Medium)</option>
                <option value="high">Cao (High) — Đọc chéo bài nộp &amp; điểm riêng tư người khác</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vapt-fix" className="block text-xs font-bold">
                4. Đề xuất bản vá triệt để
              </label>
              <select
                id="vapt-fix"
                value={vaptFix}
                onChange={(e) => setVaptFix(e.target.value as VaptFixChoice)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value="">-- Chọn phương án vá --</option>
                <option value="hide_ui_button">Ẩn đường dẫn sub_102 trên giao diện React</option>
                <option value="base64_encode_id">Mã hóa Base64 tham số ID trước khi gửi</option>
                <option value="enforce_server_rls_owner">
                  Kiểm tra owner_id = auth.uid() ở Server &amp; Postgres RLS, trả 403/404
                </option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="vapt-repro" className="block text-xs font-bold">
                5. Viết bước tái hiện chuẩn Test IO &amp; kiểm thử hồi quy sau vá (≥ 25 ký tự)
              </label>
              <Textarea
                id="vapt-repro"
                rows={2}
                maxLength={500}
                value={vaptRepro}
                onChange={(e) => setVaptRepro(e.target.value)}
                placeholder="Ví dụ: Đăng nhập bằng Học viên A, gọi GET /api/v1/submissions/sub_102 của Học viên B thấy trả 200. Sau khi vá RLS phải trả về 403/404..."
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* AI1-01 ML Pipeline & Interactive Live Loss Curve Simulator */}
      {room.exerciseKind === "ai_training" && aiLiveSim ? (
        <div className="space-y-4">
          {/* Live SVG Loss Chart & Metric Cards */}
          <div className="space-y-3 rounded-2xl border bg-slate-950 p-4 text-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                  Biểu đồ huấn luyện trực tiếp · Train Loss vs Validation Loss
                </p>
                <p className="text-sm font-extrabold text-white">{aiLiveSim.statusTitle}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono">
                  Val F1: <strong className="text-sky-300">{aiLiveSim.reportedValF1.toFixed(2)}</strong>
                </span>
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono">
                  Real Test F1:{" "}
                  <strong
                    className={
                      aiLiveSim.realTestF1 >= 0.85 ? "text-emerald-400" : "text-rose-400"
                    }
                  >
                    {aiLiveSim.realTestF1.toFixed(2)}
                  </strong>
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 440 160"
              className="h-auto w-full rounded-xl bg-slate-900/90 p-2"
              role="img"
              aria-label="Biểu đồ đường Train Loss màu ngọc và Validation Loss màu cam qua các epochs"
            >
              {[0.25, 0.5, 0.75, 1.0].map((v) => {
                const y = 136 - Math.min(1.6, v) * 72;
                return (
                  <g key={v}>
                    <line x1="36" y1={y} x2="424" y2={y} stroke="#334155" strokeDasharray="3 4" />
                    <text x="6" y={y + 3} fill="#94a3b8" fontSize="9" fontFamily="monospace">
                      {v.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {/* Train Loss Polyline (Teal) */}
              <polyline
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={aiLiveSim.curve
                  .map((pt, idx) => {
                    const x = 40 + (idx / (aiLiveSim.curve.length - 1)) * 380;
                    const y = Math.max(12, 136 - Math.min(1.65, pt.trainLoss) * 72);
                    return `${x},${y}`;
                  })
                  .join(" ")}
              />

              {/* Validation Loss Polyline (Amber/Rose) */}
              <polyline
                fill="none"
                stroke="#fb923c"
                strokeWidth="3"
                strokeDasharray="6 3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={aiLiveSim.curve
                  .map((pt, idx) => {
                    const x = 40 + (idx / (aiLiveSim.curve.length - 1)) * 380;
                    const y = Math.max(12, 136 - Math.min(1.65, pt.valLoss) * 72);
                    return `${x},${y}`;
                  })
                  .join(" ")}
              />

              <text x="42" y="152" fill="#2dd4bf" fontSize="10" fontWeight="700">
                ● Train Loss ({aiLiveSim.trainLossFinal.toFixed(2)})
              </text>
              <text x="200" y="152" fill="#fb923c" fontSize="10" fontWeight="700">
                -- Val Loss ({aiLiveSim.valLossFinal.toFixed(2)})
              </text>
              <text x="355" y="152" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
                Epochs: {aiEpochs}
              </text>
            </svg>

            <p className="text-xs leading-relaxed text-slate-300">{aiLiveSim.statusDetail}</p>
          </div>

          {/* Pipeline Controls */}
          <div className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="ai-split" className="block text-xs font-bold">
                1. Tỷ lệ chia Train / Val / Test
              </label>
              <select
                id="ai-split"
                value={aiSplit}
                onChange={(e) => setAiSplit(e.target.value as AiSplitChoice)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value="100_0_0">100% Train / 0% Val / 0% Test</option>
                <option value="40_30_30">40% Train / 30% Val / 30% Test</option>
                <option value="70_15_15">70% Train / 15% Val / 15% Test</option>
                <option value="80_10_10">80% Train / 10% Val / 10% Test</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ai-scaler" className="block text-xs font-bold">
                2. Thứ tự chuẩn hóa dữ liệu (Scaling)
              </label>
              <select
                id="ai-scaler"
                value={aiScaler}
                onChange={(e) => setAiScaler(e.target.value as AiScalerOrder)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value="fit_all_before_split">
                  Fit scaler trên TOÀN BỘ dữ liệu rồi mới chia tập
                </option>
                <option value="fit_train_only">
                  Chia tập trước, CHỈ fit scaler trên Train rồi transform Val/Test
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ai-lr" className="block text-xs font-bold">
                3a. Learning Rate (Tốc độ học)
              </label>
              <select
                id="ai-lr"
                value={aiLr}
                onChange={(e) => setAiLr(e.target.value as AiLearningRate)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value="0.0001">0.0001 (Quá chậm)</option>
                <option value="0.01">0.01 (Ổn định)</option>
                <option value="0.5">0.5 (Quá lớn — dễ phân kỳ)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ai-epochs" className="block text-xs font-bold">
                3b. Số vòng huấn luyện (Epochs)
              </label>
              <select
                id="ai-epochs"
                value={aiEpochs}
                onChange={(e) => setAiEpochs(Number(e.target.value) as AiEpochs)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value={3}>3 Epochs (Học chưa đủ)</option>
                <option value={15}>15 Epochs (Hội tụ cân bằng)</option>
                <option value={80}>80 Epochs (Dễ Overfitting)</option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="ai-metric" className="block text-xs font-bold">
                4. Chỉ số đánh giá chính cho dữ liệu lệch lớp (90% sạch / 10% bất thường)
              </label>
              <select
                id="ai-metric"
                value={aiMetric}
                onChange={(e) => setAiMetric(e.target.value as AiEvalMetric)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
              >
                <option value="accuracy_only">Chỉ dùng Accuracy tổng thể</option>
                <option value="f1_precision_recall">
                  Dùng Precision · Recall · F1-Score + Confusion Matrix
                </option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="ai-note" className="block text-xs font-bold">
                5. Ghi chú chẩn đoán mô hình (≥ 20 ký tự)
              </label>
              <Textarea
                id="ai-note"
                rows={2}
                maxLength={400}
                value={aiNote}
                onChange={(e) => setAiNote(e.target.value)}
                placeholder="Ví dụ: Chia Train/Val/Test trước khi fit scaler để tránh Data Leakage; dùng F1 thay vì Accuracy vì dữ liệu lệch lớp 90/10..."
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* WIFI1-01 Airgorah-Inspired Wireless Security Audit & Defense PRO Lab */}
      {room.exerciseKind === "wifi_audit" ? (
        <WifiAuditWorkbench
          privilegeMode={wifiPrivilege}
          setPrivilegeMode={setWifiPrivilege}
          flaggedApIds={wifiFlaggedAps}
          setFlaggedApIds={setWifiFlaggedAps}
          pmfDefense={wifiPmf}
          setPmfDefense={setWifiPmf}
          cryptoUpgrade={wifiCrypto}
          setCryptoUpgrade={setWifiCrypto}
          auditReportNote={wifiReport}
          setAuditReportNote={setWifiReport}
        />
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
          {(() => {
            const fac = getFacultyById(getCourseTaxonomy(room.courseCode).facultyId);
            return (
              <Link href={`/learn/faculties/${fac.slug}`} className="hover:underline">
                {fac.shortTitle}
              </Link>
            );
          })()}
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          <Link href={`/learn/courses/${courseSlug}`} className="hover:underline">
            {courseTitle}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          <span className="font-mono font-bold">{room.id}</span>
          {["wifi_audit","sec_simulation","vapt_triage"].includes(room.exerciseKind) && <Link href="/learn/cyber" className="rounded-lg bg-cyan-600/10 px-2 py-1 font-bold text-cyan-800 dark:text-cyan-300">10 bài phòng thủ mạng →</Link>}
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
                <p className="text-xs text-muted-foreground">Phòng tiếp theo</p>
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
