"use client";

import * as React from "react";
import { Award, ShieldCheck } from "lucide-react";

export type CertificateTierStyle = "foundation" | "advanced" | "pro" | "cyber_ai" | "wifi_pro";

export interface CertificateSpecimenConfig {
  tier: CertificateTierStyle;
  tierLabel: string;
  editionName: string;
  courseCode: string;
  courseTitle: string;
  recipientName: string;
  skills: string[];
  issuedDate: string;
  certificateId: string;
  isPreviewSpecimen?: boolean;
}

const TIER_THEMES: Record<
  CertificateTierStyle,
  {
    bgStart: string;
    bgMid: string;
    bgEnd: string;
    accent1: string;
    accent2: string;
    foilText: string;
    badgeBg: string;
    pillStroke: string;
    emblemLabel: string;
  }
> = {
  foundation: {
    bgStart: "#041a1d",
    bgMid: "#072a2e",
    bgEnd: "#041317",
    accent1: "#2dd4bf",
    accent2: "#10b981",
    foilText: "#99f6e4",
    badgeBg: "#0f766e",
    pillStroke: "#14b8a6",
    emblemLabel: "CƠ BẢN",
  },
  advanced: {
    bgStart: "#06142e",
    bgMid: "#0c2552",
    bgEnd: "#050d20",
    accent1: "#38bdf8",
    accent2: "#818cf8",
    foilText: "#bae6fd",
    badgeBg: "#0369a1",
    pillStroke: "#38bdf8",
    emblemLabel: "NÂNG CAO",
  },
  pro: {
    bgStart: "#110e09",
    bgMid: "#1e170c",
    bgEnd: "#090806",
    accent1: "#fbbf24",
    accent2: "#f59e0b",
    foilText: "#fde68a",
    badgeBg: "#b45309",
    pillStroke: "#f59e0b",
    emblemLabel: "PRO MASTERY",
  },
  cyber_ai: {
    bgStart: "#080f1e",
    bgMid: "#12132e",
    bgEnd: "#06181c",
    accent1: "#34d399",
    accent2: "#fb7185",
    foilText: "#a7f3d0",
    badgeBg: "#047857",
    pillStroke: "#34d399",
    emblemLabel: "CYBER · AI PRO",
  },
  wifi_pro: {
    bgStart: "#040d1e",
    bgMid: "#0a1d3a",
    bgEnd: "#051424",
    accent1: "#22d3ee",
    accent2: "#fbbf24",
    foilText: "#cffafe",
    badgeBg: "#0e7490",
    pillStroke: "#22d3ee",
    emblemLabel: "WI-FI PRO",
  },
};

/**
 * Museum-grade bespoke A4-landscape (1120x792) vector SVG completion certificate.
 * Supports full Vietnamese glyphs (Đ, ă, â, ư, ê), clearly states internal
 * saigondualuoi completion status, and displays a preview watermark when unissued.
 */
export function CertificateSvgArtwork({ config }: { config: CertificateSpecimenConfig }) {
  const theme = TIER_THEMES[config.tier];
  const uid = React.useId().replace(/:/g, "");
  const safeName = (config.recipientName.trim() || "Nguyễn Minh Quân").slice(0, 46);
  const displaySkills = config.skills.slice(0, 4);

  return (
    <svg
      viewBox="0 0 1120 792"
      className="h-auto w-full rounded-2xl shadow-2xl"
      role="img"
      aria-label={`Mẫu chứng nhận hoàn thành khóa học ${config.courseTitle} — ${config.tierLabel}`}
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={theme.bgStart} />
          <stop offset="52%" stopColor={theme.bgMid} />
          <stop offset="100%" stopColor={theme.bgEnd} />
        </linearGradient>
        <linearGradient id={`foil-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={theme.accent1} />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="100%" stopColor={theme.accent2} />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor={theme.accent1} stopOpacity="0.22" />
          <stop offset="100%" stopColor={theme.accent1} stopOpacity="0" />
        </radialGradient>
        <pattern id={`grid-${uid}`} width="44" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M 44 0 L 0 0 0 44"
            fill="none"
            stroke={theme.accent1}
            strokeOpacity="0.065"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      {/* Base Surface + Tech Grid + Ambient Aura */}
      <rect width="1120" height="792" rx="28" fill={`url(#bg-${uid})`} />
      <rect width="1120" height="792" rx="28" fill={`url(#grid-${uid})`} />
      <rect width="1120" height="792" rx="28" fill={`url(#glow-${uid})`} />

      {/* Outer Metallic Double Guilloche Frame */}
      <rect
        x="24"
        y="24"
        width="1072"
        height="744"
        rx="20"
        fill="none"
        stroke={`url(#foil-${uid})`}
        strokeWidth="3.5"
      />
      <rect
        x="38"
        y="38"
        width="1044"
        height="716"
        rx="14"
        fill="none"
        stroke={theme.accent1}
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeDasharray="10 6"
      />

      {/* Geometric Corner Circuit Brackets */}
      {[
        "M 56 116 L 56 56 L 116 56",
        "M 1004 56 L 1064 56 L 1064 116",
        "M 56 676 L 56 736 L 116 736",
        "M 1004 736 L 1064 736 L 1064 676",
      ].map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={`url(#foil-${uid})`}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Subtle Decorative Concentric Orbit behind Emblem */}
      <circle cx="940" cy="210" r="155" fill="none" stroke={theme.accent1} strokeOpacity="0.1" strokeWidth="1.5" />
      <circle cx="940" cy="210" r="118" fill="none" stroke={theme.accent2} strokeOpacity="0.14" strokeWidth="1.5" strokeDasharray="6 8" />

      {/* Header Brand + Tier Pill */}
      <g transform="translate(78, 78)">
        <rect x="0" y="0" width="44" height="44" rx="12" fill={theme.badgeBg} stroke={theme.accent1} strokeWidth="2" />
        <path d="M14 22L20 28L31 16" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="58" y="21" fill="#ffffff" fontSize="22" fontWeight="800" letterSpacing="1.5">
          SAIGONDUALUOI ACADEMY
        </text>
        <text x="58" y="40" fill={theme.foilText} fontSize="12.5" fontWeight="600" letterSpacing="2.2">
          NỀN TẢNG ĐÀO TẠO CNTT THỰC HÀNH TIẾNG VIỆT
        </text>
      </g>

      {/* Top-Right Metallic Tier Crest */}
      <g transform="translate(810, 74)">
        <rect
          width="232"
          height="46"
          rx="23"
          fill={theme.badgeBg}
          fillOpacity="0.45"
          stroke={`url(#foil-${uid})`}
          strokeWidth="2"
        />
        <text
          x="116"
          y="29"
          textAnchor="middle"
          fill={theme.foilText}
          fontSize="15"
          fontWeight="800"
          letterSpacing="2"
        >
          {theme.emblemLabel}
        </text>
      </g>

      {/* Main Certificate Headline */}
      <text x="78" y="200" fill={theme.foilText} fontSize="15" fontWeight="700" letterSpacing="3.8">
        CHỨNG NHẬN HOÀN THÀNH KHÓA HỌC NỘI BỘ
      </text>
      <text x="78" y="252" fill="#ffffff" fontSize="34" fontWeight="800">
        Xác nhận học viên
      </text>

      {/* Recipient Name with Metallic Underline */}
      <text x="78" y="330" fill={`url(#foil-${uid})`} fontSize="54" fontWeight="900" letterSpacing="-0.5">
        {safeName}
      </text>
      <line x1="78" y1="352" x2="755" y2="352" stroke={`url(#foil-${uid})`} strokeWidth="2.5" strokeOpacity="0.85" />

      {/* Course Title & Code */}
      <text x="78" y="398" fill="#cbd5e1" fontSize="17" fontWeight="500">
        Đã hoàn thành đầy đủ phòng thực hành bắt buộc, dự án độc lập và kỳ thi đánh giá của khóa:
      </text>
      <g transform="translate(78, 420)">
        <rect
          width="96"
          height="36"
          rx="10"
          fill={theme.accent1}
          fillOpacity="0.2"
          stroke={theme.accent1}
          strokeWidth="1.5"
        />
        <text x="48" y="24" textAnchor="middle" fill={theme.foilText} fontSize="16" fontWeight="800" fontFamily="monospace">
          {config.courseCode}
        </text>
        <text x="114" y="25" fill="#ffffff" fontSize="25" fontWeight="800">
          {config.courseTitle}
        </text>
      </g>

      {/* Verified Skill Pills */}
      <g transform="translate(78, 484)">
        <text x="0" y="14" fill="#94a3b8" fontSize="12" fontWeight="700" letterSpacing="1.6">
          NĂNG LỰC THỰC HÀNH ĐÃ KIỂM CHỨNG:
        </text>
        {displaySkills.map((skill, idx) => {
          const x = idx * 238;
          return (
            <g key={skill} transform={`translate(${x}, 28)`}>
              <rect
                width="224"
                height="38"
                rx="11"
                fill="#ffffff"
                fillOpacity="0.06"
                stroke={theme.pillStroke}
                strokeOpacity="0.55"
                strokeWidth="1.2"
              />
              <circle cx="18" cy="19" r="4" fill={theme.accent1} />
              <text x="30" y="24" fill="#f1f5f9" fontSize="13" fontWeight="600">
                {skill.length > 24 ? `${skill.slice(0, 23)}…` : skill}
              </text>
            </g>
          );
        })}
      </g>

      {/* Holographic Seal Emblem (Right Side) */}
      <g transform="translate(888, 222)">
        <polygon
          points="70,0 131,35 131,105 70,140 9,105 9,35"
          fill={theme.badgeBg}
          fillOpacity="0.45"
          stroke={`url(#foil-${uid})`}
          strokeWidth="3"
        />
        <polygon
          points="70,14 118,42 118,98 70,126 22,98 22,42"
          fill="none"
          stroke={theme.accent1}
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
        <text x="70" y="64" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="900" letterSpacing="1.5">
          VERIFIED
        </text>
        <text x="70" y="86" textAnchor="middle" fill={theme.foilText} fontSize="12" fontWeight="800" fontFamily="monospace">
          {config.courseCode}
        </text>
        <text x="70" y="106" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="700">
          SAIGONDUALUOI
        </text>
      </g>

      {/* Bottom Metadata Strip + QR Verification Frame */}
      <line x1="78" y1="600" x2="1042" y2="600" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1" />

      <g transform="translate(78, 628)">
        <text x="0" y="16" fill="#94a3b8" fontSize="12" fontWeight="700" letterSpacing="1.2">
          ĐƠN VỊ CẤP PHÁT
        </text>
        <text x="0" y="42" fill="#ffffff" fontSize="18" fontWeight="800">
          saigondualuoi Academy
        </text>
        <text x="0" y="64" fill="#94a3b8" fontSize="11.5">
          Chứng nhận hoàn thành nội bộ dựa trên kết quả phòng thực hành, dự án &amp; bài thi.
        </text>
      </g>

      <g transform="translate(540, 628)">
        <text x="0" y="16" fill="#94a3b8" fontSize="12" fontWeight="700" letterSpacing="1.2">
          MÃ CHỨNG NHẬN &amp; NGÀY CẤP
        </text>
        <text x="0" y="42" fill={theme.foilText} fontSize="17" fontWeight="800" fontFamily="monospace">
          {config.certificateId}
        </text>
        <text x="0" y="64" fill="#cbd5e1" fontSize="13">
          Ngày cấp: {config.issuedDate} · Xác minh: /verify/[mã]
        </text>
      </g>

      {/* Vector QR Frame Mockup (Bottom Right) */}
      <g transform="translate(944, 616)">
        <rect width="94" height="94" rx="12" fill="#ffffff" />
        {/* Crisp stylized QR finder squares */}
        <rect x="10" y="10" width="22" height="22" rx="3" fill="#0f172a" />
        <rect x="15" y="15" width="12" height="12" rx="1.5" fill="#ffffff" />
        <rect x="18" y="18" width="6" height="6" fill="#0f172a" />

        <rect x="62" y="10" width="22" height="22" rx="3" fill="#0f172a" />
        <rect x="67" y="15" width="12" height="12" rx="1.5" fill="#ffffff" />
        <rect x="70" y="18" width="6" height="6" fill="#0f172a" />

        <rect x="10" y="62" width="22" height="22" rx="3" fill="#0f172a" />
        <rect x="15" y="67" width="12" height="12" rx="1.5" fill="#ffffff" />
        <rect x="18" y="70" width="6" height="6" fill="#0f172a" />

        {/* Matrix dots */}
        <rect x="40" y="14" width="6" height="6" fill="#0f172a" />
        <rect x="48" y="22" width="6" height="6" fill="#0f172a" />
        <rect x="40" y="38" width="14" height="14" rx="3" fill={theme.badgeBg} />
        <rect x="62" y="40" width="8" height="8" fill="#0f172a" />
        <rect x="74" y="48" width="8" height="8" fill="#0f172a" />
        <rect x="42" y="62" width="8" height="8" fill="#0f172a" />
        <rect x="56" y="66" width="10" height="10" fill="#0f172a" />
        <rect x="72" y="72" width="10" height="10" fill="#0f172a" />
        <rect x="14" y="42" width="8" height="8" fill="#0f172a" />
        <rect x="26" y="48" width="8" height="8" fill="#0f172a" />
      </g>

      {/* Honest Preview Watermark when specimen is not yet officially issued */}
      {config.isPreviewSpecimen ? (
        <g transform="translate(560, 396) rotate(-18)" opacity="0.22">
          <rect x="-330" y="-40" width="660" height="80" rx="16" fill="#000000" stroke={theme.accent1} strokeWidth="2.5" />
          <text
            x="0"
            y="10"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="26"
            fontWeight="900"
            letterSpacing="4"
          >
            MẪU XEM TRƯỚC · CHƯA CẤP CHÍNH THỨC
          </text>
        </g>
      ) : null}
    </svg>
  );
}

const SPECIMEN_GALLERY: readonly CertificateSpecimenConfig[] = [
  {
    tier: "foundation",
    tierLabel: "Cơ bản",
    editionName: "Emerald Circuit · Cơ bản",
    courseCode: "WEB1",
    courseTitle: "Làm Web Từ Trang Trắng (HTML5 & CSS)",
    recipientName: "Nguyễn Minh Quân",
    skills: ["Semantic HTML5", "Accessible Forms", "Responsive Grid", "WCAG 2.2 AA"],
    issuedDate: "Mẫu xem trước",
    certificateId: "SGDL-PREVIEW-WEB1",
    isPreviewSpecimen: true,
  },
  {
    tier: "advanced",
    tierLabel: "Nâng cao",
    editionName: "Cobalt Architect · Nâng cao",
    courseCode: "VAPT2",
    courseTitle: "Kiểm Thử Bảo Mật Web/API (OWASP ASVS)",
    recipientName: "Trần Đặng Thảo Nguyên",
    skills: ["Scope & Test IO", "OWASP A01 IDOR", "Auth & Session", "Server/RLS Patch"],
    issuedDate: "Mẫu xem trước",
    certificateId: "SGDL-PREVIEW-VAPT2",
    isPreviewSpecimen: true,
  },
  {
    tier: "pro",
    tierLabel: "PRO",
    editionName: "Obsidian Gold · PRO Mastery",
    courseCode: "DE3",
    courseTitle: "System Design & Kiến Trúc Chịu Tải Cao",
    recipientName: "Lê Hoàng Gia Bảo",
    skills: ["Distributed Cache", "Outbox & Queue", "Postgres RLS PRO", "SLO & Rollback"],
    issuedDate: "Mẫu xem trước",
    certificateId: "SGDL-PREVIEW-PRO",
    isPreviewSpecimen: true,
  },
  {
    tier: "cyber_ai",
    tierLabel: "Cyber & AI PRO",
    editionName: "Cyber Neon Shield · AI & SEC PRO",
    courseCode: "AI3",
    courseTitle: "AI Huấn Luyện Model, RAG & Phòng Thủ LLM",
    recipientName: "Phạm Đỗ Phương Uyên",
    skills: ["No Data Leakage", "Fine-tuning & LoRA", "OWASP LLM Guard", "F1 & Drift Eval"],
    issuedDate: "Mẫu xem trước",
    certificateId: "SGDL-PREVIEW-AISEC",
    isPreviewSpecimen: true,
  },
  {
    tier: "wifi_pro",
    tierLabel: "Wi-Fi PRO",
    editionName: "Cyber Radar Gold · Wireless Audit PRO",
    courseCode: "WIFI3",
    courseTitle: "An Ninh Mạng Không Dây & Kiểm Định Wi-Fi PRO",
    recipientName: "Vũ Hoàng Minh Triết",
    skills: ["Polkit Separation", "802.11w PMF Defense", "WPA3-SAE & 802.1X", "WIDS Rogue AP"],
    issuedDate: "Mẫu xem trước",
    certificateId: "SGDL-PREVIEW-WIFI",
    isPreviewSpecimen: true,
  },
];

export function CertificateShowcase({
  defaultRecipientName,
  compact = false,
}: {
  defaultRecipientName?: string;
  compact?: boolean;
}) {
  const [selectedIdx, setSelectedIdx] = React.useState(4);
  const [customName, setCustomName] = React.useState(defaultRecipientName ?? "");

  const current = SPECIMEN_GALLERY[selectedIdx] ?? SPECIMEN_GALLERY[0];
  const activeConfig: CertificateSpecimenConfig = {
    ...current,
    recipientName: customName.trim() || current.recipientName,
  };

  return (
    <section className="academy-glass-panel space-y-5 rounded-3xl border p-5 sm:p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex flex-col items-center gap-1">
          <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-300">
            <Award className="h-4 w-4" aria-hidden="true" />
            Chứng nhận hoàn thành nội bộ · saigondualuoi
          </p>
          <h2 className="text-lg font-extrabold sm:text-xl">
            Chứng nhận Cơ bản · Nâng cao · PRO · Cyber &amp; AI · Wi-Fi PRO
          </h2>
          <span className="academy-heading-bar" aria-hidden="true" />
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {SPECIMEN_GALLERY.map((item, idx) => (
            <button
              key={item.tier}
              type="button"
              aria-pressed={selectedIdx === idx}
              onClick={() => setSelectedIdx(idx)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                selectedIdx === idx
                  ? "border-cyan-600 bg-cyan-600 text-white"
                  : "bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {item.tierLabel}
            </button>
          ))}
        </div>
      </div>

      {!compact ? (
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-3 rounded-2xl border bg-muted/30 p-3 text-xs">
          <label htmlFor="cert-preview-name" className="font-semibold">
            Thử hiển thị tên tiếng Việt của bạn trên mẫu xem trước:
          </label>
          <input
            id="cert-preview-name"
            type="text"
            maxLength={46}
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Ví dụ: Đặng Nguyễn Hữu Đức"
            className="min-w-[220px] flex-1 rounded-xl border bg-background px-3 py-1.5 text-sm outline-none focus:border-cyan-500"
          />
        </div>
      ) : null}

      <div className="mx-auto max-w-4xl">
        <CertificateSvgArtwork config={activeConfig} />
      </div>

      <p className="mx-auto flex max-w-4xl items-start gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
        <span>
          Đây là <strong>mẫu thiết kế xem trước</strong> (có dấu chìm chưa cấp chính thức). Chứng
          nhận thật chỉ được hệ thống cấp sau khi hoàn thành 100% phòng bắt buộc, dự án độc lập (≥
          75/100) và kỳ thi chính thức (≥ 80/100, thực hành ≥ 42/60), hỗ trợ xuất PDF A4 và bật/tắt
          QR xác minh riêng tư tại <code>/verify/[mã]</code>.
        </span>
      </p>
    </section>
  );
}
