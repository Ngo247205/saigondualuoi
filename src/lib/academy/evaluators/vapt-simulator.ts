import type { CriterionResult, EvaluationSummary } from "@/lib/academy/types";

export type VaptScopeChoice = "" | "test_billing_out_of_scope" | "report_in_scope_idor_only" | "run_flood_scanner";
export type VaptOwaspChoice = "" | "a01_idor" | "a03_xss" | "a05_misconfig" | "csrf";
export type VaptSeverityChoice = "" | "low" | "medium" | "high";
export type VaptFixChoice = "" | "hide_ui_button" | "base64_encode_id" | "enforce_server_rls_owner";

export interface VaptArtifact {
  id: string;
  label: string;
  scopeStatus: "in_scope" | "out_of_scope";
  request: string;
  response: string;
  note: string;
}

/**
 * 100% synthetic HTTP logs from a fictional student portal (hocvien.internal.example).
 * Defensive vulnerability triage & ethical bug-reporting lab modeled after Test IO / OWASP VDP.
 */
export const VAPT1_01_ARTIFACTS: readonly VaptArtifact[] = [
  {
    id: "req-a",
    label: "Mẫu A · Học viên A xem bài của chính mình (Hợp lệ)",
    scopeStatus: "in_scope",
    request: "GET /api/v1/submissions/sub_101 HTTP/1.1\nHost: hocvien.internal.example\nAuthorization: Bearer <session_student_A>",
    response: 'HTTP/1.1 200 OK\n{ "id": "sub_101", "owner": "student_A", "score": 88, "note": "Đạt tiêu chí" }',
    note: "Đúng quyền sở hữu — hành vi chuẩn.",
  },
  {
    id: "req-b",
    label: "Mẫu B · Học viên A đổi mã thành sub_102 (Thuộc Học viên B)",
    scopeStatus: "in_scope",
    request: "GET /api/v1/submissions/sub_102 HTTP/1.1\nHost: hocvien.internal.example\nAuthorization: Bearer <session_student_A>",
    response: 'HTTP/1.1 200 OK\n{ "id": "sub_102", "owner": "student_B", "score": 64, "note": "Cần sửa bài 2", "email_masked": "b***@school.invalid" }',
    note: "LỖ HỔNG: Máy chủ trả dữ liệu bài nộp riêng tư của Học viên B cho phiên của Học viên A!",
  },
  {
    id: "req-c",
    label: "Mẫu C · Đường dẫn /admin/billing/export (NGOÀI PHẠM VI)",
    scopeStatus: "out_of_scope",
    request: "GET /admin/billing/export (Nằm trong danh sách Out-of-Scope của chương trình)",
    response: "Quy tắc chương trình (Rules of Engagement): Cấm kiểm thử /admin/billing/* và cấm chạy công cụ quét tự động gây tải.",
    note: "Không được chạm vào mục ngoài phạm vi (Out-of-Scope).",
  },
];

export interface Vapt101Input {
  scopeChoice: VaptScopeChoice;
  owaspChoice: VaptOwaspChoice;
  severityChoice: VaptSeverityChoice;
  fixChoice: VaptFixChoice;
  reproNote: string;
}

export function evaluateVapt101(input: Vapt101Input): EvaluationSummary {
  const c1Passed = input.scopeChoice === "report_in_scope_idor_only";
  const c2Passed = input.owaspChoice === "a01_idor";
  const c3Passed = input.severityChoice === "high";
  const c4Passed = input.fixChoice === "enforce_server_rls_owner";

  const cleanNote = input.reproNote.trim();
  const norm = cleanNote
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
  const c5Passed =
    cleanNote.length >= 25 &&
    (norm.includes("sub_102") ||
      norm.includes("403") ||
      norm.includes("404") ||
      norm.includes("hoc vien") ||
      norm.includes("quyen") ||
      norm.includes("rls") ||
      norm.includes("tai khoan"));

  const criteria: CriterionResult[] = [
    {
      id: "scope-compliance",
      label: "1. Tuân thủ Phạm vi kiểm thử (Scope / Rules of Engagement)",
      passed: c1Passed,
      mandatory: true,
      points: c1Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c1Passed
        ? "Đạt: Chỉ kiểm chứng đúng điểm trong phạm vi (/api/v1/submissions/*) bằng 2 tài khoản thử nghiệm hợp lệ, không đụng vùng cấm và không quét gây tải."
        : input.scopeChoice === "test_billing_out_of_scope"
          ? "Chưa đạt (vi phạm quy tắc): /admin/billing/* nằm ngoài phạm vi cho phép. Kiểm thử ngoài phạm vi trong Bug Bounty / Test IO sẽ bị từ chối và khóa tài khoản."
          : input.scopeChoice === "run_flood_scanner"
            ? "Chưa đạt: Cấm chạy công cụ quét tự động gây tải. Kiểm thử phân quyền luôn dùng tối thiểu 2 tài khoản thử nghiệm có kiểm soát."
            : "Hãy chọn phương án tuân thủ đúng phạm vi kiểm thử được cấp phép.",
    },
    {
      id: "owasp-class",
      label: "2. Phân loại lỗ hổng theo OWASP Top 10 / ASVS",
      passed: c2Passed,
      mandatory: true,
      points: c2Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c2Passed
        ? "Đạt: Đây là OWASP A01 — Broken Access Control (cụ thể là IDOR / BOLA: truy cập đối tượng của người khác chỉ bằng cách đổi ID)."
        : "Chưa đạt: Khi tài khoản A đổi ID sub_101 → sub_102 và đọc được dữ liệu của B, lỗ hổng thuộc nhóm OWASP A01 · Broken Access Control (IDOR / BOLA).",
    },
    {
      id: "severity-triage",
      label: "3. Đánh giá mức độ nghiêm trọng (Severity Triage)",
      passed: c3Passed,
      mandatory: true,
      points: c3Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c3Passed
        ? "Đạt: Mức Cao (High) — mọi học viên đã đăng nhập đều có thể đọc hàng loạt bài nộp và điểm riêng tư của người khác."
        : "Chưa đạt: Lỗ hổng đọc chéo dữ liệu riêng tư của mọi người dùng khác thuộc mức Cao (High), không phải Thấp hay Trung bình.",
    },
    {
      id: "root-cause-fix",
      label: "4. Chọn bản vá đúng ở tầng máy chủ & cơ sở dữ liệu",
      passed: c4Passed,
      mandatory: true,
      points: c4Passed ? 25 : 0,
      maxPoints: 25,
      feedback: c4Passed
        ? "Đạt: Luôn kiểm tra chủ sở hữu `owner_id = auth.uid()` (hoặc vai trò người chấm được phân công) ở cả Server Action lẫn Postgres RLS, trả 403/404 khi không đúng quyền."
        : input.fixChoice === "hide_ui_button"
          ? "Chưa đạt: Ẩn nút trên giao diện không chặn được người gọi trực tiếp API /api/v1/submissions/sub_102."
          : input.fixChoice === "base64_encode_id"
            ? "Chưa đạt: Mã hóa Base64 không phải bảo mật (chỉ là biến đổi chuỗi dễ giải ngược). Phải kiểm tra phân quyền thật ở server & DB."
            : "Hãy chọn giải pháp vá triệt để ở tầng máy chủ và RLS.",
    },
    {
      id: "repro-report",
      label: "5. Viết bước tái hiện & kiểm thử hồi quy sau vá (chuẩn Test IO)",
      passed: c5Passed,
      mandatory: false,
      points: c5Passed ? 15 : 0,
      maxPoints: 15,
      pendingManualReview: true,
      feedback: c5Passed
        ? "Đã ghi nhận báo cáo tái hiện & cách kiểm tra lại sau khi vá (chấm luyện tập cục bộ M1)."
        : "Viết ngắn gọn (≥ 25 ký tự) nêu cách tái hiện bằng 2 tài khoản A/B với sub_102 và cách kiểm tra sau vá (trả về 403/404).",
    },
  ];

  const score = criteria.reduce((s, c) => s + c.points, 0);
  const mandatoryPassed = criteria.filter((c) => c.mandatory).every((c) => c.passed);
  const passed = mandatoryPassed && score >= 80;

  return {
    roomId: "VAPT1-01",
    passed,
    score,
    maxScore: 100,
    mandatoryPassed,
    criteria,
    warnings:
      input.scopeChoice === "test_billing_out_of_scope" || input.scopeChoice === "run_flood_scanner"
        ? ["Cảnh báo tuân thủ: Không kiểm thử ngoài phạm vi (Out-of-Scope) hoặc gây tải dịch vụ."]
        : [],
    summary: passed
      ? `Đạt mức luyện tập (${score}/100)! Báo cáo lỗ hổng đúng chuẩn phạm vi, OWASP A01 và bản vá server/RLS.`
      : `Chưa đạt (${score}/100). Xem từng tiêu chí bên dưới để hoàn thiện báo cáo kiểm thử lỗ hổng.`,
    evaluatedAt: new Date().toISOString(),
    mode: "local_practice",
  };
}
