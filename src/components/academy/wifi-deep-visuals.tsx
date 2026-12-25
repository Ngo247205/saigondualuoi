"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  KeyRound,
  Layers,
  Lock,
  Radio,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { SimulatedAccessPoint } from "@/lib/academy/evaluators/wifi-simulator";

/* ============================================================================
   1. Interactive RF Spectrum Analyzer (2.4 GHz & 5 GHz Bell-Curve SVG)
   ============================================================================ */
export function WifiRfSpectrumSvg({
  aps,
  selectedApId,
  onSelectAp,
  bandFilter,
}: {
  aps: readonly SimulatedAccessPoint[];
  selectedApId: string;
  onSelectAp: (id: string) => void;
  bandFilter: "all" | "2.4 GHz" | "5 GHz";
}) {
  const show24 = bandFilter === "all" || bandFilter === "2.4 GHz";
  const show5 = bandFilter === "all" || bandFilter === "5 GHz";

  // Map channel -> X position along [54 .. 676]
  const channelToX = (ap: SimulatedAccessPoint) => {
    if (ap.band === "2.4 GHz") {
      // Channels 1..13 occupy left half [70..300] when showing both, or full width when 2.4 only
      const minX = show5 ? 72 : 80;
      const maxX = show5 ? 290 : 640;
      return minX + ((ap.channel - 1) / 12) * (maxX - minX);
    }
    // 5 GHz channels (36..149) occupy right half [370..650] when both, or full width when 5 only
    const minX = show24 ? 372 : 95;
    const maxX = show24 ? 648 : 630;
    const norm = Math.min(1, Math.max(0, (ap.channel - 36) / (149 - 36)));
    return minX + norm * (maxX - minX);
  };

  // Map powerDbm (-90..-30) -> Y position [168..28]
  const pwrToY = (dbm: number) => {
    const clamped = Math.max(-90, Math.min(-30, dbm));
    return 168 - ((clamped + 90) / 60) * 136;
  };

  const colorFor = (ap: SimulatedAccessPoint) => {
    if (ap.riskLevel === "critical") return { stroke: "#fb7185", fill: "#f43f5e", text: "#fecdd3" };
    if (ap.riskLevel === "high") return { stroke: "#fbbf24", fill: "#f59e0b", text: "#fef08a" };
    if (ap.riskLevel === "safe") return { stroke: "#34d399", fill: "#10b981", text: "#a7f3d0" };
    return { stroke: "#f43f5e", fill: "#881337", text: "#fda4af" };
  };

  const filtered = aps.filter((ap) => bandFilter === "all" || ap.band === bandFilter);

  return (
    <div className="space-y-2 rounded-xl border border-cyan-500/20 bg-[#050b18] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="flex items-center gap-1.5 font-mono font-bold uppercase tracking-wider text-cyan-300">
          <Radio className="h-3.5 w-3.5" aria-hidden="true" />
          Phổ sóng RF thụ động (2.4 GHz &amp; 5 GHz · Bấm vào đỉnh sóng để soi AP)
        </span>
        <div className="flex flex-wrap items-center gap-2 text-[10px]">
          <span className="inline-flex items-center gap-1 text-rose-300">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> Critical (WEP/WPS)
          </span>
          <span className="inline-flex items-center gap-1 text-amber-200">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> High (WPA2 No-PMF)
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Safe (WPA3+PMF)
          </span>
          <span className="inline-flex items-center gap-1 text-rose-300/80">
            <span className="h-2 w-2 rounded-full border border-dashed border-rose-400" /> Out-of-Scope
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 720 198"
        className="h-auto w-full"
        role="img"
        aria-label="Biểu đồ phổ sóng Wi-Fi 2.4 GHz và 5 GHz hiển thị công suất tín hiệu và mức rủi ro từng AP giả lập"
      >
        {/* Background gridlines (-30, -50, -70, -90 dBm) */}
        {[-30, -50, -70, -90].map((dbm) => {
          const y = pwrToY(dbm);
          return (
            <g key={dbm}>
              <line x1="48" y1={y} x2="700" y2={y} stroke="#1e293b" strokeWidth="1" strokeDasharray={dbm === -90 ? undefined : "3 4"} />
              <text x="42" y={y + 3} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="monospace">
                {dbm}
              </text>
            </g>
          );
        })}

        {/* Band separator when showing both */}
        {show24 && show5 ? (
          <g>
            <line x1="330" y1="20" x2="330" y2="174" stroke="#334155" strokeWidth="1.2" strokeDasharray="4 4" />
            <text x="188" y="16" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="700" fontFamily="monospace">
              2.4 GHz ISM Band (Ch 1–13)
            </text>
            <text x="515" y="16" textAnchor="middle" fill="#a5b4fc" fontSize="10" fontWeight="700" fontFamily="monospace">
              5 GHz UNII Band (Ch 36–149)
            </text>
          </g>
        ) : null}

        {/* Signal Domes */}
        {filtered.map((ap) => {
          const cx = channelToX(ap);
          const peakY = pwrToY(ap.powerDbm);
          const baseY = 168;
          const halfW = ap.band === "5 GHz" ? 42 : 48;
          const col = colorFor(ap);
          const isSelected = ap.id === selectedApId;
          const isOut = ap.scopeStatus === "out_of_scope";
          const pathD = `M ${cx - halfW} ${baseY} C ${cx - halfW * 0.45} ${baseY}, ${cx - halfW * 0.35} ${peakY}, ${cx} ${peakY} C ${cx + halfW * 0.35} ${peakY}, ${cx + halfW * 0.45} ${baseY}, ${cx + halfW} ${baseY} Z`;

          return (
            <g
              key={ap.id}
              onClick={() => onSelectAp(ap.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Chọn ${ap.essid} kênh ${ap.channel} tín hiệu ${ap.powerDbm} dBm`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectAp(ap.id);
                }
              }}
            >
              <path
                d={pathD}
                fill={col.fill}
                fillOpacity={isSelected ? 0.36 : 0.16}
                stroke={col.stroke}
                strokeWidth={isSelected ? 2.6 : 1.6}
                strokeDasharray={isOut ? "5 4" : undefined}
              />
              <circle cx={cx} cy={peakY} r={isSelected ? 4.5 : 3} fill={col.stroke} />
              <text
                x={cx}
                y={Math.max(26, peakY - 8)}
                textAnchor="middle"
                fill={isSelected ? "#ffffff" : col.text}
                fontSize={isSelected ? "10" : "9"}
                fontWeight="800"
                fontFamily="monospace"
              >
                {ap.essid}
              </text>
              <text
                x={cx}
                y={184}
                textAnchor="middle"
                fill={isSelected ? "#22d3ee" : "#94a3b8"}
                fontSize="9"
                fontFamily="monospace"
              >
                CH {ap.channel} ({ap.powerDbm}dBm)
              </text>
            </g>
          );
        })}

        <text x="16" y="102" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace" transform="rotate(-90 16 102)">
          RSSI (dBm)
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================
   2. 802.11 Bit-Level Frame & RSN Information Element (Tag 48) Dissector
   ============================================================================ */
const FRAME_FIELDS = [
  {
    id: "fc",
    label: "Frame Control",
    bytes: "2B",
    x: 8,
    w: 90,
    color: "#38bdf8",
    detail:
      "Xác định loại khung (Type 00 = Management: Beacon/Deauth/Auth; Type 10 = Data), cờ Protected Frame (bit 14). Với Deauth không bật PMF, cờ Protected = 0.",
  },
  {
    id: "dur",
    label: "Duration",
    bytes: "2B",
    x: 102,
    w: 62,
    color: "#818cf8",
    detail: "Giá trị NAV (Network Allocation Vector) tính bằng micro-giây để điều phối thời gian chiếm kênh CSMA/CA.",
  },
  {
    id: "addr1",
    label: "Addr1 (DA)",
    bytes: "6B",
    x: 168,
    w: 88,
    color: "#fb7185",
    detail:
      "Địa chỉ MAC đích (truyền DẠNG RÕ — không mã hóa). Đây là lý do lọc MAC không thể ngăn kẻ theo dõi đọc địa chỉ thiết bị hợp lệ.",
  },
  {
    id: "addr2",
    label: "Addr2 (SA)",
    bytes: "6B",
    x: 260,
    w: 88,
    color: "#fb7185",
    detail:
      "Địa chỉ MAC nguồn (truyền DẠNG RÕ). Nếu không bật 802.11w PMF, khung quản trị có thể bị giả mạo Addr2 để mạo danh AP phát Deauth.",
  },
  {
    id: "addr3",
    label: "Addr3 (BSSID)",
    bytes: "6B",
    x: 352,
    w: 92,
    color: "#f59e0b",
    detail: "Địa chỉ BSSID của Access Point (ví dụ 02:AA:10:00:01:01). WIDS đối chiếu trường này với bảng tài sản để bắt Evil Twin.",
  },
  {
    id: "body",
    label: "Frame Body (Beacon / RSN IE Tag 48)",
    bytes: "0–2312B",
    x: 448,
    w: 196,
    color: "#10b981",
    detail:
      "Chứa SSID, Supported Rates và đặc biệt là RSN Information Element (Tag 48): khai báo chuẩn mã hóa (CCMP/SAE/PSK) và bit MFPC/MFPR (802.11w PMF).",
  },
  {
    id: "fcs",
    label: "FCS",
    bytes: "4B",
    x: 648,
    w: 64,
    color: "#94a3b8",
    detail: "Mã kiểm tra lỗi CRC-32 kiểm toàn vẹn truyền dẫn vật lý (KHÔNG phải chữ ký bảo mật mật mã).",
  },
] as const;

export function WifiFrameDissectorPanel({ ap }: { ap: SimulatedAccessPoint }) {
  const [activeFieldId, setActiveFieldId] = React.useState<string>("body");
  const activeField = FRAME_FIELDS.find((f) => f.id === activeFieldId) ?? FRAME_FIELDS[5];

  const isOut = ap.scopeStatus === "out_of_scope";
  const rsnSummary =
    ap.encryption === "WEP"
      ? {
          tag: "KHÔNG CÓ RSN IE (Privacy Bit = 1 · Legacy WEP-40/104)",
          groupCipher: "00-0F-AC:01 (WEP-40 — ĐÃ PHÁ VỠ)",
          pairwise: "00-0F-AC:01 (WEP-40)",
          akm: "Open System / Shared Key WEP + WPS Tag 0xDD Active",
          mfpc: "0 (Không hỗ trợ)",
          mfpr: "0 (TẮT — RỦI RO NGHIÊM TRỌNG)",
          hex: `80 00 00 00  ff ff ff ff ff ff  ${ap.bssid.toLowerCase().replace(/:/g, " ")}  |  31 04 [Privacy=1, WEP]  dd 18 00 50 f2 04 [WPS: Active]`,
        }
      : ap.encryption === "WPA3-SAE"
        ? {
            tag: "RSN Information Element (Tag 48 · Length 20 · Version 1)",
            groupCipher: "00-0F-AC:04 (AES-CCMP-128)",
            pairwise: "00-0F-AC:04 (AES-CCMP-128)",
            akm: "00-0F-AC:08 (SAE · Dragonfly Forward Secrecy)",
            mfpc: "1 (PMF Capable)",
            mfpr: "1 (PMF REQUIRED — ĐÃ KÝ KHUNG QUẢN TRỊ)",
            hex: `80 00 00 00  ff ff ff ff ff ff  ${ap.bssid.toLowerCase().replace(/:/g, " ")}  |  30 14 01 00 00 0f ac 04 ... 00 0f ac 08 [SAE]  c0 00 [MFPC=1, MFPR=1]`,
          }
        : {
            tag: "RSN Information Element (Tag 48 · Length 20 · Version 1)",
            groupCipher: "00-0F-AC:04 (AES-CCMP-128)",
            pairwise: "00-0F-AC:04 (AES-CCMP-128)",
            akm: "00-0F-AC:02 (WPA2-PSK — Dễ dò ngoại tuyến nếu khóa yếu)",
            mfpc: "0 (Không bật PMF)",
            mfpr: "0 (TẮT — DỄ BỊ GIẢ MẠO DEAUTH)",
            hex: `80 00 00 00  ff ff ff ff ff ff  ${ap.bssid.toLowerCase().replace(/:/g, " ")}  |  30 14 01 00 00 0f ac 04 ... 00 0f ac 02 [PSK]  00 00 [MFPC=0, MFPR=0]`,
          };

  return (
    <div className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-mono text-xs font-extrabold text-cyan-200">
          <Layers className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          Giải phẫu khung 802.11 MAC &amp; RSN IE (Tag 48) — AP: {ap.essid}
        </p>
        <span className="font-mono text-[10px] text-slate-400">
          Bấm vào từng khối trường byte bên dưới để xem phân tích an ninh
        </span>
      </div>

      {/* Bit-level 802.11 Frame SVG Diagram */}
      <svg
        viewBox="0 0 720 82"
        className="h-auto w-full rounded-xl border border-slate-800 bg-[#050b18]"
        role="img"
        aria-label="Cấu trúc khung IEEE 802.11 MAC gồm Frame Control, Duration, Addr1, Addr2, Addr3, Frame Body và FCS"
      >
        {FRAME_FIELDS.map((f) => {
          const active = f.id === activeField.id;
          return (
            <g
              key={f.id}
              onClick={() => setActiveFieldId(f.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveFieldId(f.id);
                }
              }}
            >
              <rect
                x={f.x}
                y={12}
                width={f.w}
                height={58}
                rx={8}
                fill={f.color}
                fillOpacity={active ? 0.3 : 0.1}
                stroke={f.color}
                strokeWidth={active ? 2.4 : 1.2}
              />
              <text
                x={f.x + f.w / 2}
                y={36}
                textAnchor="middle"
                fill={active ? "#ffffff" : "#e2e8f0"}
                fontSize="9.5"
                fontWeight="800"
                fontFamily="monospace"
              >
                {f.label}
              </text>
              <text
                x={f.x + f.w / 2}
                y={55}
                textAnchor="middle"
                fill={f.color}
                fontSize="9"
                fontWeight="700"
                fontFamily="monospace"
              >
                {f.bytes}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-cyan-100">
        <strong className="font-mono text-cyan-300">
          [{activeField.label} · {activeField.bytes}]:
        </strong>{" "}
        {activeField.detail}
      </div>

      {isOut ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-500/15 p-3.5 text-xs text-rose-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
          <div>
            <p className="font-bold">KHÓA GIẢI PHẪU GÓI TIN — AP NGOÀI PHẠM VI (OUT-OF-SCOPE)</p>
            <p className="mt-1 opacity-90">
              <code>{ap.essid}</code> không thuộc văn bản ủy quyền kiểm định. Công cụ phòng thủ chuẩn
              phải bỏ qua phân tích sâu khung gói tin của bên thứ ba. Hãy chọn 1 trong 4 AP{" "}
              <code>LAB-*</code> ở tab Quét thụ động để phân tích RSN IE.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-[11px]">
            <p className="font-mono font-bold text-emerald-300">{rsnSummary.tag}</p>
            <dl className="space-y-1 font-mono">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Group Cipher:</dt>
                <dd className="text-right text-slate-100">{rsnSummary.groupCipher}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Pairwise Cipher:</dt>
                <dd className="text-right text-slate-100">{rsnSummary.pairwise}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">AKM Suite:</dt>
                <dd className="text-right text-cyan-200">{rsnSummary.akm}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">RSN Cap · MFPC:</dt>
                <dd className="text-right text-slate-200">{rsnSummary.mfpc}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">RSN Cap · MFPR:</dt>
                <dd
                  className={`text-right font-bold ${
                    ap.pmfStatus === "Required" ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {rsnSummary.mfpr}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-[11px]">
            <p className="font-mono font-bold text-slate-300">
              Bản trích byte giả lập (Beacon Header + RSN IE)
            </p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-slate-800 bg-[#030712] p-2.5 font-mono text-[10.5px] leading-relaxed text-cyan-200">
              <code>{rsnSummary.hex}</code>
            </pre>
            <p className="text-[10.5px] text-slate-400">
              {ap.pmfStatus === "Required"
                ? "Bit MFPC=1 & MFPR=1 xác nhận bắt buộc 802.11w PMF + SAE (00-0F-AC:08) đạt chuẩn phòng thủ cao nhất."
                : "Bit MFPR=0 cho thấy AP KHÔNG bắt buộc ký khung quản trị — cần bật PMF Required & chuyển sang AKM 00-0F-AC:08 (SAE) hoặc 00-0F-AC:01 (802.1X)."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. Interactive EAPOL 4-Way Handshake vs WPA3-SAE Dragonfly Crypto Simulator
   ============================================================================ */
const HANDSHAKE_STEPS = [
  {
    step: 1,
    wpa2Title: "M1: AP → Client (ANonce · dạng rõ)",
    wpa2Detail:
      "AP gửi số ngẫu nhiên ANonce (32 byte) không mã hóa. Nếu bật PMKID caching, AP có thể gửi kèm PMKID = HMAC-SHA1-128(PMK, 'PMK Name' | AA | SPA) ngay tại M1!",
    wpa3Title: "SAE Commit 1: Client ↔ AP (Elliptic Curve P-256)",
    wpa3Detail:
      "Cả hai bên trao đổi giá trị Scalar + Element sinh từ đường cong Elliptic P-256 (thuật toán Dragonfly) — không bao giờ truyền hàm băm tĩnh của mật khẩu.",
  },
  {
    step: 2,
    wpa2Title: "M2: Client → AP (SNonce + MIC · RỦI RO DÒ NGOẠI TUYẾN)",
    wpa2Detail:
      "Client tính PTK từ PMK = PBKDF2(PSK, SSID, 4096) + ANonce + SNonce + 2 MAC rồi gửi SNonce + MIC. Kẻ nghe lén thụ động có đủ đầu vào để kiểm tra hàng triệu mật khẩu ngoại tuyến!",
    wpa3Title: "SAE Confirm: Zero-Knowledge Proof xác thực lẫn nhau",
    wpa3Detail:
      "Mỗi bên chứng minh mình biết mật khẩu mà KHÔNG lộ dữ liệu cho phép thử lại ngoại tuyến. Kẻ tấn công buộc phải thử trực tuyến từng lần và bị AP/WIDS khóa ngay.",
  },
  {
    step: 3,
    wpa2Title: "M3: AP → Client (GTK + Install PTK + MIC)",
    wpa2Detail:
      "AP xác nhận MIC của Client và cấp khóa nhóm GTK. Nếu mật khẩu PSK ngắn/từ điển, toàn bộ phiên ghi lại trước đó vẫn có thể bị giải mã về sau (không có Forward Secrecy).",
    wpa3Title: "PMK tươi mới + Forward Secrecy (PFS)",
    wpa3Detail:
      "Khóa phiên PTK/PMK sinh riêng cho từng kết nối nhờ Diffie-Hellman (Dragonfly). Ngay cả khi mật khẩu bị lộ sau này, dữ liệu cũ đã ghi lại vẫn KHÔNG thể giải mã!",
  },
  {
    step: 4,
    wpa2Title: "M4: Client → AP (ACK — Phiên WPA2 chạy, thiếu PMF nếu MFPR=0)",
    wpa2Detail:
      "Kết thúc 4-Way Handshake. Nếu 802.11w PMF tắt, kẻ xấu có thể gửi khung Deauth giả để ép Client chạy lại bước M1–M2 bất cứ lúc nào.",
    wpa3Title: "4-Way + Bắt buộc 802.11w PMF (BIP-CMAC-128)",
    wpa3Detail:
      "WPA3 bắt buộc bật 802.11w PMF = Required (cấp khóa IGTK bảo vệ khung quản trị broadcast) — chặn hoàn toàn giả mạo Deauth & nâng chuẩn phòng thủ doanh nghiệp.",
  },
] as const;

const CRYPTO_TIERS = [
  { id: "wep", label: "WEP (40/104-bit)", score: 8, color: "bg-rose-500", verdict: "PHÁ VỠ HOÀN TOÀN — Giải mã thụ động trong vài phút do IV 24-bit lặp; bắt buộc loại bỏ." },
  { id: "wpa2_weak", label: "WPA2-PSK yếu (8 ký tự từ điển)", score: 30, color: "bg-amber-500", verdict: "NGUY CƠ CAO — Lộ EAPOL M1–M2 / PMKID cho phép dò từ điển ngoại tuyến cực nhanh trên GPU." },
  { id: "wpa2_strong", label: "WPA2-PSK mạnh (≥ 20 ký tự ngẫu nhiên + PMF)", score: 74, color: "bg-sky-400", verdict: "KHÁ AN TOÀN (chỉ dùng cho thiết bị cũ chưa hỗ trợ WPA3) — Cần bật kèm 802.11w PMF & tách VLAN." },
  { id: "wpa3_sae", label: "WPA3-SAE (Dragonfly + PMF Required)", score: 92, color: "bg-cyan-400", verdict: "CHUẨN PHÒNG THỦ CAO — Miễn nhiễm dò từ điển ngoại tuyến, có Forward Secrecy và bắt buộc 802.11w PMF." },
  { id: "eap_tls", label: "WPA3-Enterprise (802.1X EAP-TLS + RADIUS)", score: 100, color: "bg-emerald-400", verdict: "CHUẨN DOANH NGHIỆP PRO — Chứng chỉ số riêng cho từng thiết bị/người dùng, không dùng chung mật khẩu PSK, thu hồi tức thời." },
] as const;

export function WifiHandshakeCryptoSim() {
  const [step, setStep] = React.useState<number>(2);
  const [tierId, setTierId] = React.useState<string>("wpa3_sae");
  const activeStep = HANDSHAKE_STEPS[step - 1] ?? HANDSHAKE_STEPS[0];
  const activeTier = CRYPTO_TIERS.find((t) => t.id === tierId) ?? CRYPTO_TIERS[3];

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-mono text-xs font-extrabold text-cyan-200">
          <KeyRound className="h-4 w-4 text-amber-300" aria-hidden="true" />
          Mô phỏng chuỗi mật mã: WPA2-PSK (4-Way / PMKID) vs WPA3-SAE (Dragonfly)
        </p>
        <div className="flex gap-1">
          {[1, 2, 3, 4].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                step === s
                  ? "border-cyan-400 bg-cyan-500 text-slate-950"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              Bước {s}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-Side Animated Sequence SVG */}
      <svg
        viewBox="0 0 720 218"
        className="h-auto w-full rounded-xl border border-slate-800 bg-[#050b18]"
        role="img"
        aria-label="So sánh tuần tự 4 bước trao đổi khóa WPA2-PSK dễ lộ ngoại tuyến với WPA3-SAE Dragonfly có Forward Secrecy"
      >
        {/* Left panel: WPA2-PSK */}
        <rect x="10" y="10" width="344" height="198" rx="12" fill="#1c1117" fillOpacity="0.55" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.4" />
        <text x="182" y="29" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="800" fontFamily="monospace">
          WPA2-PSK · EAPOL 4-Way &amp; PMKID (RỦI RO NGOẠI TUYẾN)
        </text>
        <line x1="68" y1="44" x2="68" y2="196" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="296" y1="44" x2="296" y2="196" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="68" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="700" fontFamily="monospace">AP</text>
        <text x="296" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="700" fontFamily="monospace">Client</text>

        {[
          { n: 1, y: 74, dir: "right", txt: "M1: ANonce (+ PMKID)", clr: "#fbbf24" },
          { n: 2, y: 112, dir: "left", txt: "M2: SNonce + MIC [Lộ đầu vào dò]", clr: "#fb7185" },
          { n: 3, y: 150, dir: "right", txt: "M3: GTK + Install PTK + MIC", clr: "#fbbf24" },
          { n: 4, y: 184, dir: "left", txt: "M4: ACK (Không PFS · PMF=Off)", clr: "#94a3b8" },
        ].map((m) => {
          const active = step >= m.n;
          const isCur = step === m.n;
          return (
            <g key={m.n} opacity={active ? 1 : 0.25}>
              <line
                x1={m.dir === "right" ? 72 : 292}
                y1={m.y}
                x2={m.dir === "right" ? 286 : 78}
                y2={m.y}
                stroke={m.clr}
                strokeWidth={isCur ? 3 : 1.8}
              />
              <polygon
                points={
                  m.dir === "right"
                    ? `292,${m.y} 283,${m.y - 5} 283,${m.y + 5}`
                    : `72,${m.y} 81,${m.y - 5} 81,${m.y + 5}`
                }
                fill={m.clr}
              />
              <text x="182" y={m.y - 7} textAnchor="middle" fill={isCur ? "#ffffff" : m.clr} fontSize="9.5" fontWeight={isCur ? "800" : "600"} fontFamily="monospace">
                {m.txt}
              </text>
            </g>
          );
        })}

        {/* Right panel: WPA3-SAE */}
        <rect x="366" y="10" width="344" height="198" rx="12" fill="#061e24" fillOpacity="0.65" stroke="#22d3ee" strokeOpacity="0.55" strokeWidth="1.4" />
        <text x="538" y="29" textAnchor="middle" fill="#67e8f9" fontSize="11" fontWeight="800" fontFamily="monospace">
          WPA3-SAE · Dragonfly + 802.11w PMF (CHUẨN PRO)
        </text>
        <line x1="424" y1="44" x2="424" y2="196" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="652" y1="44" x2="652" y2="196" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="424" y="42" textAnchor="middle" fill="#cffafe" fontSize="9.5" fontWeight="700" fontFamily="monospace">AP</text>
        <text x="652" y="42" textAnchor="middle" fill="#cffafe" fontSize="9.5" fontWeight="700" fontFamily="monospace">Client</text>

        {[
          { n: 1, y: 74, dir: "both", txt: "SAE Commit (Scalar + P-256 Element)", clr: "#22d3ee" },
          { n: 2, y: 112, dir: "both", txt: "SAE Confirm (Zero-Knowledge Proof)", clr: "#38bdf8" },
          { n: 3, y: 150, dir: "right", txt: "PMK tươi + Forward Secrecy (PFS)", clr: "#34d399" },
          { n: 4, y: 184, dir: "both", txt: "Bắt buộc 802.11w PMF (Chặn Deauth)", clr: "#10b981" },
        ].map((m) => {
          const active = step >= m.n;
          const isCur = step === m.n;
          return (
            <g key={m.n} opacity={active ? 1 : 0.25}>
              <line x1="432" y1={m.y} x2="644" y2={m.y} stroke={m.clr} strokeWidth={isCur ? 3 : 1.8} />
              <polygon points={`650,${m.y} 641,${m.y - 5} 641,${m.y + 5}`} fill={m.clr} />
              {m.dir === "both" ? (
                <polygon points={`426,${m.y} 435,${m.y - 5} 435,${m.y + 5}`} fill={m.clr} />
              ) : null}
              <text x="538" y={m.y - 7} textAnchor="middle" fill={isCur ? "#ffffff" : m.clr} fontSize="9.5" fontWeight={isCur ? "800" : "600"} fontFamily="monospace">
                {m.txt}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Step breakdown explanation */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs">
          <p className="font-bold text-amber-200">Bước {step} · {activeStep.wpa2Title}</p>
          <p className="mt-1 leading-relaxed text-amber-100/90">{activeStep.wpa2Detail}</p>
        </div>
        <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-3 text-xs">
          <p className="font-bold text-cyan-200">Bước {step} · {activeStep.wpa3Title}</p>
          <p className="mt-1 leading-relaxed text-cyan-100/90">{activeStep.wpa3Detail}</p>
        </div>
      </div>

      {/* Defensive Passphrase & Protocol Resistance Comparator */}
      <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-200">
            So sánh sức chống chịu mật mã không dây (Chọn chuẩn để đánh giá)
          </span>
          <span className="font-mono text-xs font-extrabold text-cyan-300">
            Độ vững phòng thủ: {activeTier.score}/100
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CRYPTO_TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTierId(t.id)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                tierId === t.id
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div className={`h-full rounded-full transition-all duration-300 ${activeTier.color}`} style={{ width: `${activeTier.score}%` }} />
        </div>
        <p className="text-xs text-slate-300">{activeTier.verdict}</p>
      </div>
    </div>
  );
}

/* ============================================================================
   4. Live 802.11w PMF Deauth Blocker + WIDS Evil Twin Detector
   ============================================================================ */
export function WifiPmfWidsDefenseSim() {
  const [pmfOn, setPmfOn] = React.useState(true);
  const [simFired, setSimFired] = React.useState(true);

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-mono text-xs font-extrabold text-cyan-200">
          <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          Mô phỏng phòng thủ IEEE 802.11w PMF chống khung Deauth giả &amp; Phát hiện Evil Twin (WIDS)
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPmfOn((v) => !v);
              setSimFired(true);
            }}
            className={`rounded-lg border px-3 py-1 font-mono text-[11px] font-bold transition-colors ${
              pmfOn
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                : "border-rose-400/60 bg-rose-500/20 text-rose-200"
            }`}
          >
            802.11w PMF: {pmfOn ? "REQUIRED (BẬT)" : "DISABLED (TẮT)"}
          </button>
          <button
            type="button"
            onClick={() => setSimFired(true)}
            className="rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/25"
          >
            Thử mô phỏng Deauth giả
          </button>
        </div>
      </div>

      {/* Live PMF Defense SVG */}
      <svg
        viewBox="0 0 720 154"
        className="h-auto w-full rounded-xl border border-slate-800 bg-[#050b18]"
        role="img"
        aria-label="Mô phỏng cách IEEE 802.11w PMF xác thực MIC và loại bỏ khung Deauth giả mạo"
      >
        {/* Spoofed frame source */}
        <rect x="16" y="34" width="154" height="86" rx="12" fill="#4c0519" fillOpacity="0.6" stroke="#fb7185" strokeWidth="1.8" />
        <text x="93" y="58" textAnchor="middle" fill="#ffe4e6" fontSize="11" fontWeight="800">Khung Deauth giả</text>
        <text x="93" y="76" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontFamily="monospace">Reason Code: 7</text>
        <text x="93" y="94" textAnchor="middle" fill="#fecdd3" fontSize="9" fontFamily="monospace">SA: 02:AA:10:00:01:01</text>
        <text x="93" y="109" textAnchor="middle" fill="#fb7185" fontSize="8.5">(Không có chữ ký IGTK)</text>

        {/* Arrow into PMF Gate */}
        <line x1="172" y1="77" x2="246" y2="77" stroke="#fb7185" strokeWidth="2.5" strokeDasharray="5 4" />
        <polygon points="250,77 240,71 240,83" fill="#fb7185" />

        {/* PMF Verification Gate */}
        <rect
          x="254"
          y="22"
          width="210"
          height="110"
          rx="14"
          fill={pmfOn ? "#064e3b" : "#3f1d2e"}
          fillOpacity="0.65"
          stroke={pmfOn ? "#34d399" : "#fb7185"}
          strokeWidth="2.2"
        />
        <text x="359" y="46" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="900">
          {pmfOn ? "Cổng xác thực 802.11w PMF" : "KHÔNG CÓ BẢO VỆ PMF!"}
        </text>
        <text x="359" y="67" textAnchor="middle" fill={pmfOn ? "#6ee7b7" : "#fda4af"} fontSize="9.5" fontFamily="monospace">
          {pmfOn ? "Kiểm tra BIP-CMAC-128 / SA Query" : "Chấp nhận khung quản trị dạng rõ"}
        </text>
        <text x="359" y="88" textAnchor="middle" fill={pmfOn ? "#a7f3d0" : "#fecdd3"} fontSize="10" fontWeight="800">
          {pmfOn ? "SAI CHỮ KÝ → HỦY KHUNG (DROP)" : "CHUYỂN THẲNG TỚI CLIENT!"}
        </text>
        <text x="359" y="112" textAnchor="middle" fill="#fde68a" fontSize="9">
          {pmfOn ? "Gửi cảnh báo WIDS tức thời tới SOC" : "Nguy cơ mất kết nối & lộ Handshake"}
        </text>

        {/* Output arrow */}
        <line
          x1="466"
          y1="77"
          x2="534"
          y2="77"
          stroke={pmfOn ? "#34d399" : "#fb7185"}
          strokeWidth="2.5"
          strokeDasharray={pmfOn ? "2 6" : undefined}
        />
        <polygon points="538,77 528,71 528,83" fill={pmfOn ? "#34d399" : "#fb7185"} />

        {/* Client state */}
        <rect
          x="542"
          y="34"
          width="162"
          height="86"
          rx="12"
          fill={pmfOn ? "#083344" : "#450a0a"}
          fillOpacity="0.7"
          stroke={pmfOn ? "#22d3ee" : "#ef4444"}
          strokeWidth="1.8"
        />
        <text x="623" y="58" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
          WS-DEV-01 (Client)
        </text>
        <text x="623" y="79" textAnchor="middle" fill={pmfOn ? "#34d399" : "#fca5a5"} fontSize="10.5" fontWeight="900">
          {pmfOn ? "AN TOÀN · GIỮ KẾT NỐI" : "BỊ NGẮT KẾT NỐI!"}
        </text>
        <text x="623" y="100" textAnchor="middle" fill="#94a3b8" fontSize="9">
          {pmfOn ? "Khung giả bị loại bỏ 100%" : "Ép tái kết nối → lộ EAPOL"}
        </text>
      </svg>

      {simFired ? (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
            pmfOn
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
              : "border-rose-500/40 bg-rose-500/15 text-rose-100"
          }`}
        >
          {pmfOn ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          )}
          <span className="font-mono text-[11px]">
            {pmfOn
              ? "[WIDS ALERT · INFO] Phát hiện 12 khung Deauth giả nhắm tới 02:AA:10:00:01:01 — ĐÃ CHẶN bởi IEEE 802.11w PMF (BIP-CMAC-128). Phiên WS-DEV-01 không gián đoạn."
              : "[WIDS ALERT · CRITICAL] WS-DEV-01 vừa bị ngắt kết nối bởi khung Deauth giả vì PMF = Disabled! Hãy bật 802.11w PMF = Required ngay."}
          </span>
        </div>
      ) : null}

      {/* Evil Twin / Rogue AP Detection Diff Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80">
        <div className="border-b border-slate-800 px-3.5 py-2 text-[11px] font-bold text-amber-200">
          Bảng đối chiếu WIDS: Cách phát hiện Rogue AP / Evil Twin mạo danh LAB-CORP-5G
        </div>
        <table className="w-full min-w-[540px] text-left font-mono text-[11px]">
          <thead>
            <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-400">
              <th className="px-3 py-2">Thuộc tính</th>
              <th className="px-3 py-2 text-emerald-300">AP hợp lệ (Tài sản công ty)</th>
              <th className="px-3 py-2 text-rose-300">Rogue AP / Evil Twin giả mạo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            <tr>
              <td className="px-3 py-2 text-slate-400">ESSID</td>
              <td className="px-3 py-2 text-white">LAB-CORP-5G</td>
              <td className="px-3 py-2 text-rose-200">LAB-CORP-5G (Trùng tên lừa người dùng!)</td>
            </tr>
            <tr>
              <td className="px-3 py-2 text-slate-400">BSSID / OUI</td>
              <td className="px-3 py-2 text-emerald-300">02:AA:10:00:01:01 (Khớp CMDB)</td>
              <td className="px-3 py-2 text-rose-300">02:DE:AD:99:01:01 (Lạ — Không có trong CMDB)</td>
            </tr>
            <tr>
              <td className="px-3 py-2 text-slate-400">Kênh &amp; Băng tần</td>
              <td className="px-3 py-2 text-slate-200">CH 36 (5 GHz)</td>
              <td className="px-3 py-2 text-amber-300">CH 1 (2.4 GHz · Bất thường!)</td>
            </tr>
            <tr>
              <td className="px-3 py-2 text-slate-400">Mã hóa &amp; 802.1X</td>
              <td className="px-3 py-2 text-emerald-300">WPA3-Enterprise EAP-TLS + PMF=Required</td>
              <td className="px-3 py-2 text-rose-300">Open / WPA2-PSK yếu · Thiếu chứng chỉ RADIUS hợp lệ</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
   5. Airgorah Rust + GTK4 + Polkit Privilege Separation Architecture Visualizer
   ============================================================================ */
export function WifiAirgorahArchitectureSim() {
  const [safeMode, setSafeMode] = React.useState(true);

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-mono text-xs font-extrabold text-cyan-200">
          <Cpu className="h-4 w-4 text-violet-300" aria-hidden="true" />
          Kiến trúc bảo mật công cụ nguồn mở Airgorah (Rust + GTK4 + Polkit Separation)
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setSafeMode(true)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
              safeMode
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                : "border-slate-700 bg-slate-900 text-slate-400"
            }`}
          >
            Chuẩn Airgorah (Polkit Agent)
          </button>
          <button
            type="button"
            onClick={() => setSafeMode(false)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
              !safeMode
                ? "border-rose-400 bg-rose-500/20 text-rose-200"
                : "border-slate-700 bg-slate-900 text-slate-400"
            }`}
          >
            Phản mẫu nguy hiểm (sudo GUI)
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 720 176"
        className="h-auto w-full rounded-xl border border-slate-800 bg-[#050b18]"
        role="img"
        aria-label="Sơ đồ kiến trúc tách quyền của Airgorah giữa giao diện GTK4 quyền người dùng thường và tiến trình phụ trợ Polkit"
      >
        {safeMode ? (
          <>
            {/* Unprivileged Zone */}
            <rect x="14" y="16" width="214" height="144" rx="14" fill="#082f49" fillOpacity="0.55" stroke="#22d3ee" strokeWidth="1.8" />
            <text x="121" y="37" textAnchor="middle" fill="#67e8f9" fontSize="10.5" fontWeight="800" fontFamily="monospace">
              USER SPACE (UID 1000)
            </text>
            <rect x="28" y="48" width="186" height="98" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
            <text x="121" y="70" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">GTK4 UI (Rust)</text>
            <text x="121" y="88" textAnchor="middle" fill="#bae6fd" fontSize="9.5">X11 / Wayland an toàn</text>
            <text x="121" y="106" textAnchor="middle" fill="#94a3b8" fontSize="9">Parse bảng AP, lọc &amp; hiển thị</text>
            <text x="121" y="128" textAnchor="middle" fill="#34d399" fontSize="9.5" fontWeight="700">KHÔNG CÓ QUYỀN ROOT</text>

            {/* IPC Arrow */}
            <line x1="230" y1="88" x2="274" y2="88" stroke="#22d3ee" strokeWidth="2.4" />
            <polygon points="278,88 269,82 269,94" fill="#22d3ee" />
            <text x="253" y="76" textAnchor="middle" fill="#67e8f9" fontSize="8.5" fontFamily="monospace">IPC</text>

            {/* Polkit Gate */}
            <rect x="280" y="34" width="154" height="108" rx="14" fill="#1e1b4b" fillOpacity="0.7" stroke="#818cf8" strokeWidth="1.8" />
            <text x="357" y="58" textAnchor="middle" fill="#e0e7ff" fontSize="11" fontWeight="800">Polkit Policy Gate</text>
            <text x="357" y="78" textAnchor="middle" fill="#a5b4fc" fontSize="9.5">Xác thực 1 lần có kiểm soát</text>
            <text x="357" y="96" textAnchor="middle" fill="#c7d2fe" fontSize="9" fontFamily="monospace">Chỉ duyệt danh sách lệnh</text>
            <text x="357" y="112" textAnchor="middle" fill="#c7d2fe" fontSize="9" fontFamily="monospace">được phép (Allowlist)</text>
            <text x="357" y="130" textAnchor="middle" fill="#fde68a" fontSize="8.5">Nhật ký Audit đầy đủ</text>

            {/* Arrow to Helper */}
            <line x1="436" y1="88" x2="480" y2="88" stroke="#34d399" strokeWidth="2.4" />
            <polygon points="484,88 475,82 475,94" fill="#34d399" />

            {/* Minimal Helper Agent */}
            <rect x="486" y="16" width="220" height="144" rx="14" fill="#064e3b" fillOpacity="0.55" stroke="#34d399" strokeWidth="1.8" />
            <text x="596" y="37" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="800" fontFamily="monospace">
              SCOPED HELPER AGENT
            </text>
            <rect x="500" y="48" width="192" height="98" rx="10" fill="#052e16" stroke="#10b981" strokeWidth="1.2" />
            <text x="596" y="70" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">airgorah-agent (Rust)</text>
            <text x="596" y="88" textAnchor="middle" fill="#a7f3d0" fontSize="9.5" fontFamily="monospace">nl80211 / mac80211</text>
            <text x="596" y="106" textAnchor="middle" fill="#d1fae5" fontSize="9">Chuyển chế độ card mạng tối thiểu</text>
            <text x="596" y="128" textAnchor="middle" fill="#34d399" fontSize="9.5" fontWeight="800">Bán kính rủi ro nhỏ nhất!</text>
          </>
        ) : (
          <>
            {/* Dangerous monolithic root UI */}
            <rect x="28" y="18" width="664" height="140" rx="16" fill="#450a0a" fillOpacity="0.65" stroke="#ef4444" strokeWidth="2.4" strokeDasharray="7 5" />
            <text x="360" y="46" textAnchor="middle" fill="#fecaca" fontSize="13" fontWeight="900" fontFamily="monospace">
              NGUY HIỂM: TOÀN BỘ ỨNG DỤNG CHẠY QUYỀN ROOT (UID 0 · sudo gui)
            </text>
            <rect x="54" y="64" width="192" height="72" rx="10" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.4" />
            <text x="150" y="92" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800">Thư viện đồ họa + Font</text>
            <text x="150" y="114" textAnchor="middle" fill="#fca5a5" fontSize="9.5">Hàng triệu dòng code chạy root!</text>

            <rect x="264" y="64" width="192" height="72" rx="10" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.4" />
            <text x="360" y="92" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800">Bộ phân tích gói mạng</text>
            <text x="360" y="114" textAnchor="middle" fill="#fca5a5" fontSize="9.5">1 lỗi parser → chiếm toàn máy!</text>

            <rect x="474" y="64" width="192" height="72" rx="10" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.4" />
            <text x="570" y="92" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800">Card mạng + Toàn bộ ổ đĩa</text>
            <text x="570" y="114" textAnchor="middle" fill="#fca5a5" fontSize="9.5">Không ranh giới phân quyền!</text>
          </>
        )}
      </svg>

      <div
        className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
          safeMode
            ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-100"
            : "border-rose-500/40 bg-rose-500/15 text-rose-100"
        }`}
      >
        {safeMode ? (
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        ) : (
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
        )}
        <span>
          {safeMode
            ? "Nguyên tắc Least Privilege & Memory Safety: Rust giúp giảm lỗi tràn bộ đệm khi đọc dữ liệu nhị phân, còn tách quyền Polkit giữ toàn bộ giao diện GTK4 ở UID thường — bài học cốt lõi khi thiết kế mọi công cụ an ninh mạng hiện đại."
            : "Phản mẫu cần tránh tuyệt đối: Chạy ứng dụng đồ họa bằng root biến bất kỳ lỗ hổng nào trong trình phân tích khung mạng hay thư viện hiển thị thành quyền kiểm soát toàn bộ hệ điều hành."}
        </span>
      </div>
    </div>
  );
}
