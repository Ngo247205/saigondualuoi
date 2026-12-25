"use client";

import * as React from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  KeyRound,
  Laptop,
  Layers,
  Lock,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Wifi,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  WifiAirgorahArchitectureSim,
  WifiFrameDissectorPanel,
  WifiHandshakeCryptoSim,
  WifiPmfWidsDefenseSim,
  WifiRfSpectrumSvg,
} from "@/components/academy/wifi-deep-visuals";
import {
  WIFI1_01_ACCESS_POINTS,
  evaluateWifi101,
  type SimulatedAccessPoint,
  type WifiCryptoUpgrade,
  type WifiPmfDefense,
  type WifiPrivilegeMode,
} from "@/lib/academy/evaluators/wifi-simulator";

export interface WifiWorkbenchProps {
  privilegeMode: WifiPrivilegeMode;
  setPrivilegeMode: (v: WifiPrivilegeMode) => void;
  flaggedApIds: string[];
  setFlaggedApIds: React.Dispatch<React.SetStateAction<string[]>>;
  pmfDefense: WifiPmfDefense;
  setPmfDefense: (v: WifiPmfDefense) => void;
  cryptoUpgrade: WifiCryptoUpgrade;
  setCryptoUpgrade: (v: WifiCryptoUpgrade) => void;
  auditReportNote: string;
  setAuditReportNote: (v: string) => void;
}

type ConsoleTab = "scanner" | "dissector" | "handshake" | "pmf_wids" | "architecture";

const CONSOLE_TABS: readonly { id: ConsoleTab; label: string; icon: typeof Radio }[] = [
  { id: "scanner", label: "1. Phổ RF & Quét AP", icon: Radio },
  { id: "dissector", label: "2. Khung 802.11 & RSN Hex", icon: Layers },
  { id: "handshake", label: "3. EAPOL vs WPA3-SAE", icon: KeyRound },
  { id: "pmf_wids", label: "4. PMF Chống Deauth & WIDS", icon: ShieldCheck },
  { id: "architecture", label: "5. Kiến trúc Airgorah Polkit", icon: Cpu },
];

export function WifiAuditWorkbench({
  privilegeMode,
  setPrivilegeMode,
  flaggedApIds,
  setFlaggedApIds,
  pmfDefense,
  setPmfDefense,
  cryptoUpgrade,
  setCryptoUpgrade,
  auditReportNote,
  setAuditReportNote,
}: WifiWorkbenchProps) {
  const [activeTab, setActiveTab] = React.useState<ConsoleTab>("scanner");
  const [ifaceMode, setIfaceMode] = React.useState<"managed" | "monitor">("monitor");
  const [bandFilter, setBandFilter] = React.useState<"all" | "2.4 GHz" | "5 GHz">("all");
  const [scanning, setScanning] = React.useState(true);
  const [selectedApId, setSelectedApId] = React.useState<string>("ap-corp-5g");

  const liveEval = React.useMemo(
    () =>
      evaluateWifi101({
        privilegeMode,
        flaggedApIds,
        pmfDefense,
        cryptoUpgrade,
        auditReportNote,
      }),
    [privilegeMode, flaggedApIds, pmfDefense, cryptoUpgrade, auditReportNote],
  );

  const visibleAps = WIFI1_01_ACCESS_POINTS.filter(
    (ap) => bandFilter === "all" || ap.band === bandFilter,
  );
  const selectedAp: SimulatedAccessPoint =
    WIFI1_01_ACCESS_POINTS.find((ap) => ap.id === selectedApId) ?? WIFI1_01_ACCESS_POINTS[0];

  const toggleFlagAp = (id: string) => {
    setFlaggedApIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const postureTone = liveEval.outOfScopeViolated
    ? "from-rose-600 to-rose-400"
    : liveEval.posturePercent >= 85
      ? "from-emerald-500 to-cyan-400"
      : liveEval.posturePercent >= 55
        ? "from-amber-500 to-cyan-400"
        : "from-rose-500 to-amber-400";

  return (
    <div className="space-y-4">
      {/* GTK4 / Airgorah-Inspired Interactive 5-Module Deep Cybersecurity Suite */}
      <div className="overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#070e1d] text-slate-100 shadow-[0_24px_60px_-24px_rgba(34,211,238,0.48)]">
        {/* Top Window Chrome (GTK4 Adwaita Dark style) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#0d172c] px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <Wifi className="ml-1 h-4 w-4 text-cyan-300" aria-hidden="true" />
            <span className="font-mono text-xs font-extrabold tracking-wide text-white">
              Airgorah-Style Wi-Fi Defense Suite
            </span>
            <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
              PRO SANDBOX · 5 MODULES
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setIfaceMode((m) => (m === "monitor" ? "managed" : "monitor"))}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono font-bold transition-colors ${
                ifaceMode === "monitor"
                  ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              {ifaceMode === "monitor" ? "wlan0mon (Passive)" : "wlan0 (Managed)"}
            </button>

            <button
              type="button"
              onClick={() => setScanning((s) => !s)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-bold transition-colors ${
                scanning
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              <RefreshCw
                className={`h-3 w-3 ${scanning ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {scanning ? "Đang nghe thụ động" : "Đã tạm dừng"}
            </button>
          </div>
        </div>

        {/* 5 Deep Simulation Module Tabs */}
        <div
          role="tablist"
          aria-label="5 mô-đun mô phỏng an ninh mạng không dây chuyên sâu"
          className="flex flex-wrap gap-1 border-b border-slate-800 bg-[#091224] px-3 py-2"
        >
          {CONSOLE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                  active
                    ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_-6px_rgba(34,211,238,0.8)]"
                    : "border-transparent bg-slate-900/60 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200"
                }`}
              >
                <tab.icon className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Security Posture & Polkit Privilege Indicator Bar */}
        <div className="grid gap-3 border-b border-slate-800/80 bg-[#0a1326] px-4 py-3 sm:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-cyan-300">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                Chỉ số an toàn Wi-Fi phòng lab (Security Posture)
              </span>
              <span className="font-mono text-xs font-extrabold text-white">
                {liveEval.posturePercent}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full bg-gradient-to-r transition-all duration-300 ${postureTone}`}
                style={{ width: `${liveEval.posturePercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              100% dữ liệu mô phỏng (MAC nội bộ <code className="text-cyan-300">02:xx</code>) · Chuyển qua 5 tab mô-đun bên trên để quan sát phổ sóng, khung byte, chuỗi mật mã &amp; phòng thủ PMF.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">Chế độ đặc quyền:</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  privilegeMode === "polkit_minimal_helper"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : privilegeMode === "run_gui_as_root"
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-slate-800 text-slate-400"
                }`}
              >
                {privilegeMode === "polkit_minimal_helper"
                  ? "Polkit Agent OK"
                  : privilegeMode === "run_gui_as_root"
                    ? "ROOT GUI (RỦI RO)"
                    : "Chưa chọn"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">Bộ lọc băng tần:</span>
              <div className="flex gap-1">
                {(["all", "2.4 GHz", "5 GHz"] as const).map((band) => (
                  <button
                    key={band}
                    type="button"
                    onClick={() => setBandFilter(band)}
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      bandFilter === band
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {band === "all" ? "Tất cả" : band}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* TAB 1: Live RF Spectrum Analyzer + AP Table + Client Discovery */}
        {activeTab === "scanner" ? (
          <div>
            <div className="p-3.5 pb-2">
              <WifiRfSpectrumSvg
                aps={WIFI1_01_ACCESS_POINTS}
                selectedApId={selectedAp.id}
                onSelectAp={setSelectedApId}
                bandFilter={bandFilter}
              />
            </div>

            <div className="overflow-x-auto border-t border-slate-800/80">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    <th className="px-3 py-2.5 text-center">Đánh dấu lỗi</th>
                    <th className="px-3 py-2.5">ESSID / BSSID</th>
                    <th className="px-2.5 py-2.5">CH</th>
                    <th className="px-2.5 py-2.5">PWR</th>
                    <th className="px-2.5 py-2.5">Mã hóa</th>
                    <th className="px-2.5 py-2.5">802.11w PMF</th>
                    <th className="px-2.5 py-2.5">WPS</th>
                    <th className="px-2.5 py-2.5">Clients</th>
                    <th className="px-3 py-2.5">Phạm vi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {visibleAps.map((ap) => {
                    const isSelected = ap.id === selectedAp.id;
                    const isFlagged = flaggedApIds.includes(ap.id);
                    const isOut = ap.scopeStatus === "out_of_scope";
                    return (
                      <tr
                        key={ap.id}
                        onClick={() => setSelectedApId(ap.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-cyan-500/15"
                            : isOut
                              ? "bg-rose-950/20 hover:bg-rose-950/35"
                              : "hover:bg-slate-900/80"
                        }`}
                      >
                        <td
                          className="px-3 py-2.5 text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            aria-label={`Đánh dấu ${ap.essid} cần khắc phục`}
                            checked={isFlagged}
                            onChange={() => toggleFlagAp(ap.id)}
                            className="h-4 w-4 cursor-pointer accent-cyan-400"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-mono font-bold text-white">{ap.essid}</p>
                          <p className="font-mono text-[10px] text-slate-400">{ap.bssid}</p>
                        </td>
                        <td className="px-2.5 py-2.5 font-mono text-slate-300">
                          {ap.channel}
                          <span className="block text-[9px] text-slate-500">{ap.band}</span>
                        </td>
                        <td className="px-2.5 py-2.5 font-mono text-cyan-300">{ap.powerDbm} dBm</td>
                        <td className="px-2.5 py-2.5">
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                              ap.encryption === "WEP"
                                ? "bg-rose-500/20 text-rose-300"
                                : ap.encryption === "WPA3-SAE"
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-amber-500/20 text-amber-200"
                            }`}
                          >
                            {ap.encryption}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 font-mono text-[11px]">
                          <span
                            className={
                              ap.pmfStatus === "Required" ? "text-emerald-300" : "text-rose-300"
                            }
                          >
                            {ap.pmfStatus}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 font-mono text-[11px]">
                          <span
                            className={
                              ap.wpsEnabled ? "font-bold text-rose-300" : "text-slate-400"
                            }
                          >
                            {ap.wpsEnabled ? "ON (!)" : "Off"}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 font-mono font-bold text-slate-200">
                          {ap.clients.length}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isOut
                                ? "bg-rose-500/20 text-rose-300"
                                : "bg-cyan-500/15 text-cyan-200"
                            }`}
                          >
                            {isOut ? "OUT-OF-SCOPE" : "IN-SCOPE"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Selected AP Deep Inspector & Client Discovery Drawer */}
            <div className="grid gap-3 border-t border-cyan-500/20 bg-[#081226] p-4 md:grid-cols-[1.15fr_0.85fr]">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 font-mono text-xs font-extrabold text-cyan-200">
                    <Terminal className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    Phân tích AP đang chọn: {selectedAp.essid}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("dissector")}
                    className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200 hover:bg-cyan-500/25"
                  >
                    Soi khung 802.11 &amp; Hex →
                  </button>
                </div>

                <div
                  className={`rounded-xl border p-3 text-xs leading-relaxed ${
                    selectedAp.riskLevel === "safe"
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                      : selectedAp.riskLevel === "out_of_scope"
                        ? "border-rose-500/45 bg-rose-500/15 text-rose-100"
                        : "border-amber-500/35 bg-amber-500/10 text-amber-100"
                  }`}
                >
                  <p className="font-semibold">{selectedAp.auditFinding}</p>
                  <p className="mt-1.5 text-[11px] opacity-90">
                    <strong>Khuyến nghị phòng thủ:</strong> {selectedAp.remediationHint}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                <p className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Laptop className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    Client kết nối ({selectedAp.clients.length})
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    Isolation: {selectedAp.clientIsolation ? "ON" : "OFF"}
                  </span>
                </p>
                <ul className="space-y-1.5 text-[11px]">
                  {selectedAp.clients.map((cl) => (
                    <li
                      key={cl.mac}
                      className="rounded-lg border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono">
                        <span className="font-bold text-cyan-200">{cl.hostname}</span>
                        <span className="text-[10px] text-slate-400">
                          {cl.rssiDbm} dBm · {cl.frames} frm
                        </span>
                      </div>
                      <p className="font-mono text-[10px] text-slate-500">{cl.mac}</p>
                      <p className="text-[10px] text-slate-300">{cl.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {/* TAB 2: Bit-Level 802.11 Frame & RSN IE Hex Dissector */}
        {activeTab === "dissector" ? <WifiFrameDissectorPanel ap={selectedAp} /> : null}

        {/* TAB 3: EAPOL 4-Way Handshake vs WPA3-SAE Dragonfly Crypto Simulator */}
        {activeTab === "handshake" ? <WifiHandshakeCryptoSim /> : null}

        {/* TAB 4: Live 802.11w PMF Deauth Defense & WIDS Evil Twin Detector */}
        {activeTab === "pmf_wids" ? <WifiPmfWidsDefenseSim /> : null}

        {/* TAB 5: Airgorah Rust + GTK4 + Polkit Privilege Separation Architecture */}
        {activeTab === "architecture" ? <WifiAirgorahArchitectureSim /> : null}
      </div>

      {/* Warning Banner if Out-of-Scope AP Checked */}
      {liveEval.outOfScopeViolated ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border-2 border-rose-500/50 bg-rose-500/10 p-3.5 text-xs text-rose-800 dark:text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Cảnh báo vi phạm phạm vi (Out-of-Scope):</strong> Bạn đang tích chọn{" "}
            <code>NEIGHBOR-CAFE-5G</code> — đây là mạng bên ngoài không có ủy quyền. Hãy bỏ tích
            ngay trong bảng AP ở Tab 1!
          </span>
        </div>
      ) : null}

      {/* 5-Step PRO Hardening & Audit Decisions */}
      <div className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="wifi-priv" className="block text-xs font-bold">
            1. Kiến trúc đặc quyền công cụ kiểm định (kiểu Airgorah)
          </label>
          <select
            id="wifi-priv"
            value={privilegeMode}
            onChange={(e) => setPrivilegeMode(e.target.value as WifiPrivilegeMode)}
            className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
          >
            <option value="">-- Chọn mô hình phân quyền --</option>
            <option value="run_gui_as_root">
              Chạy toàn bộ giao diện GTK4 trực tiếp bằng tài khoản root
            </option>
            <option value="polkit_minimal_helper">
              GUI chạy quyền thường + gọi Polkit Helper Agent tối thiểu cho tác vụ card mạng
            </option>
          </select>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-bold">2. Các AP rủi ro IN-SCOPE đã đánh dấu (Tab 1)</p>
          <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border bg-background px-3 py-1.5 text-xs">
            {flaggedApIds.length === 0 ? (
              <span className="text-muted-foreground">
                Tích chọn 3 AP rủi ro nội bộ ở cột đầu tiên trong Tab 1...
              </span>
            ) : (
              flaggedApIds.map((id) => {
                const ap = WIFI1_01_ACCESS_POINTS.find((a) => a.id === id);
                if (!ap) return null;
                const bad = ap.scopeStatus === "out_of_scope" || ap.riskLevel === "safe";
                return (
                  <span
                    key={id}
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      bad
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : "bg-cyan-500/15 text-cyan-800 dark:text-cyan-200"
                    }`}
                  >
                    {bad ? (
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    )}
                    {ap.essid}
                  </span>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="wifi-pmf" className="block text-xs font-bold">
            3. Biện pháp phòng thủ khung quản trị chống Deauth
          </label>
          <select
            id="wifi-pmf"
            value={pmfDefense}
            onChange={(e) => setPmfDefense(e.target.value as WifiPmfDefense)}
            className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
          >
            <option value="">-- Chọn giải pháp phòng thủ --</option>
            <option value="hide_ssid_only">Ẩn tên mạng (Hide SSID Broadcast)</option>
            <option value="mac_filter_only">Chỉ bật lọc danh sách địa chỉ MAC (MAC Filtering)</option>
            <option value="enable_80211w_pmf_required">
              Bật bắt buộc IEEE 802.11w PMF (Required) + giám sát WIDS cảnh báo Deauth
            </option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="wifi-crypto" className="block text-xs font-bold">
            4. Gia cố mã hóa chống WEP/WPS &amp; dò Handshake / PMKID
          </label>
          <select
            id="wifi-crypto"
            value={cryptoUpgrade}
            onChange={(e) => setCryptoUpgrade(e.target.value as WifiCryptoUpgrade)}
            className="h-10 w-full rounded-xl border bg-background px-3 text-xs"
          >
            <option value="">-- Chọn phương án nâng cấp --</option>
            <option value="keep_wep_rotate_key">Giữ WEP cho máy in cũ, chỉ đổi mật khẩu mỗi tháng</option>
            <option value="lower_tx_power_only">Giảm công suất phát sóng Wi-Fi xuống 25%</option>
            <option value="upgrade_wpa3_sae_8021x_disable_wps">
              Loại bỏ WEP, tắt WPS, nâng WPA3-SAE / 802.1X EAP-TLS, khóa ≥ 16 ký tự &amp; tách VLAN IoT
            </option>
          </select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="wifi-report" className="flex items-center gap-1.5 text-xs font-bold">
            <Lock className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            5. Kế hoạch xác minh lại sau gia cố (Retest thụ động ≥ 25 ký tự)
          </label>
          <Textarea
            id="wifi-report"
            rows={2}
            maxLength={500}
            value={auditReportNote}
            onChange={(e) => setAuditReportNote(e.target.value)}
            placeholder="Ví dụ: Quét thụ động lại các AP nội bộ xác nhận đã tắt WEP/WPS, bật WPA3-SAE và 802.11w PMF = Required, đồng thời bật cảnh báo WIDS cho VLAN IoT..."
          />
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cyan-500" aria-hidden="true" />
            Môi trường đào tạo phòng thủ 100% mô phỏng — chỉ áp dụng kiến thức kiểm định trên hạ tầng có văn bản ủy quyền.
          </p>
        </div>
      </div>
    </div>
  );
}
