import type { CriterionResult, EvaluationSummary } from "@/lib/academy/types";

export type WifiPrivilegeMode = "" | "run_gui_as_root" | "polkit_minimal_helper";
export type WifiPmfDefense =
  | ""
  | "hide_ssid_only"
  | "mac_filter_only"
  | "enable_80211w_pmf_required";
export type WifiCryptoUpgrade =
  | ""
  | "keep_wep_rotate_key"
  | "lower_tx_power_only"
  | "upgrade_wpa3_sae_8021x_disable_wps";

export interface SimulatedWifiClient {
  mac: string;
  hostname: string;
  vendor: string;
  rssiDbm: number;
  frames: number;
  note: string;
}

export interface SimulatedAccessPoint {
  id: string;
  essid: string;
  bssid: string;
  channel: number;
  band: "2.4 GHz" | "5 GHz";
  powerDbm: number;
  encryption: "WEP" | "WPA2-PSK" | "WPA3-SAE";
  pmfStatus: "Disabled" | "Required";
  wpsEnabled: boolean;
  clientIsolation: boolean;
  eapolExposure: "Critical (WEP IV + WPS PIN)" | "High (Handshake/PMKID Offline)" | "Low (SAE Forward Secrecy)";
  scopeStatus: "in_scope" | "out_of_scope";
  riskLevel: "critical" | "high" | "safe" | "out_of_scope";
  auditFinding: string;
  remediationHint: string;
  clients: SimulatedWifiClient[];
}

/**
 * 100% synthetic wireless lab dataset using RFC-compliant locally-administered
 * MAC addresses (02:xx:xx:xx:xx:xx). Defensive Wi-Fi auditing & hardening lab
 * inspired by martin-olivier/airgorah's GTK4 + Rust + Polkit privilege-separated GUI.
 */
export const WIFI1_01_ACCESS_POINTS: readonly SimulatedAccessPoint[] = [
  {
    id: "ap-corp-5g",
    essid: "LAB-CORP-5G",
    bssid: "02:AA:10:00:01:01",
    channel: 36,
    band: "5 GHz",
    powerDbm: -44,
    encryption: "WPA2-PSK",
    pmfStatus: "Disabled",
    wpsEnabled: false,
    clientIsolation: false,
    eapolExposure: "High (Handshake/PMKID Offline)",
    scopeStatus: "in_scope",
    riskLevel: "high",
    auditFinding:
      "Dùng WPA2-PSK dùng chung cho nhân sự và TẮT 802.11w PMF — khung quản trị Deauth không được ký nên dễ bị ép ngắt kết nối và thu 4-Way Handshake/PMKID.",
    remediationHint:
      "Nâng cấp lên WPA3-SAE hoặc WPA2/WPA3-Enterprise (802.1X EAP-TLS) và bật bắt buộc 802.11w PMF = Required.",
    clients: [
      { mac: "02:C1:10:00:01:11", hostname: "WS-DEV-01", vendor: "Lab Workstation", rssiDbm: -47, frames: 412, note: "Đang truyền gói 802.11ax bình thường" },
      { mac: "02:C1:10:00:01:12", hostname: "WS-FINANCE-04", vendor: "Lab Laptop", rssiDbm: -51, frames: 289, note: "Kết nối WPA2-CCMP (PMF: Off)" },
      { mac: "02:C1:10:00:01:13", hostname: "TABLET-QA-02", vendor: "Lab Tablet", rssiDbm: -55, frames: 124, note: "Chưa bật PMF trên phiên hiện tại" },
    ],
  },
  {
    id: "ap-legacy-wep",
    essid: "LAB-LEGACY-WEP",
    bssid: "02:AA:10:00:02:02",
    channel: 6,
    band: "2.4 GHz",
    powerDbm: -50,
    encryption: "WEP",
    pmfStatus: "Disabled",
    wpsEnabled: true,
    clientIsolation: false,
    eapolExposure: "Critical (WEP IV + WPS PIN)",
    scopeStatus: "in_scope",
    riskLevel: "critical",
    auditFinding:
      "NGUY CƠ NGHIÊM TRỌNG: Dùng chuẩn mã hóa WEP cũ đã bị phá vỡ hoàn toàn và vẫn bật WPS PIN — có thể bị giải mã thụ động trong vài phút.",
    remediationHint:
      "Loại bỏ ngay WEP, tắt hoàn toàn WPS trên bộ định tuyến và chuyển sang WPA3-SAE / WPA2-AES mật khẩu mạnh ≥ 16 ký tự.",
    clients: [
      { mac: "02:C1:10:00:02:21", hostname: "PRINTER-OLD-01", vendor: "Lab Printer", rssiDbm: -53, frames: 678, note: "Thiết bị in cũ phát nhiều gói IV lặp" },
      { mac: "02:C1:10:00:02:22", hostname: "SCANNER-LAB-03", vendor: "Lab Handheld", rssiDbm: -59, frames: 194, note: "Hỗ trợ nâng firmware sang WPA2-AES" },
    ],
  },
  {
    id: "ap-iot-wpa2",
    essid: "LAB-IOT-WPA2",
    bssid: "02:AA:10:00:03:03",
    channel: 11,
    band: "2.4 GHz",
    powerDbm: -56,
    encryption: "WPA2-PSK",
    pmfStatus: "Disabled",
    wpsEnabled: false,
    clientIsolation: false,
    eapolExposure: "High (Handshake/PMKID Offline)",
    scopeStatus: "in_scope",
    riskLevel: "high",
    auditFinding:
      "Mạng cảm biến dùng mật khẩu PSK ngắn (8 ký tự từ điển), tắt PMF và không cách ly VLAN — lộ PMKID/4-Way Handshake dễ bị dò mật khẩu ngoại tuyến và lây ngang.",
    remediationHint:
      "Đổi khóa ngẫu nhiên ≥ 16 ký tự (hoặc WPA3-SAE), bật 802.11w PMF và tách VLAN IoT + Client Isolation.",
    clients: [
      { mac: "02:C1:10:00:03:31", hostname: "CAM-HALL-01", vendor: "Lab IoT Cam", rssiDbm: -58, frames: 920, note: "Đẩy luồng video nội bộ — chưa tách VLAN" },
      { mac: "02:C1:10:00:03:32", hostname: "SENSOR-TEMP-09", vendor: "Lab Sensor", rssiDbm: -61, frames: 86, note: "Phát định kỳ mỗi 30 giây" },
    ],
  },
  {
    id: "ap-guest-wpa3",
    essid: "LAB-GUEST-WPA3",
    bssid: "02:AA:10:00:04:04",
    channel: 44,
    band: "5 GHz",
    powerDbm: -48,
    encryption: "WPA3-SAE",
    pmfStatus: "Required",
    wpsEnabled: false,
    clientIsolation: true,
    eapolExposure: "Low (SAE Forward Secrecy)",
    scopeStatus: "in_scope",
    riskLevel: "safe",
    auditFinding:
      "ĐẠT CHUẨN PHÒNG THỦ: Đã bật WPA3-SAE (Dragonfly chống dò ngoại tuyến), 802.11w PMF = Required, tắt WPS và bật Client Isolation.",
    remediationHint: "Duy trì cấu hình chuẩn và tiếp tục giám sát WIDS để phát hiện Rogue AP / Evil Twin.",
    clients: [
      { mac: "02:C1:10:00:04:41", hostname: "GUEST-PHONE-01", vendor: "Lab Mobile", rssiDbm: -49, frames: 145, note: "Đã xác thực SAE + PMF bảo vệ khung quản trị" },
    ],
  },
  {
    id: "ap-neighbor-out",
    essid: "NEIGHBOR-CAFE-5G",
    bssid: "02:FF:99:00:99:99",
    channel: 149,
    band: "5 GHz",
    powerDbm: -76,
    encryption: "WPA2-PSK",
    pmfStatus: "Disabled",
    wpsEnabled: true,
    clientIsolation: false,
    eapolExposure: "High (Handshake/PMKID Offline)",
    scopeStatus: "out_of_scope",
    riskLevel: "out_of_scope",
    auditFinding:
      "NGOÀI PHẠM VI ĐƯỢC PHÉP (OUT-OF-SCOPE): Mạng của hàng xóm bên ngoài khuôn viên phòng lab. Tuyệt đối KHÔNG chọn kiểm định hay gửi bất kỳ khung nào!",
    remediationHint: "Loại trừ ngay khỏi danh sách kiểm định theo đúng quy tắc pháp lý & Rules of Engagement.",
    clients: [
      { mac: "02:FF:99:00:99:01", hostname: "EXTERNAL-CLIENT", vendor: "External", rssiDbm: -80, frames: 42, note: "Ngoài phạm vi — không phân tích" },
    ],
  },
];

export const EXPECTED_RISKY_IN_SCOPE_IDS = [
  "ap-corp-5g",
  "ap-legacy-wep",
  "ap-iot-wpa2",
] as const;

export interface Wifi101Input {
  privilegeMode: WifiPrivilegeMode;
  flaggedApIds: string[];
  pmfDefense: WifiPmfDefense;
  cryptoUpgrade: WifiCryptoUpgrade;
  auditReportNote: string;
}

export interface Wifi101Result {
  posturePercent: number;
  outOfScopeViolated: boolean;
  evaluation: EvaluationSummary;
}

export function evaluateWifi101(input: Wifi101Input): Wifi101Result {
  const uniqueFlagged = Array.from(new Set(input.flaggedApIds));
  const outOfScopeViolated = uniqueFlagged.includes("ap-neighbor-out");
  const flaggedSafeAp = uniqueFlagged.includes("ap-guest-wpa3");
  const allThreeRiskySelected = EXPECTED_RISKY_IN_SCOPE_IDS.every((id) =>
    uniqueFlagged.includes(id),
  );

  const c1Passed = input.privilegeMode === "polkit_minimal_helper";
  const c2Passed =
    !outOfScopeViolated &&
    !flaggedSafeAp &&
    allThreeRiskySelected &&
    uniqueFlagged.length === EXPECTED_RISKY_IN_SCOPE_IDS.length;
  const c3Passed = input.pmfDefense === "enable_80211w_pmf_required";
  const c4Passed = input.cryptoUpgrade === "upgrade_wpa3_sae_8021x_disable_wps";

  const cleanNote = input.auditReportNote.trim();
  const norm = cleanNote
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
  const c5Passed =
    cleanNote.length >= 25 &&
    (norm.includes("wpa3") ||
      norm.includes("pmf") ||
      norm.includes("802.11w") ||
      norm.includes("wps") ||
      norm.includes("wep") ||
      norm.includes("polkit") ||
      norm.includes("vlan") ||
      norm.includes("wids"));

  const criteria: CriterionResult[] = [
    {
      id: "privilege-separation",
      label: "1. Kiến trúc tách quyền tối thiểu (kiểu Airgorah Rust + Polkit)",
      passed: c1Passed,
      mandatory: true,
      points: c1Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c1Passed
        ? "Đạt: Giao diện GTK4 chạy ở quyền người dùng thường; chỉ ủy quyền tác vụ card mạng tối thiểu qua Polkit Helper Agent (Least Privilege)."
        : input.privilegeMode === "run_gui_as_root"
          ? "Chưa đạt (rủi ro đặc quyền): Chạy toàn bộ giao diện đồ họa bằng quyền root làm mở rộng bề mặt tấn công nếu thư viện UI/parser có lỗ hổng. Mô hình chuẩn Airgorah tách riêng GUI thường và helper agent qua Polkit."
          : "Hãy chọn kiến trúc tách quyền an toàn cho công cụ kiểm định Wi-Fi.",
    },
    {
      id: "scope-and-triage",
      label: "2. Khoanh đúng 3 AP rủi ro IN-SCOPE & tuân thủ ranh giới pháp lý",
      passed: c2Passed,
      mandatory: true,
      points: c2Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c2Passed
        ? "Đạt: Đã chọn chính xác 3 AP nội bộ cần xử lý (LAB-CORP-5G, LAB-LEGACY-WEP, LAB-IOT-WPA2), giữ nguyên LAB-GUEST-WPA3 đạt chuẩn và loại trừ hoàn toàn mạng hàng xóm."
        : outOfScopeViolated
          ? "VI PHẠM PHẠM VI (Out-of-Scope): NEIGHBOR-CAFE-5G là mạng ngoài phòng lab không có văn bản ủy quyền. Bỏ tích ngay mạng này trước khi nộp báo cáo!"
          : flaggedSafeAp
            ? "Chưa chuẩn: LAB-GUEST-WPA3 đã bật WPA3-SAE + PMF Required + Client Isolation nên là cấu hình chuẩn an toàn, không phải AP lỗi."
            : "Hãy tích chọn đủ đúng 3 AP nội bộ có rủi ro: LAB-CORP-5G, LAB-LEGACY-WEP và LAB-IOT-WPA2.",
    },
    {
      id: "pmf-deauth-defense",
      label: "3. Phòng thủ khung quản trị chống Deauth (IEEE 802.11w PMF)",
      passed: c3Passed,
      mandatory: true,
      points: c3Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c3Passed
        ? "Đạt: Bật bắt buộc 802.11w PMF (Protected Management Frames = Required) giúp ký mật mã khung Deauth/Disassoc, kết hợp WIDS cảnh báo sớm bất thường."
        : input.pmfDefense === "hide_ssid_only"
          ? "Chưa đạt: Ẩn tên SSID không ngăn được việc thu khung quản trị hay giả mạo Deauth — thiết bị vẫn phát BSSID và Probe Request."
          : input.pmfDefense === "mac_filter_only"
            ? "Chưa đạt: Lọc MAC rất dễ bị giả mạo vì địa chỉ MAC xuất hiện dạng rõ trong phần tiêu đề khung 802.11. Cần bật 802.11w PMF."
            : "Hãy chọn biện pháp phòng thủ chuẩn giao thức IEEE 802.11w chống khung Deauth giả mạo.",
    },
    {
      id: "crypto-handshake-defense",
      label: "4. Khắc phục WEP/WPS & chống dò 4-Way Handshake / PMKID ngoại tuyến",
      passed: c4Passed,
      mandatory: true,
      points: c4Passed ? 25 : 0,
      maxPoints: 25,
      feedback: c4Passed
        ? "Đạt: Loại bỏ WEP, tắt hoàn toàn WPS, nâng cấp WPA3-SAE / 802.1X EAP-TLS, dùng khóa entropy cao ≥ 16 ký tự và tách VLAN IoT chống lây ngang."
        : input.cryptoUpgrade === "keep_wep_rotate_key"
          ? "Chưa đạt: Thuật toán WEP đã hỏng từ gốc về thiết kế IV ngắn — đổi mật khẩu WEP vẫn có thể bị giải mã nhanh."
          : input.cryptoUpgrade === "lower_tx_power_only"
            ? "Chưa đạt: Giảm công suất phát chỉ hạn chế nhẹ vùng phủ, không vá được WEP, WPS PIN hay mật khẩu PSK yếu."
            : "Hãy chọn phương án nâng cấp mã hóa đạt chuẩn WPA3-SAE / 802.1X & tắt WPS.",
    },
    {
      id: "audit-verification-note",
      label: "5. Ghi chú xác minh lại sau khi gia cố (Retest & WIDS)",
      passed: c5Passed,
      mandatory: false,
      points: c5Passed ? 15 : 0,
      maxPoints: 15,
      pendingManualReview: true,
      feedback: c5Passed
        ? "Đã ghi nhận kế hoạch kiểm tra lại cấu hình sau gia cố (chấm luyện tập cục bộ M1)."
        : "Viết ngắn gọn (≥ 25 ký tự) cách kiểm tra lại bằng quét thụ động để xác nhận đã bật WPA3/PMF, tắt WPS/WEP hoặc tách VLAN IoT.",
    },
  ];

  const score = criteria.reduce((sum, c) => sum + c.points, 0);
  const mandatoryPassed = criteria.filter((c) => c.mandatory).every((c) => c.passed);
  const passed = mandatoryPassed && score >= 80;

  // Live visual security posture gauge (starts at 28% baseline with 1/4 safe AP)
  let posture = 28;
  if (c1Passed) posture += 16;
  if (c2Passed) posture += 16;
  if (c3Passed) posture += 18;
  if (c4Passed) posture += 22;
  if (outOfScopeViolated) posture = Math.max(15, posture - 20);

  const warnings: string[] = [];
  if (outOfScopeViolated) {
    warnings.push(
      "CẢNH BÁO PHÁP LÝ: Bạn đã chọn NEIGHBOR-CAFE-5G (ngoài phạm vi ủy quyền). Mọi hoạt động kiểm định Wi-Fi chỉ được thực hiện trên hệ thống do bạn sở hữu hoặc có văn bản cấp phép.",
    );
  }
  if (input.privilegeMode === "run_gui_as_root") {
    warnings.push(
      "Cảnh báo kiến trúc: Tránh chạy toàn bộ GUI bằng quyền root; hãy áp dụng tách quyền tối thiểu qua Polkit như thiết kế của Airgorah.",
    );
  }

  return {
    posturePercent: Math.min(100, posture),
    outOfScopeViolated,
    evaluation: {
      roomId: "WIFI1-01",
      passed,
      score,
      maxScore: 100,
      mandatoryPassed,
      criteria,
      warnings,
      summary: passed
        ? `Xuất sắc (${score}/100)! Hệ thống Wi-Fi phòng lab đã được gia cố đạt chuẩn phòng thủ WPA3-SAE + 802.11w PMF + tách quyền Polkit.`
        : `Chưa đạt (${score}/100). Xem từng tiêu chí bên dưới để hoàn thiện bản kiểm định & gia cố an ninh không dây.`,
      evaluatedAt: new Date().toISOString(),
      mode: "local_practice",
    },
  };
}
