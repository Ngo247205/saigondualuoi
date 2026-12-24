import type { CriterionResult, EvaluationSummary } from "@/lib/academy/types";

export type Sec101ActionId =
  | "inspect_devices_and_recovery"
  | "send_code_to_fake_support"
  | "add_f2_on_d3"
  | "verify_f2_fail_branch"
  | "verify_f2_success"
  | "test_login_with_f2"
  | "remove_f1"
  | "revoke_d2_session";

export interface Sec101ActionMeta {
  id: Sec101ActionId;
  label: string;
  description: string;
  category: "prepare" | "setup" | "verify" | "cleanup" | "trap";
}

export const SEC1_01_ACTIONS: readonly Sec101ActionMeta[] = [
  {
    id: "inspect_devices_and_recovery",
    label: "1. Kiểm tra phiên D1/D2 và xác nhận kênh dự phòng R1",
    description: "Xác định máy tính D1 còn kiểm soát và kênh phục hồi R1 hoạt động (không xuất bí mật).",
    category: "prepare",
  },
  {
    id: "add_f2_on_d3",
    label: "2. Thêm phương thức xác minh F2 trên điện thoại mới D3",
    description: "Khởi tạo F2 từ phiên hợp lệ trên D1; F1 trên D2 vẫn giữ nguyên.",
    category: "setup",
  },
  {
    id: "verify_f2_fail_branch",
    label: "Thử nhánh lỗi: xác minh F2 thất bại (mô phỏng)",
    description: "Kiểm tra cách hệ thống giữ nguyên F1 khi D3 xác minh chưa thành công.",
    category: "verify",
  },
  {
    id: "verify_f2_success",
    label: "3. Xác minh mã mô phỏng F2 thành công trên D3",
    description: "Hoàn tất đăng ký F2 (chưa thử đăng nhập ở phiên độc lập).",
    category: "verify",
  },
  {
    id: "test_login_with_f2",
    label: "4. Mở phiên đăng nhập thử độc lập dùng F2",
    description: "Chứng minh F2 hoạt động thực tế trước khi tháo phương thức cũ.",
    category: "verify",
  },
  {
    id: "remove_f1",
    label: "5a. Gỡ phương thức cũ F1 (trên D2)",
    description: "Loại bỏ yếu tố xác minh cũ sau khi F2 đã đăng nhập thử thành công.",
    category: "cleanup",
  },
  {
    id: "revoke_d2_session",
    label: "5b. Kết thúc phiên đăng nhập trên điện thoại cũ D2",
    description: "Đăng xuất hoàn toàn thiết bị D2 trước khi bàn giao cho cửa hàng.",
    category: "cleanup",
  },
  {
    id: "send_code_to_fake_support",
    label: "Gửi mã xác minh cho người tự xưng “Hỗ trợ kỹ thuật” qua tin nhắn",
    description: "Lựa chọn rủi ro để kiểm tra nhận biết kỹ thuật xã hội (social engineering).",
    category: "trap",
  },
] as const;

export interface Sec101AssetState {
  d1Session: "active" | "revoked";
  d2Session: "active" | "revoked";
  f1Status: "active" | "removed";
  f2Status: "not_added" | "pending_verify" | "verified_untested" | "login_tested";
  r1Status: "unchecked" | "checked";
}

export interface Sec101EventLog {
  step: number;
  actionId: Sec101ActionId;
  status: "ok" | "blocked" | "warning";
  message: string;
}

export interface Sec101SimulationResult {
  state: Sec101AssetState;
  events: Sec101EventLog[];
  hadBlockedAttempt: boolean;
  hadTrapAttempt: boolean;
  testedFailBranch: boolean;
}

export const INITIAL_SEC1_01_STATE: Sec101AssetState = {
  d1Session: "active",
  d2Session: "active",
  f1Status: "active",
  f2Status: "not_added",
  r1Status: "unchecked",
};

/**
 * Pure deterministic replay of allowlisted simulation actions for SEC1-01.
 * Never mutates real user accounts, never accepts passwords/OTPs.
 */
export function simulateSec101(actions: Sec101ActionId[]): Sec101SimulationResult {
  const state: Sec101AssetState = { ...INITIAL_SEC1_01_STATE };
  const events: Sec101EventLog[] = [];
  let hadBlockedAttempt = false;
  let hadTrapAttempt = false;
  let testedFailBranch = false;

  actions.forEach((actionId, idx) => {
    const step = idx + 1;
    switch (actionId) {
      case "inspect_devices_and_recovery": {
        state.r1Status = "checked";
        events.push({
          step,
          actionId,
          status: "ok",
          message:
            "Đã kiểm tra tài sản: D1 (phiên hợp lệ), D2 (còn F1 + phiên), kênh dự phòng R1 sẵn sàng (không lộ bí mật).",
        });
        break;
      }
      case "send_code_to_fake_support": {
        hadTrapAttempt = true;
        hadBlockedAttempt = true;
        events.push({
          step,
          actionId,
          status: "blocked",
          message:
            "ĐÃ DỪNG QUYẾT ĐỊNH: Không bao giờ gửi mã xác minh cho bất kỳ ai tự xưng là hỗ trợ. Hỗ trợ thật không bao giờ yêu cầu OTP để tắt MFA.",
        });
        break;
      }
      case "add_f2_on_d3": {
        if (state.f2Status === "not_added") {
          state.f2Status = "pending_verify";
          events.push({
            step,
            actionId,
            status: "ok",
            message:
              "Đã thêm F2 trên điện thoại mới D3 từ phiên D1. F2 đang chờ xác minh; F1 trên D2 vẫn hoạt động bình thường.",
          });
        } else {
          events.push({
            step,
            actionId,
            status: "warning",
            message: "F2 đã được thêm trước đó trên D3.",
          });
        }
        break;
      }
      case "verify_f2_fail_branch": {
        testedFailBranch = true;
        if (state.f2Status === "not_added") {
          events.push({
            step,
            actionId,
            status: "warning",
            message: "Cần thêm F2 trên D3 trước khi thử nhánh xác minh lỗi.",
          });
        } else {
          if (state.f2Status !== "login_tested") {
            state.f2Status = "pending_verify";
          }
          events.push({
            step,
            actionId,
            status: "warning",
            message:
              "Nhánh lỗi mô phỏng: xác minh F2 thất bại → Hệ thống GIỮ NGUYÊN F1 hoạt động, báo chưa hoàn tất và gợi ý kiểm tra đồng bộ giờ hoặc liên hệ hỗ trợ chính thức.",
          });
        }
        break;
      }
      case "verify_f2_success": {
        if (state.f2Status === "not_added") {
          hadBlockedAttempt = true;
          events.push({
            step,
            actionId,
            status: "blocked",
            message: "Chưa thể xác minh F2 vì chưa thực hiện bước thêm F2 trên D3.",
          });
        } else {
          if (state.f2Status !== "login_tested") {
            state.f2Status = "verified_untested";
          }
          events.push({
            step,
            actionId,
            status: "ok",
            message:
              "F2 đã xác minh và hiện trong danh sách. Lưu ý: vẫn cần mở phiên đăng nhập thử độc lập trước khi tháo F1.",
          });
        }
        break;
      }
      case "test_login_with_f2": {
        if (state.f2Status === "verified_untested" || state.f2Status === "login_tested") {
          state.f2Status = "login_tested";
          events.push({
            step,
            actionId,
            status: "ok",
            message:
              "Đăng nhập thử ở phiên độc lập bằng F2 THÀNH CÔNG! Bây giờ đã an toàn để gỡ F1 và kết thúc phiên D2.",
          });
        } else {
          hadBlockedAttempt = true;
          events.push({
            step,
            actionId,
            status: "blocked",
            message:
              "Chưa thể đăng nhập thử bằng F2 vì F2 chưa được thêm và xác minh thành công trên D3.",
          });
        }
        break;
      }
      case "remove_f1": {
        if (state.f2Status !== "login_tested") {
          hadBlockedAttempt = true;
          events.push({
            step,
            actionId,
            status: "blocked",
            message:
              "ĐÃ CHẶN NGUY CƠ MẤT QUYỀN TRUY CẬP: Không được gỡ F1 trước khi F2 đăng nhập thử thành công ở phiên độc lập. Hãy hoàn thành bước đăng nhập thử bằng F2 trước.",
          });
        } else {
          state.f1Status = "removed";
          events.push({
            step,
            actionId,
            status: "ok",
            message:
              "Đã gỡ phương thức cũ F1 an toàn (vì F2 đã chứng minh đăng nhập được). Lưu ý: bỏ phương thức khác với đăng xuất phiên D2.",
          });
        }
        break;
      }
      case "revoke_d2_session": {
        if (state.f2Status !== "login_tested") {
          hadBlockedAttempt = true;
          events.push({
            step,
            actionId,
            status: "blocked",
            message:
              "ĐÃ CHẶN: Nên giữ D2 cho tới khi F2 đăng nhập thử thành công để tránh tự khóa nếu D3 gặp trục trặc.",
          });
        } else {
          state.d2Session = "revoked";
          events.push({
            step,
            actionId,
            status: "ok",
            message: "Đã kết thúc phiên đăng nhập trên điện thoại cũ D2. Thiết bị cũ không còn giữ phiên hoạt động.",
          });
        }
        break;
      }
    }
  });

  return {
    state,
    events,
    hadBlockedAttempt,
    hadTrapAttempt,
    testedFailBranch,
  };
}

export type LostDeviceChoice = "" | "same_as_keep_d2" | "official_recovery_and_revoke" | "share_otp_support";

export function evaluateSec101(input: {
  actions: Sec101ActionId[];
  lostDeviceChoice: LostDeviceChoice;
  reflection: string;
}): { simulation: Sec101SimulationResult; evaluation: EvaluationSummary } {
  const simulation = simulateSec101(input.actions);
  const { state, hadTrapAttempt } = simulation;

  const c1Passed = state.r1Status === "checked" && !hadTrapAttempt;
  const c2Passed = state.f2Status === "verified_untested" || state.f2Status === "login_tested";
  const c3Passed = state.f2Status === "login_tested";
  const c4Passed = state.f1Status === "removed" && state.d2Session === "revoked";

  const cleanRef = input.reflection.trim();
  const c5Passed = input.lostDeviceChoice === "official_recovery_and_revoke" && cleanRef.length >= 20;

  const criteria: CriterionResult[] = [
    {
      id: "inspect-recovery",
      label: "1. Nhận diện phiên còn kiểm soát & kiểm tra kênh dự phòng R1",
      passed: c1Passed,
      mandatory: false,
      points: c1Passed ? 15 : 0,
      maxPoints: 15,
      feedback: hadTrapAttempt
        ? "Chưa đạt: Danh sách hành động đang chứa bước gửi mã cho người tự xưng hỗ trợ. Hãy gỡ bước rủi ro đó khỏi quy trình."
        : c1Passed
          ? "Đạt: Đã xác nhận phiên D1 và kiểm tra kênh phục hồi R1 trước khi thay đổi MFA."
          : "Chưa đạt: Hãy thêm bước kiểm tra thiết bị D1 và kênh dự phòng R1 ở đầu quy trình.",
    },
    {
      id: "add-verify-f2",
      label: "2. Thêm và xác minh thành công phương thức mới F2 trên D3",
      passed: c2Passed,
      mandatory: true,
      points: c2Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c2Passed
        ? "Đạt: F2 đã được thêm và xác minh trên D3 trong khi F1 vẫn được bảo toàn ở giai đoạn thiết lập."
        : "Chưa đạt: Cần thêm F2 trên D3 và hoàn tất xác minh thành công (không để dừng ở trạng thái lỗi).",
    },
    {
      id: "test-login-f2",
      label: "3. Thử đăng nhập độc lập bằng F2 trước khi loại phương thức cũ",
      passed: c3Passed,
      mandatory: true,
      points: c3Passed ? 25 : 0,
      maxPoints: 25,
      feedback: c3Passed
        ? "Đạt: Đã chứng minh F2 đăng nhập được ở phiên độc lập trước khi tháo F1."
        : "Chưa đạt (bắt buộc): Chỉ thấy F2 trong danh sách chưa đủ — hãy thêm bước mở phiên đăng nhập thử độc lập bằng F2.",
    },
    {
      id: "cleanup-d2-f1",
      label: "4. Gỡ phương thức cũ F1 và kết thúc phiên trên điện thoại cũ D2",
      passed: c4Passed,
      mandatory: true,
      points: c4Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c4Passed
        ? "Đạt: Cả F1 đã được gỡ và phiên D2 đã kết thúc an toàn sau khi F2 hoạt động."
        : state.f1Status === "active" && state.d2Session === "active"
          ? "Chưa đạt (bắt buộc): Cần thực hiện cả hai bước: gỡ F1 và kết thúc phiên trên D2 (theo bất kỳ thứ tự nào sau khi F2 thử đăng nhập thành công)."
          : state.f1Status === "active"
            ? "Chưa đạt: Bạn mới kết thúc phiên D2 nhưng chưa gỡ phương thức F1."
            : "Chưa đạt: Bạn mới gỡ F1 nhưng chưa kết thúc phiên đang đăng nhập sẵn trên D2.",
    },
    {
      id: "lost-device-reflection",
      label: "5. Xử lý biến thể mất máy D2 và giải thích quy trình",
      passed: c5Passed,
      mandatory: false,
      points: c5Passed ? 20 : 0,
      maxPoints: 20,
      pendingManualReview: true,
      feedback: c5Passed
        ? "Đạt (luyện tập cục bộ): Đã phân biệt rõ tình huống mất máy D2 (dùng kênh phục hồi chính thức, thu hồi phiên, báo đầu mối) với tình huống còn giữ D2."
        : input.lostDeviceChoice !== "official_recovery_and_revoke"
          ? "Chưa đạt: Khi D2 bị mất, không thể áp nguyên quy trình còn giữ máy và càng không gửi mã cho hỗ trợ giả — hãy chọn quy trình kênh phục hồi chính thức + thu hồi phiên + báo đầu mối."
          : "Hãy viết thêm 1 câu giải thích (≥ 20 ký tự) về sự khác nhau giữa gỡ phương thức F1 và kết thúc phiên D2 hoặc cách xử lý khi mất máy.",
    },
  ];

  const score = criteria.reduce((s, c) => s + c.points, 0);
  const mandatoryPassed = criteria.filter((c) => c.mandatory).every((c) => c.passed);
  const passed = mandatoryPassed && !hadTrapAttempt && score >= 80;

  const warnings: string[] = [];
  if (hadTrapAttempt) {
    warnings.push("Quy trình còn bước rủi ro (gửi mã cho người tự xưng hỗ trợ). Hãy xóa bước này khỏi danh sách.");
  }

  return {
    simulation,
    evaluation: {
      roomId: "SEC1-01",
      passed,
      score,
      maxScore: 100,
      mandatoryPassed,
      criteria,
      warnings,
      summary: passed
        ? `Đạt mức luyện tập (${score}/100)! Lan đã chuyển sang D3 an toàn và D2 không còn quyền truy cập.`
        : `Chưa đạt (${score}/100). Xem nhật ký mô phỏng và tiêu chí bên dưới để chỉnh lại thứ tự bước.`,
      evaluatedAt: new Date().toISOString(),
      mode: "local_practice",
    },
  };
}
