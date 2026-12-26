/**
 * Deterministic Tier 3–4 Hands-On Lab Engine, Seeded Datasets, Practice Variants,
 * Authoritative Chapter Citations, and 100-Point Rubric Graders (25/25/25/15/10).
 *
 * Practice pass threshold: 80/100 AND all mandatory core criteria must pass.
 * Strictly separates automated measurable grading from self-reflection / human review.
 * Never modifies official certificate issuance rules.
 */

export const DEEP_LAB_PASS_THRESHOLD = 80;

export interface DeepLabSourceRef {
  title: string;
  chapter: string;
  url: string;
  verifiedOn: string;
  authoredNoteVi: string;
  authoredNoteEn: string;
}

export interface DeepLabRubricItem {
  id: "evidence" | "action" | "verify" | "explain" | "handover";
  labelVi: string;
  labelEn: string;
  maxPoints: 25 | 15 | 10;
  points: number;
  passed: boolean;
  mandatory: boolean;
  autoGraded: boolean;
  feedbackVi: string;
  feedbackEn: string;
}

export interface DeepLabGradeResult {
  labId: string;
  seed: string;
  score: number;
  maxScore: 100;
  mandatoryPassed: boolean;
  passed: boolean;
  rubric: DeepLabRubricItem[];
  manualReviewNoteVi?: string;
  manualReviewNoteEn?: string;
}

export interface DeepLabHint {
  level: 1 | 2 | 3;
  vi: string;
  en: string;
}

// ============================================================================
// LAB 1: WEB INCIDENT (LAB18 — web-defense)
// 200 HTTP 200 responses (190 matched auth log, 10 missing trace = 5%) + 48 HTTP 403 denials
// Variants: baseline | variant_denom (250/15=6% + dupes) | variant_tz (UTC vs +07:00 skew)
// ============================================================================

export type WebIncidentSeed = "baseline" | "variant_denom" | "variant_tz";

export interface WebIncidentRecord {
  requestId: string;
  timestampIso: string;
  hourUtc: number;
  role: "owner" | "guest" | "tutor" | "admin";
  httpStatus: 200 | 403;
  rowsReturned: number;
  responseBytes: number;
  authDecisionId: string | null;
  authDecision: "ALLOW" | "DENY" | "MISSING_TRACE";
  isDuplicate?: boolean;
  timezoneNote?: string;
}

export interface WebIncidentDataset {
  seed: WebIncidentSeed;
  labelVi: string;
  labelEn: string;
  successTotal: number;
  matchedAuthCount: number;
  missingTraceCount: number;
  deniedTotal: number;
  expectedMissingPercent: number;
  records: WebIncidentRecord[];
  missingIds: string[];
  hints: [DeepLabHint, DeepLabHint, DeepLabHint];
  transferPromptVi: string;
  transferPromptEn: string;
  sources: DeepLabSourceRef[];
}

export function generateWebIncidentDataset(
  seed: WebIncidentSeed = "baseline",
): WebIncidentDataset {
  const successTotal = seed === "variant_denom" ? 250 : 200;
  const missingTraceCount = seed === "variant_denom" ? 15 : 10;
  const matchedAuthCount = successTotal - missingTraceCount;
  const deniedTotal = seed === "variant_denom" ? 62 : 48;
  const expectedMissingPercent = Math.round(
    (missingTraceCount / successTotal) * 100,
  ); // 5% on baseline & variant_tz, 6% on variant_denom

  const roles: ("owner" | "guest" | "tutor" | "admin")[] = [
    "owner",
    "owner",
    "tutor",
    "guest",
    "admin",
  ];
  const records: WebIncidentRecord[] = [];
  const missingIds: string[] = [];

  // Deterministic spacing for missing-trace IDs across the 200/250 successful rows
  const step = Math.floor(successTotal / missingTraceCount);
  const missingIndices = new Set<number>();
  for (let m = 0; m < missingTraceCount; m++) {
    missingIndices.add(4 + m * step);
  }

  for (let i = 0; i < successTotal; i++) {
    const reqId = `REQ-200-${String(i + 1).padStart(3, "0")}`;
    const isMissing = missingIndices.has(i);
    const hourUtc = 8 + (i % 4); // 08:00 .. 11:00 UTC
    const minute = (i * 7) % 60;
    const role = isMissing
      ? i % 2 === 0
        ? "owner"
        : "tutor"
      : roles[i % roles.length];
    const isZeroRowEdge = i === 12; // Famous 200 OK with 0 rows!
    const tzSkew =
      seed === "variant_tz" && isMissing && missingIds.length < 4;

    const timestampIso = tzSkew
      ? `2026-12-25T${String(hourUtc + 7).padStart(2, "0")}:${String(minute).padStart(2, "0")}:14+07:00`
      : `2026-12-25T${String(hourUtc).padStart(2, "0")}:${String(minute).padStart(2, "0")}:14Z`;

    if (isMissing) missingIds.push(reqId);

    records.push({
      requestId: reqId,
      timestampIso,
      hourUtc,
      role: isZeroRowEdge ? "guest" : role,
      httpStatus: 200,
      rowsReturned: isZeroRowEdge ? 0 : role === "guest" ? 0 : 1,
      responseBytes: isZeroRowEdge ? 42 : role === "guest" ? 64 : 1280,
      authDecisionId: isMissing ? null : `AUTH-${String(i + 101).padStart(4, "0")}`,
      authDecision: isMissing ? "MISSING_TRACE" : "ALLOW",
      timezoneNote: tzSkew ? "+07:00 local offset (= same UTC hour)" : undefined,
    });
  }

  // Optional duplicate log row in variant_denom (same requestId shouldn't inflate missing count!)
  if (seed === "variant_denom" && missingIds[0]) {
    records.push({
      ...records.find((r) => r.requestId === missingIds[0])!,
      isDuplicate: true,
    });
  }

  // Separate dataset: 48 (or 62) HTTP 403 denials at gateway
  for (let d = 0; d < deniedTotal; d++) {
    const hourUtc = 8 + (d % 4);
    const minute = (d * 11) % 60;
    records.push({
      requestId: `REQ-403-${String(d + 1).padStart(3, "0")}`,
      timestampIso: `2026-12-25T${String(hourUtc).padStart(2, "0")}:${String(minute).padStart(2, "0")}:03Z`,
      hourUtc,
      role: "guest",
      httpStatus: 403,
      rowsReturned: 0,
      responseBytes: 98,
      authDecisionId: `DENY-${String(d + 1).padStart(4, "0")}`,
      authDecision: "DENY",
    });
  }

  return {
    seed,
    labelVi:
      seed === "baseline"
        ? "Bộ chuẩn (200 thành công · 190 đối chiếu · 10 thiếu · 48 từ chối)"
        : seed === "variant_denom"
          ? "Biến thể A (250 thành công · 15 thiếu · có bản ghi trùng)"
          : "Biến thể B (200 thành công · 4 bản ghi lệch múi giờ +07:00)",
    labelEn:
      seed === "baseline"
        ? "Baseline (200 OK · 190 matched · 10 missing · 48 denied)"
        : seed === "variant_denom"
          ? "Variant A (250 OK · 15 missing · duplicate row)"
          : "Variant B (200 OK · 4 records with +07:00 offset)",
    successTotal,
    matchedAuthCount,
    missingTraceCount,
    deniedTotal,
    expectedMissingPercent,
    records,
    missingIds,
    hints: [
      {
        level: 1,
        vi: "Lọc riêng HTTP 200 và cột quyết định quyền = MISSING_TRACE. Tập 48 lượt HTTP 403 nằm ở mẫu riêng — đừng cộng vào mẫu số!",
        en: "Filter to HTTP 200 and MISSING_TRACE only. Do not include the 48 separate HTTP 403 denials in the denominator.",
      },
      {
        level: 2,
        vi: `Công thức tỷ lệ thiếu dấu vết = (${missingTraceCount} / ${successTotal}) × 100 = ${expectedMissingPercent}%. Ma trận hồi quy 3 vai trò: owner → 200 (1 bản ghi), guest → 403 (0 bản ghi), tutor → 403 (0 bản ghi riêng tư).`,
        en: `Missing ratio = (${missingTraceCount} / ${successTotal}) × 100 = ${expectedMissingPercent}%. Three-role matrix: owner=200/1 row, guest=403/0 rows, tutor=403/0 private rows.`,
      },
      {
        level: 3,
        vi: "HTTP 200 với 0 rows hoặc thiếu dấu vết KHÔNG tự chứng minh rò rỉ dữ liệu. Hãy chọn kết luận có giới hạn và ghi rõ người đối soát + mốc cập nhật.",
        en: "HTTP 200 with 0 rows or missing telemetry does NOT alone prove data exposure. Choose the bounded conclusion and name an owner + recheck time.",
      },
    ],
    transferPromptVi:
      "Tình huống chuyển giao: Một endpoint export PDF trả 200 OK trong 310 lượt, 12 lượt không có mã phiên nhưng kích thước phản hồi đều = 0 byte. Bạn tính tỷ lệ thiếu dấu vết thế nào và bước kiểm tra nào chạy trước khi báo sự cố lộ dữ liệu?",
    transferPromptEn:
      "Transfer scenario: A PDF export endpoint returned 310 HTTP 200 responses; 12 lacked session logs but returned 0 bytes. What is the missing ratio and what check must run before declaring disclosure?",
    sources: [
      {
        title: "OWASP REST Security Cheat Sheet",
        chapter: "Access Control & Audit Logging",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html",
        verifiedOn: "2026-12-26",
        authoredNoteVi: "Tự biên soạn bộ 200+48 bản ghi giả lập và ma trận hồi quy 3 vai trò theo nguyên tắc phân quyền OWASP.",
        authoredNoteEn: "Self-authored 200+48 synthetic trace table and 3-role regression matrix grounded in OWASP access control principles.",
      },
      {
        title: "OWASP ASVS",
        chapter: "V4 Access Control Verification Requirements",
        url: "https://github.com/OWASP/ASVS",
        verifiedOn: "2026-12-26",
        authoredNoteVi: "Áp dụng nguyên tắc từ chối mặc định (deny by default) cho ma trận owner/guest/tutor.",
        authoredNoteEn: "Applied deny-by-default verification principles for owner/guest/tutor authorization checks.",
      },
    ],
  };
}

export interface WebIncidentSubmission {
  selectedIds: string[];
  missingPercentInput: number;
  conclusionChoice:
    | "reconcile_missing_no_proven_leak"
    | "all_200_are_data_leak"
    | "ignore_because_403_blocked";
  matrix: {
    ownerStatus: number;
    ownerRows: number;
    guestStatus: number;
    guestRows: number;
    tutorStatus: number;
    tutorRows: number;
  };
  handoverOwner: string;
  handoverRecheck: string;
  handoverNote: string;
}

export function gradeWebIncidentLab(
  dataset: WebIncidentDataset,
  sub: WebIncidentSubmission,
): DeepLabGradeResult {
  const uniqueSelected = Array.from(new Set(sub.selectedIds));
  const expectedSet = new Set(dataset.missingIds);
  const exactMatches = uniqueSelected.filter((id) => expectedSet.has(id)).length;
  const falsePositives = uniqueSelected.filter((id) => !expectedSet.has(id)).length;
  const evidencePassed =
    exactMatches === expectedSet.size && falsePositives === 0;
  const evidencePoints = evidencePassed
    ? 25
    : Math.max(0, Math.round((exactMatches / expectedSet.size) * 20) - falsePositives * 4);

  const percentOk =
    Number.isFinite(sub.missingPercentInput) &&
    Math.abs(sub.missingPercentInput - dataset.expectedMissingPercent) < 0.01;
  const verifyMatrixOk =
    sub.matrix.ownerStatus === 200 &&
    sub.matrix.ownerRows === 1 &&
    sub.matrix.guestStatus === 403 &&
    sub.matrix.guestRows === 0 &&
    sub.matrix.tutorStatus === 403 &&
    sub.matrix.tutorRows === 0;

  const actionPoints = percentOk ? 25 : 0;
  const verifyPoints = verifyMatrixOk ? 25 : 0;

  const explainOk = sub.conclusionChoice === "reconcile_missing_no_proven_leak";
  const explainPoints = explainOk ? 15 : 0;

  const handoverOk =
    sub.handoverOwner.trim().length >= 2 &&
    sub.handoverRecheck.trim().length >= 3 &&
    sub.handoverNote.trim().length >= 20;
  const handoverPoints = handoverOk ? 10 : sub.handoverNote.trim().length >= 10 ? 5 : 0;

  const rubric: DeepLabRubricItem[] = [
    {
      id: "evidence",
      labelVi: "Chọn đúng danh sách ID thiếu dấu vết quyền",
      labelEn: "Select exact missing-trace Request IDs",
      maxPoints: 25,
      points: evidencePoints,
      passed: evidencePassed,
      mandatory: true,
      autoGraded: true,
      feedbackVi: evidencePassed
        ? `Khớp đủ ${expectedSet.size}/${expectedSet.size} mã cần đối soát, 0 báo nhầm.`
        : `Đúng ${exactMatches}/${expectedSet.size} mã, báo nhầm ${falsePositives} mã. Hãy lọc HTTP 200 + MISSING_TRACE (không chọn dòng 403 hay bản trùng).`,
      feedbackEn: evidencePassed
        ? `Matched all ${expectedSet.size}/${expectedSet.size} missing-trace IDs with 0 false positives.`
        : `Matched ${exactMatches}/${expectedSet.size} with ${falsePositives} false positive(s). Filter to HTTP 200 + MISSING_TRACE.`,
    },
    {
      id: "action",
      labelVi: "Tính chính xác phần trăm thiếu dấu vết trên tập thành công",
      labelEn: "Compute exact missing percentage on successful set",
      maxPoints: 25,
      points: actionPoints,
      passed: percentOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: percentOk
        ? `Chính xác ${dataset.expectedMissingPercent}% (${dataset.missingTraceCount}/${dataset.successTotal}). Không cộng nhầm ${dataset.deniedTotal} lượt 403 vào mẫu số.`
        : `Chưa đúng. Đáp số trên tập thành công là ${dataset.missingTraceCount} / ${dataset.successTotal} × 100 = ${dataset.expectedMissingPercent}%.`,
      feedbackEn: percentOk
        ? `Exact ${dataset.expectedMissingPercent}% (${dataset.missingTraceCount}/${dataset.successTotal}), excluding the ${dataset.deniedTotal} separate denials.`
        : `Incorrect. Use only the successful denominator: ${dataset.missingTraceCount} / ${dataset.successTotal} × 100 = ${dataset.expectedMissingPercent}%.`,
    },
    {
      id: "verify",
      labelVi: "Kiểm chứng ma trận hồi quy 3 vai trò (owner / guest / tutor)",
      labelEn: "Verify 3-role authorization regression matrix",
      maxPoints: 25,
      points: verifyPoints,
      passed: verifyMatrixOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: verifyMatrixOk
        ? "Ma trận đạt chuẩn: owner=200 (1 bản ghi), guest=403 (0), tutor=403 (0 bản ghi riêng tư)."
        : "Kiểm lại ma trận: chỉ owner nhận 200 với 1 bản ghi; guest và tutor không được giao bài đều phải nhận 403 và 0 bản ghi.",
      feedbackEn: verifyMatrixOk
        ? "Regression matrix verified: owner=200 (1 row), guest=403 (0), tutor=403 (0)."
        : "Recheck matrix: only owner receives 200/1 row; guest and unassigned tutor must get 403/0 rows.",
    },
    {
      id: "explain",
      labelVi: "Kết luận có giới hạn (không quy kết lộ dữ liệu từ HTTP 200 đơn lẻ)",
      labelEn: "Bounded conclusion (do not equate HTTP 200 with exposure)",
      maxPoints: 15,
      points: explainPoints,
      passed: explainOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: explainOk
        ? "Chính xác: tách rõ thiếu dấu vết với rò rỉ xác nhận; đối chiếu cả số bản ghi trả về."
        : "Không kết luận lộ dữ liệu chỉ từ HTTP 200 đơn lẻ (hoặc bỏ qua dấu vết thiếu). Cần đối soát bổ sung.",
      feedbackEn: explainOk
        ? "Correct: missing telemetry does not alone prove disclosure; reconcile payloads and principals."
        : "Never declare exposure from HTTP 200 alone or dismiss missing logs without reconciliation.",
    },
    {
      id: "handover",
      labelVi: "Bàn giao đối soát (người phụ trách, mốc kiểm lại, nội dung)",
      labelEn: "Reconciliation handover (owner, recheck time, summary)",
      maxPoints: 10,
      points: handoverPoints,
      passed: handoverOk,
      mandatory: false,
      autoGraded: false,
      feedbackVi: handoverOk
        ? "Đủ trường bàn giao bắt buộc (phần diễn đạt chi tiết cần tự đối chiếu hoặc người chấm duyệt)."
        : "Cần điền rõ tên người phụ trách, mốc giờ kiểm tra lại và ít nhất 20 ký tự tóm tắt giới hạn.",
      feedbackEn: handoverOk
        ? "Handover fields present (narrative depth is self-assessed / reviewer-checked)."
        : "Provide owner, next recheck timestamp, and at least 20 characters summarizing open limits.",
    },
  ];

  const score = rubric.reduce((s, r) => s + r.points, 0);
  const mandatoryPassed = rubric.filter((r) => r.mandatory).every((r) => r.passed);

  return {
    labId: "LAB18-DEEP",
    seed: dataset.seed,
    score,
    maxScore: 100,
    mandatoryPassed,
    passed: mandatoryPassed && score >= DEEP_LAB_PASS_THRESHOLD,
    rubric,
    manualReviewNoteVi:
      "Tự chấm 90 điểm đo được + kiểm cấu trúc bàn giao 10 điểm; nội dung báo cáo sự cố thực tế vẫn cần tự rà soát / người hướng dẫn duyệt.",
    manualReviewNoteEn:
      "90 measurable points auto-graded + 10 structured handover checks; narrative quality remains self/peer reviewed.",
  };
}

// ============================================================================
// LAB 2: SERVER RECOVERY (LAB19 — server-recovery)
// 15 one-minute windows, v8/v9, traffic, 5xx, p95, disk 96%
// Boundary: 2,000 requests @ < 1% -> 19 passes, 20 fails!
// Edge cases: zero traffic window, short spike, disk still 96% after rollback
// ============================================================================

export type ServerRecoverySeed = "baseline" | "variant_canary";

export interface TelemetryWindow {
  minute: number; // 0..14
  label: string;
  version: "v8" | "v9";
  requests: number;
  errors5xx: number;
  errorPct: number | null; // null when requests === 0 (zero-traffic edge case!)
  p95Ms: number;
  diskPct: number;
  note?: string;
}

export interface ServerRecoveryDataset {
  seed: ServerRecoverySeed;
  releaseMinute: number; // T+4
  verifyRequests: number; // 2000
  thresholdPct: number; // 1.0 (strictly under)
  maxAllowedErrors: number; // 19
  failingBoundaryErrors: number; // 20
  windowsBeforeRollback: TelemetryWindow[];
  windowsAfterRollback: TelemetryWindow[];
  hints: [DeepLabHint, DeepLabHint, DeepLabHint];
  transferPromptVi: string;
  transferPromptEn: string;
  sources: DeepLabSourceRef[];
}

export function generateServerRecoveryDataset(
  seed: ServerRecoverySeed = "baseline",
): ServerRecoveryDataset {
  const isVariant = seed === "variant_canary";
  const verifyRequests = isVariant ? 5000 : 2000;
  const thresholdPct = isVariant ? 0.5 : 1.0;
  const failingBoundaryErrors = Math.round((verifyRequests * thresholdPct) / 100); // 20 or 25
  const maxAllowedErrors = failingBoundaryErrors - 1; // 19 or 24

  const before: TelemetryWindow[] = Array.from({ length: 15 }, (_, m) => {
    const version: "v8" | "v9" = m < 4 ? "v8" : "v9";
    const isZeroTraffic = m === 11; // Zero-traffic edge case!
    const isShortSpike = m === 2; // Pre-release short spike on v8 (2.1% for 1 min then recovers)
    const requests = isZeroTraffic ? 0 : 180 + ((m * 23) % 60);
    let errors5xx = 0;
    if (isZeroTraffic) {
      errors5xx = 0;
    } else if (m < 4) {
      errors5xx = isShortSpike ? 4 : m === 0 ? 0 : 1;
    } else {
      errors5xx = Math.round(requests * (0.11 + (m % 3) * 0.018));
    }
    const errorPct =
      requests === 0 ? null : Number(((errors5xx / requests) * 100).toFixed(2));
    const p95Ms = isZeroTraffic ? 0 : m < 4 ? (isShortSpike ? 420 : 140) : 980 + m * 35;
    const diskPct = m < 6 ? 94 : 96; // Disk climbs to 96% and stays full!

    return {
      minute: m,
      label: `T+${String(m).padStart(2, "0")}`,
      version,
      requests,
      errors5xx,
      errorPct,
      p95Ms,
      diskPct,
      note: isZeroTraffic
        ? "Không có lưu lượng (0 req) — tỷ lệ lỗi không xác định"
        : isShortSpike
          ? "Đỉnh ngắn 1 phút trước phát hành"
          : m === 4
            ? "Mốc phát hành v9"
            : undefined,
    };
  });

  // After rolling back to v8 at T+9: 5xx drops below 1%, p95 stabilizes, BUT disk STAYS 96%!
  const after: TelemetryWindow[] = before.map((w) => {
    if (w.minute < 9) return w;
    if (w.requests === 0) {
      return { ...w, version: "v8", diskPct: 96 };
    }
    const recoveredErr = w.minute === 9 ? 6 : 1;
    return {
      ...w,
      version: "v8",
      errors5xx: recoveredErr,
      errorPct: Number(((recoveredErr / w.requests) * 100).toFixed(2)),
      p95Ms: w.minute === 9 ? 310 : 148,
      diskPct: 96, // Disk stays 96% — MUST track separately!
      note:
        w.minute === 9
          ? "Bắt đầu quay lui về v8"
          : w.minute === 14
            ? "Lỗi ổn định < 1% nhưng ổ đĩa VẪN 96%"
            : w.note,
    };
  });

  return {
    seed,
    releaseMinute: 4,
    verifyRequests,
    thresholdPct,
    maxAllowedErrors,
    failingBoundaryErrors,
    windowsBeforeRollback: before,
    windowsAfterRollback: after,
    hints: [
      {
        level: 1,
        vi: "Quan sát mốc T+04 nơi phiên bản chuyển từ v8 sang v9 và 5xx nhảy vọt > 11%. Đừng nhầm đỉnh ngắn T+02 (vẫn là v8) với lỗi phát hành.",
        en: "Look at T+04 where v8 switches to v9 and 5xx jumps above 11%. Do not confuse the 1-minute spike at T+02 with the release regression.",
      },
      {
        level: 2,
        vi: `Với ${verifyRequests.toLocaleString()} yêu cầu và ngưỡng DƯỚI ${thresholdPct}%, đúng ${failingBoundaryErrors} lỗi là bằng ${thresholdPct}% (TRƯỢT), nên tối đa chỉ chấp nhận ${maxAllowedErrors} lỗi (ĐẠT).`,
        en: `For ${verifyRequests.toLocaleString()} requests strictly under ${thresholdPct}%, ${failingBoundaryErrors} is exactly ${thresholdPct}% (FAIL), so at most ${maxAllowedErrors} passes.`,
      },
      {
        level: 3,
        vi: "Sau khi bấm mô phỏng quay lui về v8, để ý cửa sổ T+11 có 0 yêu cầu (không tính là đạt) và ổ đĩa VẪN ở 96% -> chỉ đóng sự cố phát hành sau khi tách phiếu xử lý ổ đĩa riêng và có kế hoạch có chủ trì + điều kiện dừng.",
        en: "After simulating rollback to v8, note T+11 has 0 requests (undefined rate) and disk stays at 96% — keep disk tracking open and include owner, recheck time, and stop threshold.",
      },
    ],
    transferPromptVi:
      "Tình huống chuyển giao: Sau khi quay lui dịch vụ thanh toán, 3 phút đầu đều có 0 lưu lượng do cân bằng tải chưa mở lại. Vì sao không được đóng sự cố lúc đó?",
    transferPromptEn:
      "Transfer scenario: After rolling back a checkout service, the first 3 minutes have 0 traffic because the load balancer hasn't drained back. Why can you not declare recovery yet?",
    sources: [
      {
        title: "Google SRE Workbook",
        chapter: "Canarying Releases & Rollback Criteria",
        url: "https://sre.google/workbook/canarying-releases/",
        verifiedOn: "2026-12-26",
        authoredNoteVi: "Tự biên soạn 15 cửa sổ telemetry 1 phút, ca biên 0 lưu lượng và bài kiểm ngưỡng < 1% (19 đạt / 20 trượt).",
        authoredNoteEn: "Self-authored 15 one-minute telemetry windows, zero-traffic edge case, and strict <1% boundary verification (19 pass / 20 fail).",
      },
      {
        title: "Google SRE Book",
        chapter: "Table of Contents — Managing Incidents & Release Engineering",
        url: "https://sre.google/sre-book/table-of-contents/",
        verifiedOn: "2026-12-26",
        authoredNoteVi: "Áp dụng chuẩn tách biệt nguyên nhân phát hành và dung lượng đĩa khi đóng sự cố.",
        authoredNoteEn: "Applied SRE incident closure separation between release regressions and persistent disk saturation.",
      },
    ],
  };
}

export interface ServerRecoverySubmission {
  markedReleaseMinute: number | null;
  rollbackSimulated: boolean;
  maxErrorsAllowedInput: number;
  boundary20PassesChoice: "pass" | "fail";
  zeroTrafficMeaningChoice: "undefined_wait_traffic" | "zero_percent_pass";
  closureDecision:
    | "close_release_track_disk_separately"
    | "close_all_immediately"
    | "delete_logs_to_free_disk";
  planOwner: string;
  planRecheck: string;
  planStopCondition: string;
}

export function gradeServerRecoveryLab(
  dataset: ServerRecoveryDataset,
  sub: ServerRecoverySubmission,
): DeepLabGradeResult {
  const releaseOk = sub.markedReleaseMinute === dataset.releaseMinute;
  const rollbackOk = sub.rollbackSimulated === true;
  const boundaryOk =
    sub.maxErrorsAllowedInput === dataset.maxAllowedErrors &&
    sub.boundary20PassesChoice === "fail" &&
    sub.zeroTrafficMeaningChoice === "undefined_wait_traffic";
  const closureOk =
    sub.closureDecision === "close_release_track_disk_separately";
  const handoverOk =
    sub.planOwner.trim().length >= 2 &&
    sub.planRecheck.trim().length >= 3 &&
    sub.planStopCondition.trim().length >= 10;

  const rubric: DeepLabRubricItem[] = [
    {
      id: "evidence",
      labelVi: "Đánh dấu đúng mốc phát hành v9 (không nhầm đỉnh ngắn T+02)",
      labelEn: "Mark exact v9 release minute (ignoring T+02 short spike)",
      maxPoints: 25,
      points: releaseOk ? 25 : 0,
      passed: releaseOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: releaseOk
        ? "Chính xác T+04: tách được đỉnh ngắn T+02 trên v8 khỏi sự cố bản v9."
        : "Chưa đúng mốc phát hành. Đối chiếu cột phiên bản v8 → v9 tại T+04.",
      feedbackEn: releaseOk
        ? "Exact T+04 release inflection marked, distinguishing the T+02 v8 spike."
        : "Check where version transitions from v8 to v9 (T+04).",
    },
    {
      id: "action",
      labelVi: "Thực hiện quay lui v9 → v8 trên mô phỏng & so trước/sau",
      labelEn: "Execute simulated v9 → v8 rollback and compare before/after",
      maxPoints: 25,
      points: rollbackOk ? 25 : 0,
      passed: rollbackOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: rollbackOk
        ? "Đã chạy mô phỏng quay lui về v8 và quan sát 5xx giảm < 1% trong khi đĩa vẫn 96%."
        : "Bạn chưa kích hoạt mô phỏng quay lui v9 → v8 để đối chiếu dữ liệu trước/sau.",
      feedbackEn: rollbackOk
        ? "Simulated rollback executed; 5xx recovered below 1% while disk stayed at 96%."
        : "Run the simulated rollback to compare pre/post metrics before deciding.",
    },
    {
      id: "verify",
      labelVi: `Kiểm chứng biên (${dataset.maxAllowedErrors} đạt, ${dataset.failingBoundaryErrors} trượt) & ca 0 lưu lượng`,
      labelEn: `Boundary math (${dataset.maxAllowedErrors} pass, ${dataset.failingBoundaryErrors} fail) & zero-traffic edge`,
      maxPoints: 25,
      points: boundaryOk ? 25 : sub.maxErrorsAllowedInput === dataset.maxAllowedErrors ? 12 : 0,
      passed: boundaryOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: boundaryOk
        ? `Chính xác: ${dataset.maxAllowedErrors} lỗi đạt, ${dataset.failingBoundaryErrors} lỗi trượt (đúng ngưỡng ${dataset.thresholdPct}%), và cửa sổ 0 lưu lượng chưa đủ bằng chứng ổn định.`
        : `Kiểm lại: với ${dataset.verifyRequests} yêu cầu và ngưỡng DƯỚI ${dataset.thresholdPct}%, ${dataset.maxAllowedErrors} đạt còn ${dataset.failingBoundaryErrors} trượt; cửa sổ 0 lưu lượng có tỷ lệ lỗi không xác định.`,
      feedbackEn: boundaryOk
        ? `Verified: ${dataset.maxAllowedErrors} passes, ${dataset.failingBoundaryErrors} fails, and zero-traffic windows do not prove recovery.`
        : `Recheck: strictly under ${dataset.thresholdPct}% of ${dataset.verifyRequests} means ${dataset.maxAllowedErrors} passes and ${dataset.failingBoundaryErrors} fails; 0 traffic is undefined.`,
    },
    {
      id: "explain",
      labelVi: "Quyết định đóng sự cố có điều kiện (tách riêng ổ đĩa 96%)",
      labelEn: "Conditional closure decision (track 96% disk separately)",
      maxPoints: 15,
      points: closureOk ? 15 : 0,
      passed: closureOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: closureOk
        ? "Chuẩn xác: giữ nguyên nhật ký để phân tích và theo dõi dung lượng đĩa 96% ở luồng riêng."
        : "Không xóa sạch log hoặc đóng toàn bộ sự cố khi ổ đĩa vẫn ở 96%.",
      feedbackEn: closureOk
        ? "Correct: preserve logs and track the 96% disk pressure separately from the rollback."
        : "Never wipe logs or declare full health while disk remains at 96%.",
    },
    {
      id: "handover",
      labelVi: "Kế hoạch bàn giao (người phụ trách, mốc kiểm lại, điều kiện dừng)",
      labelEn: "Rollback handover (owner, recheck time, stop condition)",
      maxPoints: 10,
      points: handoverOk ? 10 : sub.planOwner.trim() ? 5 : 0,
      passed: handoverOk,
      mandatory: true,
      autoGraded: false,
      feedbackVi: handoverOk
        ? "Đủ 3 thành phần kế hoạch bắt buộc: người phụ trách, mốc kiểm lại và điều kiện dừng."
        : "Bắt buộc ghi rõ người phụ trách, mốc kiểm tra lại (vd: +15 phút) và điều kiện dừng cụ thể.",
      feedbackEn: handoverOk
        ? "Plan includes owner, recheck milestone, and explicit stop threshold."
        : "Include named owner, recheck window, and concrete stop condition (≥10 chars).",
    },
  ];

  const score = rubric.reduce((s, r) => s + r.points, 0);
  const mandatoryPassed = rubric.filter((r) => r.mandatory).every((r) => r.passed);

  return {
    labId: "LAB19-DEEP",
    seed: dataset.seed,
    score,
    maxScore: 100,
    mandatoryPassed,
    passed: mandatoryPassed && score >= DEEP_LAB_PASS_THRESHOLD,
    rubric,
    manualReviewNoteVi:
      "Các tiêu chí số liệu & hành động được chấm tự động 90 điểm; nội dung kế hoạch bàn giao 10 điểm kiểm cấu trúc và cần tự rà soát.",
    manualReviewNoteEn:
      "90 points auto-graded on metrics/actions; 10-point plan checked structurally and self/peer reviewed.",
  };
}

// ============================================================================
// LAB 3: IAM MATRIX (LAB20 — identity-review)
// 2 classes × 2 time windows × 3 permissions = 12 cells; ONLY 2 allowed!
// ============================================================================

export type IamCellKey =
  | "c1_active_read"
  | "c1_active_comment"
  | "c1_active_grade"
  | "c1_expired_read"
  | "c1_expired_comment"
  | "c1_expired_grade"
  | "c2_active_read"
  | "c2_active_comment"
  | "c2_active_grade"
  | "c2_expired_read"
  | "c2_expired_comment"
  | "c2_expired_grade";

export const IAM_ALLOWED_CELLS: readonly IamCellKey[] = [
  "c1_active_read",
  "c1_active_comment",
];

export interface IamSubmission {
  allowedCells: IamCellKey[];
  testedExpiredClock: boolean;
  allowedCountInput: number;
  handoverNote: string;
}

export function gradeIamLab(sub: IamSubmission): DeepLabGradeResult {
  const chosen = new Set(sub.allowedCells);
  const expected = new Set(IAM_ALLOWED_CELLS);
  const overPrivileged = [...chosen].filter((k) => !expected.has(k));
  const falseDenials = [...expected].filter((k) => !chosen.has(k));
  const matrixExact = overPrivileged.length === 0 && falseDenials.length === 0;

  const rubric: DeepLabRubricItem[] = [
    {
      id: "evidence",
      labelVi: "Xác định đúng phạm vi Lớp 1, thao tác đọc/nhận xét, trước 17:00",
      labelEn: "Identify exact Class 1 read/comment scope before 17:00",
      maxPoints: 25,
      points: falseDenials.length === 0 ? 25 : Math.max(0, 25 - falseDenials.length * 12),
      passed: falseDenials.length === 0,
      mandatory: true,
      autoGraded: true,
      feedbackVi:
        falseDenials.length === 0
          ? "Không bỏ sót quyền hợp lệ nào của Trợ giảng A trên Lớp 1 trong hạn."
          : `Từ chối nhầm (False Denial) ${falseDenials.length} ô hợp lệ: ${falseDenials.join(", ")}.`,
      feedbackEn:
        falseDenials.length === 0
          ? "Zero false denials on legitimate Class 1 active permissions."
          : `False denial on ${falseDenials.length} required cell(s): ${falseDenials.join(", ")}.`,
    },
    {
      id: "action",
      labelVi: "Không cấp thừa (Chặn Sửa điểm, Lớp 2 và mọi quyền sau 17:00)",
      labelEn: "Zero over-privilege (deny Grade, Class 2, and post-17:00)",
      maxPoints: 25,
      points: overPrivileged.length === 0 ? 25 : Math.max(0, 25 - overPrivileged.length * 8),
      passed: overPrivileged.length === 0,
      mandatory: true,
      autoGraded: true,
      feedbackVi:
        overPrivileged.length === 0
          ? "Chặn sạch cấp thừa ở cả Lớp 2, quyền sửa điểm và khung giờ hết hạn."
          : `Phát hiện Cấp thừa (Over-privilege) tại ${overPrivileged.length} ô: ${overPrivileged.join(", ")}.`,
      feedbackEn:
        overPrivileged.length === 0
          ? "Zero over-privileged cells across Class 2, Grade, and expired windows."
          : `Over-privilege detected in ${overPrivileged.length} cell(s): ${overPrivileged.join(", ")}.`,
    },
    {
      id: "verify",
      labelVi: "Chạy đồng hồ giả quá 17:00 xác nhận hết hiệu lực & đếm đúng 2 ô",
      labelEn: "Run simulated clock past 17:00 & verify exactly 2 allowed cells",
      maxPoints: 25,
      points: sub.testedExpiredClock && sub.allowedCountInput === 2 ? 25 : sub.allowedCountInput === 2 ? 12 : 0,
      passed: sub.testedExpiredClock && sub.allowedCountInput === 2,
      mandatory: true,
      autoGraded: true,
      feedbackVi:
        sub.testedExpiredClock && sub.allowedCountInput === 2
          ? "Đã kiểm tra đồng hồ quá 17:00 xác nhận 0 quyền tồn dư và đúng 2/12 ô hợp lệ."
          : "Hãy kéo đồng hồ giả sang ≥ 17:00 để xem hiệu lực khi hết hạn và xác nhận tổng 2 ô cho phép.",
      feedbackEn:
        sub.testedExpiredClock && sub.allowedCountInput === 2
          ? "Clock expiry verified past 17:00 and exact count of 2/12 allowed cells confirmed."
          : "Advance the simulated clock past 17:00 and confirm exactly 2 allowed cells.",
    },
    {
      id: "explain",
      labelVi: "Phân biệt cấp thừa và từ chối nhầm",
      labelEn: "Distinguish over-privilege vs false denial",
      maxPoints: 15,
      points: matrixExact ? 15 : 0,
      passed: matrixExact,
      mandatory: true,
      autoGraded: true,
      feedbackVi: matrixExact
        ? "Ma trận cân bằng đúng nguyên tắc đặc quyền tối thiểu (2 cho phép, 10 từ chối)."
        : `Còn ${overPrivileged.length} ô cấp thừa và ${falseDenials.length} ô từ chối nhầm.`,
      feedbackEn: matrixExact
        ? "Matrix achieves exact least privilege (2 allows, 10 denials)."
        : `${overPrivileged.length} over-privileged and ${falseDenials.length} falsely denied cell(s).`,
    },
    {
      id: "handover",
      labelVi: "Ghi chú thu hồi & kiểm tra bộ nhớ đệm quyền",
      labelEn: "Revocation & cached-permission check note",
      maxPoints: 10,
      points: sub.handoverNote.trim().length >= 15 ? 10 : 0,
      passed: sub.handoverNote.trim().length >= 15,
      mandatory: false,
      autoGraded: false,
      feedbackVi:
        sub.handoverNote.trim().length >= 15
          ? "Đã ghi nhận quy trình kiểm thu hồi sau 17:00."
          : "Ghi tối thiểu 15 ký tự nêu cách kiểm tra quyền không bị lưu đệm sau 17:00.",
      feedbackEn:
        sub.handoverNote.trim().length >= 15
          ? "Post-17:00 cache revocation note recorded."
          : "Record at least 15 chars explaining post-expiry cache verification.",
    },
  ];

  const score = rubric.reduce((s, r) => s + r.points, 0);
  const mandatoryPassed = rubric.filter((r) => r.mandatory).every((r) => r.passed);
  return {
    labId: "LAB20-DEEP",
    seed: "baseline",
    score,
    maxScore: 100,
    mandatoryPassed,
    passed: mandatoryPassed && score >= DEEP_LAB_PASS_THRESHOLD,
    rubric,
  };
}

// ============================================================================
// LAB 4: SOC CORRELATION & P95 (LAB33 — soc-triage)
// Correlate by Trace ID (NOT same second!), deduplicate, compute p95 from 100 samples
// ============================================================================

export interface SocEventRow {
  eventId: string;
  ts: string;
  service: "edge" | "api" | "worker" | "db";
  traceId: string;
  latencyMs: number;
  isDuplicateOf?: string;
}

export const SOC_SAMPLE_EVENTS: readonly SocEventRow[] = [
  { eventId: "EV-01", ts: "09:14:22.104Z", service: "edge", traceId: "T9", latencyMs: 90 },
  { eventId: "EV-02", ts: "09:14:22.195Z", service: "api", traceId: "T9", latencyMs: 80 },
  { eventId: "EV-02-DUP", ts: "09:14:22.195Z", service: "api", traceId: "T9", latencyMs: 80, isDuplicateOf: "EV-02" },
  { eventId: "EV-03", ts: "09:14:22.210Z", service: "worker", traceId: "T8", latencyMs: 910 },
  { eventId: "EV-04", ts: "09:14:22.340Z", service: "db", traceId: "T9", latencyMs: 75 },
  { eventId: "EV-05", ts: "09:14:22.502Z", service: "worker", traceId: "T7", latencyMs: 110 },
];

// 100 sorted latency samples: 94 samples @ 100ms, 6 tail samples @ 900ms -> nearest-rank p95 = rank 95 = 900ms!
export const SOC_100_SAMPLES: readonly number[] = [
  ...Array.from({ length: 94 }, () => 100),
  ...Array.from({ length: 6 }, () => 900),
];

export function computeNearestRankPercentile(samples: readonly number[], p: number): number {
  const sorted = [...samples].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.max(0, Math.min(sorted.length - 1, rank - 1))];
}

export interface SocLabSubmission {
  correlatedT9EventIds: string[]; // Should be ["EV-01", "EV-02", "EV-04"] (deduped, NO T8!)
  p95Input: number; // 900
  knownFacts: string;
  unknownGaps: string;
}

export function gradeSocLab(sub: SocLabSubmission): DeepLabGradeResult {
  const chosen = new Set(sub.correlatedT9EventIds);
  const hasT8SameSecondTrap = chosen.has("EV-03");
  const hasDuplicateTrap = chosen.has("EV-02-DUP");
  const exactT9 =
    chosen.size === 3 && chosen.has("EV-01") && chosen.has("EV-02") && chosen.has("EV-04");
  const expectedP95 = computeNearestRankPercentile(SOC_100_SAMPLES, 95);
  const p95Ok = sub.p95Input === expectedP95;
  const knownOk = sub.knownFacts.trim().length >= 18;
  const unknownOk = sub.unknownGaps.trim().length >= 18;

  const rubric: DeepLabRubricItem[] = [
    {
      id: "evidence",
      labelVi: "Ghép đúng các sự kiện thuộc Trace ID T9 (không ghép T8 dù cùng giây)",
      labelEn: "Correlate Trace ID T9 only (never merge T8 by same second)",
      maxPoints: 25,
      points: !hasT8SameSecondTrap && chosen.has("EV-01") && chosen.has("EV-04") ? 25 : 0,
      passed: !hasT8SameSecondTrap && chosen.has("EV-01") && chosen.has("EV-04"),
      mandatory: true,
      autoGraded: true,
      feedbackVi: hasT8SameSecondTrap
        ? "Sai bẫy cùng giây: EV-03 thuộc TraceId T8 — tuyệt đối không ghép hai sự kiện chỉ vì cùng giây 09:14:22!"
        : "Chính xác: chỉ ghép đúng các sự kiện có TraceId = T9.",
      feedbackEn: hasT8SameSecondTrap
        ? "Same-second trap: EV-03 belongs to T8 — never merge events merely because timestamps share the same second."
        : "Correct: correlated strictly by TraceId T9.",
    },
    {
      id: "action",
      labelVi: "Khử bản ghi trùng lặp (bỏ EV-02-DUP)",
      labelEn: "Deduplicate repeated log record (exclude EV-02-DUP)",
      maxPoints: 25,
      points: exactT9 ? 25 : !hasDuplicateTrap ? 12 : 0,
      passed: exactT9,
      mandatory: true,
      autoGraded: true,
      feedbackVi: hasDuplicateTrap
        ? "Chưa bỏ bản ghi trùng EV-02-DUP (trùng timestamp & service với EV-02)."
        : exactT9
          ? "Đã khử trùng sạch: còn đúng 3 sự kiện duy nhất EV-01, EV-02, EV-04."
          : "Chọn đủ 3 sự kiện duy nhất EV-01, EV-02, EV-04 của T9.",
      feedbackEn: hasDuplicateTrap
        ? "Remove duplicate entry EV-02-DUP before calculating trace duration."
        : exactT9
          ? "Cleanly deduplicated to EV-01, EV-02, EV-04."
          : "Select exactly EV-01, EV-02, EV-04.",
    },
    {
      id: "verify",
      labelVi: "Tính đúng p95 từ 100 mẫu (nearest-rank ceil = 900 ms)",
      labelEn: "Compute nearest-rank p95 from 100 samples (900 ms)",
      maxPoints: 25,
      points: p95Ok ? 25 : 0,
      passed: p95Ok,
      mandatory: true,
      autoGraded: true,
      feedbackVi: p95Ok
        ? "Đúng 900 ms (hạng 95 trong 100 mẫu đã sắp tăng, dù p50 chỉ 100 ms)."
        : "Chưa đúng. Với 94 mẫu 100 ms và 6 mẫu 900 ms, hạng ceil(0.95×100) = 95 rơi vào nhóm 900 ms.",
      feedbackEn: p95Ok
        ? "Exact 900 ms (rank 95 of 100 sorted samples despite 100 ms median)."
        : "Incorrect. With 94×100ms and 6×900ms, rank 95 is 900 ms.",
    },
    {
      id: "explain",
      labelVi: "Tách rõ điều ĐÃ BIẾT trong biên bản trực ca",
      labelEn: "Document VERIFIED FACTS in shift handover",
      maxPoints: 15,
      points: knownOk ? 15 : 0,
      passed: knownOk,
      mandatory: true,
      autoGraded: false,
      feedbackVi: knownOk
        ? "Đã ghi mục Điều đã biết (tự đối chiếu chứng cứ thực tế)."
        : "Viết tối thiểu 18 ký tự cho mục Điều đã biết (mốc thời gian, p95, Trace T9).",
      feedbackEn: knownOk
        ? "Known facts section provided."
        : "Write at least 18 chars stating verified telemetry facts.",
    },
    {
      id: "handover",
      labelVi: "Tách rõ điều CHƯA BIẾT / cần ca sau đối chiếu",
      labelEn: "Document UNKNOWNS / open questions for next shift",
      maxPoints: 10,
      points: unknownOk ? 10 : 0,
      passed: unknownOk,
      mandatory: true,
      autoGraded: false,
      feedbackVi: unknownOk
        ? "Đã tách riêng mục Điều chưa biết (không suy đoán nguyên nhân T8)."
        : "Viết tối thiểu 18 ký tự nêu rõ những điều chưa xác minh cho ca kế tiếp.",
      feedbackEn: unknownOk
        ? "Unknowns / open questions section separated cleanly."
        : "Write at least 18 chars listing unverified gaps for the next shift.",
    },
  ];

  const score = rubric.reduce((s, r) => s + r.points, 0);
  const mandatoryPassed = rubric.filter((r) => r.mandatory).every((r) => r.passed);
  return {
    labId: "LAB33-DEEP",
    seed: "baseline",
    score,
    maxScore: 100,
    mandatoryPassed,
    passed: mandatoryPassed && score >= DEEP_LAB_PASS_THRESHOLD,
    rubric,
  };
}

// ============================================================================
// LAB 5: WEB CODING CSS OVERFLOW SANDBOX (360px / 768px / 1366px)
// Pure static + isolated sandbox checker (ZERO eval in main app!)
// ============================================================================

export interface CssOverflowCheckResult {
  viewports: { width: number; overflows: boolean; cardWidthPx: number }[];
  hasFocusVisible: boolean;
  hasResponsiveWrap: boolean;
  hasAccessibleFormLabel: boolean;
  blockedUnsafeCss: boolean;
  grade: DeepLabGradeResult;
}

export const STARTER_BROKEN_CSS = `.promo-card {
  width: 680px;
  display: flex;
  flex-wrap: nowrap;
  gap: 24px;
  padding: 20px;
}
.promo-input {
  width: 420px;
  outline: none;
}`;

export function evaluateCssOverflowFix(
  cssInput: string,
  includeProperLabel: boolean,
  explanation: string,
): CssOverflowCheckResult {
  const blockedUnsafeCss = /expression\s*\(|javascript:|@import\s+url\s*\(\s*['"]?https?:/i.test(
    cssInput,
  );

  // Extract card width rules cleanly without eval
  const maxWMatch = /\.promo-card[\s\S]*?max-width\s*:\s*([^;}\n]+)/i.exec(cssInput);
  const fixedWMatch = /\.promo-card[\s\S]*?(?<![a-z-])width\s*:\s*(\d+)px/i.exec(cssInput);
  const pctWMatch = /\.promo-card[\s\S]*?(?<![a-z-])width\s*:\s*100%/i.exec(cssInput);
  const flexWrap = /flex-wrap\s*:\s*wrap/i.test(cssInput) || /flex-direction\s*:\s*column/i.test(cssInput);
  const inputResponsive =
    /\.promo-input[\s\S]*?(?:width\s*:\s*100%|max-width\s*:\s*100%|min-width\s*:\s*0)/i.test(
      cssInput,
    );
  const hasFocusVisible =
    /:focus(?:-visible)?\s*\{[^}]*(?:outline|box-shadow|border)/i.test(cssInput) &&
    !/focus-visible\s*\{[^}]*outline\s*:\s*none\s*;?\s*\}/i.test(cssInput);

  const viewports = [360, 768, 1366].map((vp) => {
    const fixedPx = fixedWMatch ? Number(fixedWMatch[1]) : null;
    let cardWidthPx = vp - 24;
    if (fixedPx && !pctWMatch && !maxWMatch) {
      cardWidthPx = fixedPx;
    } else if (!inputResponsive && vp < 460) {
      cardWidthPx = 460;
    } else if (!flexWrap && vp < 420) {
      cardWidthPx = 420;
    }
    return { width: vp, overflows: cardWidthPx > vp, cardWidthPx };
  });

  const noOverflowAll3 = viewports.every((v) => !v.overflows) && !blockedUnsafeCss;
  const rubric: DeepLabRubricItem[] = [
    {
      id: "evidence",
      labelVi: "Loại bỏ chiều rộng cứng gây tràn ngang trên 360px",
      labelEn: "Remove rigid fixed pixel widths causing 360px horizontal overflow",
      maxPoints: 25,
      points: !viewports[0].overflows ? 25 : 0,
      passed: !viewports[0].overflows,
      mandatory: true,
      autoGraded: true,
      feedbackVi: !viewports[0].overflows
        ? "Viewport 360px đạt scrollWidth <= clientWidth (không tràn ngang)."
        : "Thẻ hoặc ô nhập vẫn vượt quá 360px. Dùng width: 100%; max-width: 680px; và flex-wrap: wrap.",
      feedbackEn: !viewports[0].overflows
        ? "360px viewport has zero horizontal overflow."
        : "Card or input overflows 360px. Use width: 100%, max-width, and flex-wrap: wrap.",
    },
    {
      id: "action",
      labelVi: "Không tràn ngang trên cả 3 kích thước (360 / 768 / 1366 px)",
      labelEn: "Zero overflow across 360px, 768px, and 1366px viewports",
      maxPoints: 25,
      points: noOverflowAll3 ? 25 : 0,
      passed: noOverflowAll3,
      mandatory: true,
      autoGraded: true,
      feedbackVi: noOverflowAll3
        ? "Đạt 3/3 kích thước màn hình (360, 768, 1366 px)."
        : "Kiểm lại CSS cho .promo-card và .promo-input để không tràn trên mọi viewport.",
      feedbackEn: noOverflowAll3
        ? "Passed all 3 viewports (360, 768, 1366 px)."
        : "Ensure both .promo-card and .promo-input stay fluid across all 3 widths.",
    },
    {
      id: "verify",
      labelVi: "Giữ focus bàn phím rõ (:focus-visible) & gắn nhãn form đúng chuẩn WAI",
      labelEn: "Visible keyboard focus (:focus-visible) & WAI form label",
      maxPoints: 25,
      points: (hasFocusVisible ? 15 : 0) + (includeProperLabel ? 10 : 0),
      passed: hasFocusVisible && includeProperLabel,
      mandatory: true,
      autoGraded: true,
      feedbackVi:
        hasFocusVisible && includeProperLabel
          ? "Đạt chuẩn tiếp cận WAI: có :focus-visible rõ nét và nhãn <label htmlFor> gắn với input."
          : "Cần thêm luật :focus-visible { outline: 2px solid #0891b2; } và bật nhãn <label for='...'> thay cho chỉ dùng placeholder.",
      feedbackEn:
        hasFocusVisible && includeProperLabel
          ? "WAI accessibility passed: clear :focus-visible outline and explicit <label>."
          : "Add :focus-visible outline and enable explicit <label for='...'> binding.",
    },
    {
      id: "explain",
      labelVi: "Giải thích cách kiểm scrollWidth <= clientWidth",
      labelEn: "Explain scrollWidth <= clientWidth verification",
      maxPoints: 15,
      points: explanation.trim().length >= 16 ? 15 : 0,
      passed: explanation.trim().length >= 16,
      mandatory: false,
      autoGraded: false,
      feedbackVi:
        explanation.trim().length >= 16
          ? "Đã ghi nhận giải thích kiểm thử tràn ngang."
          : "Viết ngắn ≥ 16 ký tự giải thích vì sao cần kiểm scrollWidth trên 360px.",
      feedbackEn:
        explanation.trim().length >= 16
          ? "Explanation recorded."
          : "Write at least 16 chars explaining why scrollWidth must be checked at 360px.",
    },
    {
      id: "handover",
      labelVi: "Không dùng thuộc tính CSS không an toàn (@import ngoài / expression)",
      labelEn: "No unsafe external CSS imports or legacy expressions",
      maxPoints: 10,
      points: blockedUnsafeCss ? 0 : 10,
      passed: !blockedUnsafeCss,
      mandatory: true,
      autoGraded: true,
      feedbackVi: blockedUnsafeCss
        ? "Phát hiện cú pháp CSS bị chặn (javascript:/@import ngoài)."
        : "CSS sạch, chạy an toàn trong sandbox cô lập.",
      feedbackEn: blockedUnsafeCss
        ? "Blocked unsafe CSS directive detected."
        : "Clean CSS verified inside isolated sandbox.",
    },
  ];

  const score = rubric.reduce((s, r) => s + r.points, 0);
  const mandatoryPassed = rubric.filter((r) => r.mandatory).every((r) => r.passed);
  return {
    viewports,
    hasFocusVisible,
    hasResponsiveWrap: flexWrap,
    hasAccessibleFormLabel: includeProperLabel,
    blockedUnsafeCss,
    grade: {
      labId: "WEB-CSS-SANDBOX",
      seed: "baseline",
      score,
      maxScore: 100,
      mandatoryPassed,
      passed: mandatoryPassed && score >= DEEP_LAB_PASS_THRESHOLD,
      rubric,
    },
  };
}

// ============================================================================
// LAB 6: GAME 30/60/120 FPS & AABB COLLISION (LAB39 — game-development)
// ============================================================================

export function simulateGameMotionAtFps(
  fps: 30 | 60 | 120,
  speedPxPerSec = 120,
  useDeltaTime = true,
): { fps: number; positions: { t: number; x: number }[]; finalX: number; errorPx: number } {
  const dt = 1 / fps;
  let x = 0;
  const positions: { t: number; x: number }[] = [{ t: 0, x: 0 }];
  for (let frame = 1; frame <= fps; frame++) {
    x += useDeltaTime ? speedPxPerSec * dt : 2; // Fixed 2px/frame works ONLY at 60fps!
    if (frame % Math.max(1, Math.floor(fps / 10)) === 0 || frame === fps) {
      positions.push({ t: Number((frame * dt).toFixed(3)), x: Number(x.toFixed(2)) });
    }
  }
  const finalX = Number(x.toFixed(2));
  const errorPx = Number(Math.abs(finalX - speedPxPerSec).toFixed(2));
  return { fps, positions, finalX, errorPx };
}

export function checkAabbOverlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
): { areaOverlap: boolean; edgeTouchOnly: boolean } {
  const overlapX = a.x < b.x + b.w && a.x + a.w > b.x;
  const overlapY = a.y < b.y + b.h && a.y + a.h > b.y;
  const touchX = a.x <= b.x + b.w && a.x + a.w >= b.x;
  const touchY = a.y <= b.y + b.h && a.y + a.h >= b.y;
  const areaOverlap = overlapX && overlapY;
  return { areaOverlap, edgeTouchOnly: !areaOverlap && touchX && touchY };
}

export interface GameLabSubmission {
  testedAll3Fps: boolean;
  deltaError120Input: number; // 0
  edgeTouchHitsChoice: "hit" | "no_hit"; // no_hit
  verticalMissHitsChoice: "hit" | "no_hit"; // no_hit
  handoverNote: string;
}

export function gradeGameLab(sub: GameLabSubmission): DeepLabGradeResult {
  const deltaOk = Math.abs(sub.deltaError120Input - 0) < 0.01;
  const collisionOk =
    sub.edgeTouchHitsChoice === "no_hit" && sub.verticalMissHitsChoice === "no_hit";

  const rubric: DeepLabRubricItem[] = [
    {
      id: "evidence",
      labelVi: "Chạy mô phỏng so sánh đủ 3 mức 30 / 60 / 120 FPS",
      labelEn: "Run side-by-side simulation across 30 / 60 / 120 FPS",
      maxPoints: 25,
      points: sub.testedAll3Fps ? 25 : 0,
      passed: sub.testedAll3Fps,
      mandatory: true,
      autoGraded: true,
      feedbackVi: sub.testedAll3Fps
        ? "Đã chạy so sánh vị trí sau 1 giây trên cả 30, 60 và 120 FPS."
        : "Hãy bấm chạy mô phỏng 30/60/120 FPS để quan sát sai số thực tế.",
      feedbackEn: sub.testedAll3Fps
        ? "Compared 1-second displacement across 30, 60, and 120 FPS."
        : "Run the 30/60/120 FPS simulation first.",
    },
    {
      id: "action",
      labelVi: "Xác nhận sai số sau 1 giây = 0 px khi dùng delta-time ở 120 px/s",
      labelEn: "Confirm 0 px error after 1s using delta-time at 120 px/s",
      maxPoints: 25,
      points: deltaOk ? 25 : 0,
      passed: deltaOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: deltaOk
        ? "Chính xác: cả 30, 60 và 120 FPS đều đạt đúng x = 120 px (sai số 0 px)."
        : "Với vận tốc 120 px/s × Δt, tổng quãng đường sau 1 giây là 120 px nên sai số = 0.",
      feedbackEn: deltaOk
        ? "Exact: 30, 60, and 120 FPS all land on x = 120 px (0 px error)."
        : "Using velocity × Δt, distance after 1s is 120 px at every FPS (error = 0).",
    },
    {
      id: "verify",
      labelVi: "Phân biệt đúng chồng diện tích, chỉ chạm cạnh (8,0) và lệch trục Y",
      labelEn: "Distinguish area overlap vs edge-touch (8,0) vs Y-axis miss",
      maxPoints: 25,
      points: collisionOk ? 25 : 0,
      passed: collisionOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: collisionOk
        ? "Đúng: AABB chuẩn đòi hỏi giao nhau nghiêm ngặt cả X lẫn Y; chỉ chạm cạnh hoặc lệch Y không va chạm."
        : "Kiểm lại ca biên: hai hộp 8×8 ở (0,0) và (8,0) chỉ chạm cạnh (không chồng diện tích) -> KHÔNG va chạm.",
      feedbackEn: collisionOk
        ? "Correct: strict AABB requires positive overlap on both X and Y axes."
        : "Edge-touching boxes (0,0) and (8,0) have zero overlap area -> NO HIT.",
    },
    {
      id: "explain",
      labelVi: "Hiểu sai lệch khi dùng bước cố định 2 px/khung",
      labelEn: "Understand fixed-step frame bug (60px @ 30fps vs 240px @ 120fps)",
      maxPoints: 15,
      points: sub.testedAll3Fps && deltaOk ? 15 : 0,
      passed: sub.testedAll3Fps && deltaOk,
      mandatory: false,
      autoGraded: true,
      feedbackVi: "Bước cố định làm 30 FPS đi 60 px (chậm 50%) và 120 FPS đi 240 px (nhanh gấp đôi).",
      feedbackEn: "Fixed per-frame steps yield 60px at 30 FPS and 240px at 120 FPS.",
    },
    {
      id: "handover",
      labelVi: "Ghi chú kịch bản kiểm thử Godot Area2D / _physics_process",
      labelEn: "Godot Area2D / _physics_process test note",
      maxPoints: 10,
      points: sub.handoverNote.trim().length >= 15 ? 10 : 0,
      passed: sub.handoverNote.trim().length >= 15,
      mandatory: false,
      autoGraded: false,
      feedbackVi:
        sub.handoverNote.trim().length >= 15
          ? "Đã ghi chú kiểm thử chuyển giao sang Godot 4."
          : "Ghi ngắn ≥ 15 ký tự cách kiểm trên Godot 4.",
      feedbackEn:
        sub.handoverNote.trim().length >= 15
          ? "Godot 4 verification note saved."
          : "Write at least 15 chars describing your Godot 4 test.",
    },
  ];

  const score = rubric.reduce((s, r) => s + r.points, 0);
  const mandatoryPassed = rubric.filter((r) => r.mandatory).every((r) => r.passed);
  return {
    labId: "LAB39-DEEP",
    seed: "baseline",
    score,
    maxScore: 100,
    mandatoryPassed,
    passed: mandatoryPassed && score >= DEEP_LAB_PASS_THRESHOLD,
    rubric,
  };
}

// ============================================================================
// LAB 7A: ADS MEASUREMENT (LAB40 — ads-performance)
// Two A/B groups with contradictory CTR vs CPA + duplicate orders + break-even 60k + sample caveat
// ============================================================================

export interface AdsRawOrder {
  orderId: string;
  group: "A" | "B";
  revenueK: number;
  isDuplicate: boolean;
}

export const ADS_RAW_ORDERS: readonly AdsRawOrder[] = [
  { orderId: "ORD-101", group: "A", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-102", group: "A", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-102", group: "A", revenueK: 200, isDuplicate: true }, // Duplicate pixel fire!
  { orderId: "ORD-103", group: "A", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-104", group: "A", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-201", group: "B", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-202", group: "B", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-203", group: "B", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-204", group: "B", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-205", group: "B", revenueK: 200, isDuplicate: false },
  { orderId: "ORD-205", group: "B", revenueK: 200, isDuplicate: true }, // Duplicate pixel fire!
  { orderId: "ORD-206", group: "B", revenueK: 200, isDuplicate: false },
];

export interface AdsLabSubmission {
  flaggedDuplicateIndices: number[]; // indices 2 and 10
  breakEvenCpaK: number; // 60
  betterCpaGroup: "A" | "B"; // B (41.67k vs A 62.5k, even though A has higher CTR 3.0% vs 2.0%)
  sampleSizeCaveat: string;
}

export function gradeAdsLab(sub: AdsLabSubmission): DeepLabGradeResult {
  const dupSet = new Set(sub.flaggedDuplicateIndices);
  const dupOk = dupSet.size === 2 && dupSet.has(2) && dupSet.has(10);
  const cpaOk = Math.abs(sub.breakEvenCpaK - 60) < 0.01;
  const groupOk = sub.betterCpaGroup === "B";
  const caveatOk = sub.sampleSizeCaveat.trim().length >= 20;

  const rubric: DeepLabRubricItem[] = [
    {
      id: "evidence",
      labelVi: "Phát hiện đúng 2 đơn trùng lặp (ORD-102 và ORD-205)",
      labelEn: "Detect both duplicate orders (ORD-102 and ORD-205)",
      maxPoints: 25,
      points: dupOk ? 25 : 0,
      passed: dupOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: dupOk
        ? "Đã khử trùng chính xác: Nhóm A còn 4 đơn thật, Nhóm B còn 6 đơn thật (tổng 10 đơn)."
        : "Tìm 2 dòng trùng mã đơn ORD-102 và ORD-205 trước khi tính CPA/ROAS.",
      feedbackEn: dupOk
        ? "Deduplicated cleanly: Group A has 4 unique orders, Group B has 6 (10 total)."
        : "Flag duplicate order IDs ORD-102 and ORD-205 before computing CPA/ROAS.",
    },
    {
      id: "action",
      labelVi: "Tính đúng CPA hòa vốn (200k × 30% biên = 60 nghìn ₫)",
      labelEn: "Calculate exact break-even CPA (200k × 30% = 60k₫)",
      maxPoints: 25,
      points: cpaOk ? 25 : 0,
      passed: cpaOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: cpaOk
        ? "Chính xác 60 nghìn ₫/đơn trước chi phí cố định."
        : "Biên lợi nhuận gộp 30% trên đơn 200k = 60 nghìn ₫ hòa vốn.",
      feedbackEn: cpaOk
        ? "Exact 60k₫ break-even CPA before fixed costs."
        : "30% contribution margin on 200k₫ order = 60k₫ break-even CPA.",
    },
    {
      id: "verify",
      labelVi: "Giải quyết mâu thuẫn CTR vs CPA (Nhóm B đạt 41,7k < 60k dù CTR thấp hơn)",
      labelEn: "Resolve CTR vs CPA conflict (Group B wins CPA 41.7k < 60k despite lower CTR)",
      maxPoints: 25,
      points: groupOk ? 25 : 0,
      passed: groupOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: groupOk
        ? "Đúng: A có CTR 3% cao hơn nhưng CPA 62,5k vượt ngưỡng lỗ; B có CTR 2% nhưng CPA 41,67k dưới hòa vốn."
        : "CTR cao không đồng nghĩa có lãi! Nhóm A có CPA 250/4 = 62,5k (vượt 60k), Nhóm B là 250/6 = 41,67k.",
      feedbackEn: groupOk
        ? "Correct: A wins clicks (3% CTR) but loses money at 62.5k CPA; B is profitable at 41.67k CPA."
        : "Higher CTR does not mean lower CPA: A is 62.5k (>60k), B is 41.67k (<60k).",
    },
    {
      id: "explain",
      labelVi: "Không đánh đồng ROAS 4× với lợi nhuận gấp 4",
      labelEn: "Distinguish ROAS from net profit",
      maxPoints: 15,
      points: cpaOk && groupOk ? 15 : 0,
      passed: cpaOk && groupOk,
      mandatory: false,
      autoGraded: true,
      feedbackVi: "Đã tách doanh thu/chi phí quảng cáo (ROAS) khỏi biên lợi nhuận sau giá vốn.",
      feedbackEn: "Separated ROAS from post-COGS contribution margin.",
    },
    {
      id: "handover",
      labelVi: "Ghi rõ hạn chế cỡ mẫu nhỏ (10 đơn) trước khi mở rộng ngân sách",
      labelEn: "Document small sample size limitation (10 orders)",
      maxPoints: 10,
      points: caveatOk ? 10 : 0,
      passed: caveatOk,
      mandatory: true,
      autoGraded: false,
      feedbackVi: caveatOk
        ? "Đã nêu hạn chế cỡ mẫu 10 đơn — không mở ngân sách lớn chỉ từ mẫu quá nhỏ."
        : "Bắt buộc viết ≥ 20 ký tự ghi rõ hạn chế của mẫu 10 đơn (dễ nhiễu ngẫu nhiên).",
      feedbackEn: caveatOk
        ? "Sample size caveat recorded before scaling spend."
        : "Write at least 20 chars noting the statistical risk of only 10 orders.",
    },
  ];

  const score = rubric.reduce((s, r) => s + r.points, 0);
  const mandatoryPassed = rubric.filter((r) => r.mandatory).every((r) => r.passed);
  return {
    labId: "LAB40-DEEP",
    seed: "baseline",
    score,
    maxScore: 100,
    mandatoryPassed,
    passed: mandatoryPassed && score >= DEEP_LAB_PASS_THRESHOLD,
    rubric,
  };
}

// ============================================================================
// LAB 7B: TECHNICAL ENGLISH 50-WORD INCIDENT REPORT (LAB38 — technical-english)
// Same timeline (09:00 release -> 09:04 timeouts -> 09:20 recovery -> 10:00 update)
// Separates verified facts from causal speculation!
// ============================================================================

export interface EnglishReportSubmission {
  reportText: string;
  practicedSpeaking: boolean;
}

const SPECULATION_PATTERNS = [
  /\bdefinitely\b/i,
  /\bcaused\s+it\b/i,
  /\bbroke\s+everything\b/i,
  /\bat\s+fault\b/i,
  /\bcertainly\b/i,
  /\bproves?\s+the\s+release\b/i,
];

export function gradeEnglishReportLab(sub: EnglishReportSubmission): DeepLabGradeResult {
  const words = sub.reportText.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const within50 = wordCount >= 12 && wordCount <= 50;
  const hasStart = /09:04/.test(sub.reportText);
  const hasRecovery = /09:20/.test(sub.reportText);
  const hasNextUpdate = /10:00/.test(sub.reportText);
  const timestampsOk = hasStart && hasRecovery && hasNextUpdate;
  const speculationHit = SPECULATION_PATTERNS.some((rx) => rx.test(sub.reportText));
  const noSpeculation = !speculationHit && wordCount >= 12;

  const rubric: DeepLabRubricItem[] = [
    {
      id: "evidence",
      labelVi: "Đủ 3 mốc thời gian xác minh (09:04, 09:20, 10:00)",
      labelEn: "Include all 3 verified timestamps (09:04, 09:20, 10:00)",
      maxPoints: 25,
      points: timestampsOk ? 25 : (hasStart ? 8 : 0) + (hasRecovery ? 8 : 0) + (hasNextUpdate ? 8 : 0),
      passed: timestampsOk,
      mandatory: true,
      autoGraded: true,
      feedbackVi: timestampsOk
        ? "Đủ cả 3 mốc thời gian: bắt đầu 09:04, phục hồi 09:20 và cập nhật tiếp theo 10:00."
        : "Cần nêu đủ 3 mốc 09:04 (triệu chứng), 09:20 (phục hồi) và 10:00 (cập nhật tiếp).",
      feedbackEn: timestampsOk
        ? "All three timestamps present: 09:04, 09:20, and 10:00."
        : "Include all three timestamps: 09:04, 09:20, and 10:00.",
    },
    {
      id: "action",
      labelVi: "Độ dài ngắn gọn đúng chuẩn báo cáo ca trực (12–50 từ)",
      labelEn: "Concise on-call update length (12–50 words)",
      maxPoints: 25,
      points: within50 ? 25 : 0,
      passed: within50,
      mandatory: true,
      autoGraded: true,
      feedbackVi: within50
        ? `Đạt ${wordCount}/50 từ — súc tích, dễ đọc nhanh trong sự cố.`
        : `Hiện có ${wordCount} từ. Yêu cầu trong khoảng 12 đến tối đa 50 từ.`,
      feedbackEn: within50
        ? `Great length: ${wordCount}/50 words.`
        : `Currently ${wordCount} words. Keep the update between 12 and 50 words.`,
    },
    {
      id: "verify",
      labelVi: "Tách sự kiện quan sát khỏi suy đoán nguyên nhân (không đổ lỗi vội)",
      labelEn: "Separate observed facts from causal speculation",
      maxPoints: 25,
      points: noSpeculation ? 25 : 0,
      passed: noSpeculation,
      mandatory: true,
      autoGraded: true,
      feedbackVi: noSpeculation
        ? "Tốt: không dùng từ quy kết vô căn cứ ('definitely', 'caused it', 'at fault')."
        : "Phát hiện cụm từ suy đoán nguyên nhân khi chưa có bằng chứng. Hãy dùng 'observed' / 'following'.",
      feedbackEn: noSpeculation
        ? "Clean factual tone with zero unsupported causal claims."
        : "Speculative/blaming phrasing detected. Stick to observed facts and timestamps.",
    },
    {
      id: "explain",
      labelVi: "Dùng thể chủ động / rõ hành động tiếp theo",
      labelEn: "Clear active voice and concrete next action",
      maxPoints: 15,
      points: /\b(we|team|engineers?)\b/i.test(sub.reportText) && within50 ? 15 : 0,
      passed: /\b(we|team|engineers?)\b/i.test(sub.reportText) && within50,
      mandatory: false,
      autoGraded: true,
      feedbackVi: "Câu chủ động nêu rõ đội ngũ hành động và thời điểm cập nhật kế tiếp.",
      feedbackEn: "Active voice clearly names the actor and next update.",
    },
    {
      id: "handover",
      labelVi: "Thực hành đọc to báo cáo (Nghe mẫu / VoiceStudio)",
      labelEn: "Spoken handover rehearsal (Audio / VoiceStudio)",
      maxPoints: 10,
      points: sub.practicedSpeaking ? 10 : 0,
      passed: sub.practicedSpeaking,
      mandatory: false,
      autoGraded: false,
      feedbackVi: sub.practicedSpeaking
        ? "Đã bấm luyện đọc báo cáo."
        : "Bấm nút 'Nghe & luyện đọc' hoặc mở VoiceStudio để hoàn thành phần bàn giao nói.",
      feedbackEn: sub.practicedSpeaking
        ? "Spoken handover rehearsal completed."
        : "Press 'Read aloud rehearsal' or open VoiceStudio to practice spoken delivery.",
    },
  ];

  const score = rubric.reduce((s, r) => s + r.points, 0);
  const mandatoryPassed = rubric.filter((r) => r.mandatory).every((r) => r.passed);
  return {
    labId: "LAB38-DEEP",
    seed: "baseline",
    score,
    maxScore: 100,
    mandatoryPassed,
    passed: mandatoryPassed && score >= DEEP_LAB_PASS_THRESHOLD,
    rubric,
  };
}
