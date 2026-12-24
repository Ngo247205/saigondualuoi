"use client";

import * as React from "react";

/**
 * Custom crisp inline SVG illustrations for all 12 learning paths,
 * M1 room concept diagrams, and hero visual. Zero AI images, zero external URLs.
 */
export function PathIllustration({
  slug,
  className = "h-12 w-12",
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case "lam-web":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="10" width="56" height="44" rx="10" fill="#0d9488" fillOpacity="0.16" stroke="#0d9488" strokeWidth="2.5" />
          <line x1="4" y1="21" x2="60" y2="21" stroke="#0d9488" strokeWidth="2" />
          <circle cx="12" cy="15.5" r="2" fill="#f43f5e" />
          <circle cx="19" cy="15.5" r="2" fill="#f59e0b" />
          <circle cx="26" cy="15.5" r="2" fill="#10b981" />
          <path d="M23 32L16 38L23 44" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M41 32L48 38L41 44" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="35" y1="29" x2="29" y2="47" stroke="#14b8a6" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "lap-trinh-javascript":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="14" fill="#f59e0b" fillOpacity="0.18" stroke="#d97706" strokeWidth="2.5" />
          <path d="M35 14L20 35H32L29 50L44 29H32L35 14Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case "an-toan-thong-tin":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 6L54 15V31C54 45 44.5 54 32 58C19.5 54 10 45 10 31V15L32 6Z" fill="#10b981" fillOpacity="0.18" stroke="#059669" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="24" y="30" width="16" height="13" rx="3" fill="#10b981" />
          <path d="M27 30V25C27 22.2 29.2 20 32 20C34.8 20 37 22.2 37 25V30" stroke="#047857" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <circle cx="32" cy="36.5" r="2" fill="#ffffff" />
        </svg>
      );
    case "frontend":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="6" y="8" width="52" height="48" rx="12" fill="#6366f1" fillOpacity="0.15" stroke="#4f46e5" strokeWidth="2.5" />
          <rect x="13" y="16" width="16" height="32" rx="4" fill="#818cf8" fillOpacity="0.5" />
          <rect x="33" y="16" width="18" height="14" rx="4" fill="#6366f1" />
          <rect x="33" y="34" width="18" height="14" rx="4" fill="#a5b4fc" />
        </svg>
      );
    case "backend-va-api":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="10" width="44" height="14" rx="5" fill="#0ea5e9" fillOpacity="0.2" stroke="#0284c7" strokeWidth="2.5" />
          <rect x="10" y="28" width="44" height="14" rx="5" fill="#0ea5e9" fillOpacity="0.2" stroke="#0284c7" strokeWidth="2.5" />
          <rect x="10" y="46" width="44" height="10" rx="4" fill="#0284c7" fillOpacity="0.35" />
          <circle cx="18" cy="17" r="2.5" fill="#10b981" />
          <circle cx="18" cy="35" r="2.5" fill="#10b981" />
          <line x1="26" y1="17" x2="46" y2="17" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="26" y1="35" x2="46" y2="35" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "du-lieu-va-sql":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="16" rx="20" ry="7" fill="#14b8a6" fillOpacity="0.25" stroke="#0d9488" strokeWidth="2.5" />
          <path d="M12 16V46C12 49.8 21 53 32 53C43 53 52 49.8 52 46V16" fill="#14b8a6" fillOpacity="0.12" stroke="#0d9488" strokeWidth="2.5" />
          <path d="M12 31C12 34.8 21 38 32 38C43 38 52 34.8 52 31" fill="none" stroke="#0d9488" strokeWidth="2.5" />
        </svg>
      );
    case "python":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="8" y="8" width="48" height="48" rx="14" fill="#f59e0b" fillOpacity="0.15" stroke="#d97706" strokeWidth="2.5" />
          <rect x="17" y="34" width="7" height="14" rx="2" fill="#0ea5e9" />
          <rect x="28.5" y="24" width="7" height="24" rx="2" fill="#f59e0b" />
          <rect x="40" y="16" width="7" height="32" rx="2" fill="#10b981" />
        </svg>
      );
    case "cloud-va-devops":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M19 46H47C52.5 46 57 41.5 57 36C57 31 53.3 26.9 48.5 26.2C47 18.8 40.5 13 32.5 13C24.5 13 18 19.3 17.5 27.2C12 28 8 32.5 8 38C8 42.4 12.6 46 19 46Z" fill="#6366f1" fillOpacity="0.18" stroke="#4f46e5" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 36L31 41L40 31" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case "kiem-thu-phan-mem":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="8" width="44" height="48" rx="10" fill="#10b981" fillOpacity="0.15" stroke="#059669" strokeWidth="2.5" />
          <path d="M19 23L23 27L31 19" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="36" y1="23" x2="46" y2="23" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M19 39L23 43L31 35" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="36" y1="39" x2="46" y2="39" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "thuat-toan":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="32" y1="16" x2="16" y2="44" stroke="#0284c7" strokeWidth="2.5" />
          <line x1="32" y1="16" x2="48" y2="44" stroke="#0284c7" strokeWidth="2.5" />
          <line x1="16" y1="44" x2="48" y2="44" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="32" cy="16" r="8" fill="#0ea5e9" />
          <circle cx="16" cy="44" r="8" fill="#38bdf8" />
          <circle cx="48" cy="44" r="8" fill="#14b8a6" />
        </svg>
      );
    case "du-an-nghe-nghiep":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 8C42 15 47 27 45 41L32 50L19 41C17 27 22 15 32 8Z" fill="#6366f1" fillOpacity="0.2" stroke="#4f46e5" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="27" r="5" fill="#4f46e5" />
          <path d="M25 50L32 58L39 50" fill="#f59e0b" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="6" y="10" width="52" height="44" rx="10" fill="#0ea5e9" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" />
          <path d="M16 26L24 32L16 38" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="29" y1="38" x2="46" y2="38" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

/**
 * Compact visual concept diagram rendered at the top of each M1 room
 * so learners grasp the mental model in 3 seconds without reading dense paragraphs.
 */
export function RoomConceptVisual({ roomId }: { roomId: "WEB1-01" | "JS1-01" | "SEC1-01" }) {
  if (roomId === "WEB1-01") {
    return (
      <div className="rounded-2xl border bg-slate-950 p-4 text-slate-100">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-teal-300">
          Sơ đồ trực quan · Cấu trúc trang HTML
        </p>
        <svg viewBox="0 0 420 150" className="h-auto w-full" role="img" aria-label="Sơ đồ thẻ main chứa h1, p và liên kết a trỏ đến section có id">
          <rect x="8" y="8" width="404" height="134" rx="14" fill="#0f172a" stroke="#14b8a6" strokeWidth="2" />
          <text x="22" y="28" fill="#2dd4bf" fontSize="12" fontWeight="700" fontFamily="monospace">&lt;main&gt;</text>

          <rect x="24" y="38" width="165" height="28" rx="8" fill="#134e4a" stroke="#2dd4bf" strokeWidth="1.5" />
          <text x="36" y="56" fill="#f0fdfa" fontSize="11" fontWeight="700" fontFamily="monospace">&lt;h1&gt;Tên lớp&lt;/h1&gt;</text>

          <rect x="24" y="74" width="165" height="24" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
          <text x="36" y="90" fill="#cbd5e1" fontSize="11" fontFamily="monospace">&lt;p&gt;Giới thiệu&lt;/p&gt;</text>

          <rect x="24" y="105" width="165" height="26" rx="8" fill="#0284c7" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="34" y="122" fill="#7dd3fc" fontSize="11" fontWeight="700" fontFamily="monospace">&lt;a href=&quot;#lich&quot;&gt;</text>

          <path d="M192 118 C222 118, 212 72, 240 72" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="4 3" />
          <polygon points="242,72 234,67 234,77" fill="#38bdf8" />

          <rect x="246" y="42" width="150" height="86" rx="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="256" y="62" fill="#7dd3fc" fontSize="11" fontWeight="700" fontFamily="monospace">&lt;section id=&quot;lich&quot;&gt;</text>
          <text x="266" y="84" fill="#f8fafc" fontSize="11" fontFamily="monospace">&lt;h2&gt;Lịch học&lt;/h2&gt;</text>
          <text x="266" y="104" fill="#94a3b8" fontSize="10" fontFamily="monospace">&lt;p&gt;Thứ bảy, 9h&lt;/p&gt;</text>
        </svg>
      </div>
    );
  }

  if (roomId === "JS1-01") {
    return (
      <div className="rounded-2xl border bg-slate-950 p-4 text-slate-100">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Sơ đồ luồng hàm · remaining(total, done)
        </p>
        <svg viewBox="0 0 420 132" className="h-auto w-full" role="img" aria-label="Sơ đồ kiểm tra số nguyên an toàn không âm trước khi trừ và giới hạn về 0">
          <rect x="8" y="34" width="96" height="58" rx="12" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="56" y="58" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700" fontFamily="monospace">total, done</text>
          <text x="56" y="76" textAnchor="middle" fill="#94a3b8" fontSize="10">Đầu vào</text>

          <line x1="106" y1="63" x2="132" y2="63" stroke="#f59e0b" strokeWidth="2.2" />
          <polygon points="134,63 126,58 126,68" fill="#f59e0b" />

          <rect x="136" y="22" width="136" height="82" rx="12" fill="#78350f" fillOpacity="0.4" stroke="#f59e0b" strokeWidth="1.8" />
          <text x="204" y="45" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="700">Cổng kiểm tra</text>
          <text x="204" y="64" textAnchor="middle" fill="#fef3c7" fontSize="10" fontFamily="monospace">isSafeInteger</text>
          <text x="204" y="80" textAnchor="middle" fill="#fef3c7" fontSize="10" fontFamily="monospace">&amp;&amp; &gt;= 0</text>
          <text x="204" y="96" textAnchor="middle" fill="#fca5a5" fontSize="9.5">Sai → return null</text>

          <line x1="274" y1="63" x2="298" y2="63" stroke="#10b981" strokeWidth="2.2" />
          <polygon points="300,63 292,58 292,68" fill="#10b981" />

          <rect x="302" y="30" width="110" height="66" rx="12" fill="#064e3b" fillOpacity="0.55" stroke="#10b981" strokeWidth="1.8" />
          <text x="357" y="54" textAnchor="middle" fill="#a7f3d0" fontSize="10.5" fontWeight="700" fontFamily="monospace">Math.max(0,</text>
          <text x="357" y="70" textAnchor="middle" fill="#a7f3d0" fontSize="10.5" fontWeight="700" fontFamily="monospace">total - done)</text>
          <text x="357" y="86" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">Không âm</text>
        </svg>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-slate-950 p-4 text-slate-100">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
        Sơ đồ chuyển MFA an toàn · Không tự khóa tài khoản
      </p>
      <svg viewBox="0 0 420 132" className="h-auto w-full" role="img" aria-label="Sơ đồ chuyển xác minh từ điện thoại cũ D2 sang điện thoại mới D3 qua thử đăng nhập độc lập">
        <rect x="10" y="24" width="84" height="80" rx="12" fill="#064e3b" fillOpacity="0.45" stroke="#10b981" strokeWidth="1.8" />
        <text x="52" y="50" textAnchor="middle" fill="#ecfdf5" fontSize="11" fontWeight="700">D1 Laptop</text>
        <text x="52" y="68" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">Kiểm tra R1</text>
        <text x="52" y="84" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">Thêm F2</text>

        <line x1="96" y1="64" x2="132" y2="64" stroke="#2dd4bf" strokeWidth="2.2" />
        <polygon points="134,64 126,59 126,69" fill="#2dd4bf" />

        <rect x="136" y="24" width="114" height="80" rx="12" fill="#0c4a6e" fillOpacity="0.55" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="193" y="48" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="700">D3 Máy mới</text>
        <text x="193" y="66" textAnchor="middle" fill="#7dd3fc" fontSize="9.5">1. Xác minh F2</text>
        <text x="193" y="82" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontWeight="700">2. Đăng nhập thử</text>

        <line x1="252" y1="64" x2="288" y2="64" stroke="#f43f5e" strokeWidth="2.2" strokeDasharray="4 3" />
        <polygon points="290,64 282,59 282,69" fill="#f43f5e" />

        <rect x="292" y="24" width="118" height="80" rx="12" fill="#4c0519" fillOpacity="0.55" stroke="#fb7185" strokeWidth="1.8" />
        <text x="351" y="48" textAnchor="middle" fill="#ffe4e6" fontSize="11" fontWeight="700">D2 Máy cũ</text>
        <text x="351" y="66" textAnchor="middle" fill="#fda4af" fontSize="9.5">Sau khi F2 OK:</text>
        <text x="351" y="82" textAnchor="middle" fill="#fecdd3" fontSize="9.5">Gỡ F1 + Đăng xuất</text>
      </svg>
    </div>
  );
}

/**
 * Winding Duolingo x roadmap.sh visual map illustration for Hero & Auth Showcase.
 */
export function WindingRoadmapHeroSvg() {
  return (
    <svg
      viewBox="0 0 360 270"
      className="h-auto w-full max-w-[360px]"
      role="img"
      aria-label="Minh họa bản đồ lộ trình học CNTT từ HTML, JavaScript đến An toàn thông tin"
    >
      <defs>
        <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>

      {/* Winding S-curve path */}
      <path
        d="M72 48 C185 48, 278 60, 278 118 C278 172, 86 152, 86 214 C86 244, 190 248, 274 236"
        fill="none"
        stroke="url(#roadGrad)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray="1 14"
        opacity="0.85"
      />

      {/* Node 1: WEB1-01 */}
      <g transform="translate(30, 18)">
        <rect width="128" height="54" rx="16" fill="#0d9488" />
        <rect y="0" width="128" height="48" rx="16" fill="#14b8a6" />
        <circle cx="24" cy="24" r="13" fill="#042f2e" fillOpacity="0.28" />
        <text x="24" y="28" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" fontFamily="monospace">&lt;/&gt;</text>
        <text x="45" y="22" fill="#ffffff" fontSize="11.5" fontWeight="800">WEB1-01</text>
        <text x="45" y="37" fill="#ccfbf1" fontSize="9.5">HTML ngữ nghĩa</text>
      </g>

      {/* Node 2: JS1-01 */}
      <g transform="translate(200, 92)">
        <rect width="134" height="54" rx="16" fill="#b45309" />
        <rect y="0" width="134" height="48" rx="16" fill="#f59e0b" />
        <circle cx="24" cy="24" r="13" fill="#451a03" fillOpacity="0.25" />
        <text x="24" y="28" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" fontFamily="monospace">JS</text>
        <text x="45" y="22" fill="#0f172a" fontSize="11.5" fontWeight="800">JS1-01</text>
        <text x="45" y="37" fill="#451a03" fontSize="9.5">Hàm &amp; ca biên</text>
      </g>

      {/* Node 3: SEC1-01 */}
      <g transform="translate(26, 184)">
        <rect width="144" height="54" rx="16" fill="#047857" />
        <rect y="0" width="144" height="48" rx="16" fill="#10b981" />
        <circle cx="24" cy="24" r="13" fill="#022c22" fillOpacity="0.28" />
        <text x="24" y="28" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800">2FA</text>
        <text x="45" y="22" fill="#ffffff" fontSize="11.5" fontWeight="800">SEC1-01</text>
        <text x="45" y="37" fill="#d1fae5" fontSize="9.5">Phòng thủ MFA</text>
      </g>

      {/* Trophy Milestone */}
      <g transform="translate(238, 206)">
        <rect width="98" height="44" rx="14" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
        <text x="49" y="20" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="800">M3 · M4</text>
        <text x="49" y="34" textAnchor="middle" fill="#cbd5e1" fontSize="9">48 phòng &amp; Thi</text>
      </g>
    </svg>
  );
}
