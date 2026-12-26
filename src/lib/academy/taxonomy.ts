import {
  LEARNING_COURSES,
  ROOM_PLANS,
  getCourseByCode,
  getCourseSkills,
  normalizeVietnamese,
  expandQueryTerms,
} from "./curriculum";
import type { CourseLevel, LearningCourseSpec } from "./types";

export type FacultyId =
  | "web"
  | "cybersecurity"
  | "programming"
  | "data-ai"
  | "systems"
  | "game"
  | "english-it"
  | "marketing-ads"
  | "creative-media";

export type CompetencyTier = 0 | 1 | 2 | 3 | 4;

export interface TierMeta {
  tier: CompetencyTier;
  code: string;
  labelVi: string;
  labelEn: string;
  descriptionVi: string;
  descriptionEn: string;
  passThreshold: number;
}

export const COMPETENCY_TIERS: readonly TierMeta[] = [
  {
    tier: 0,
    code: "Cấp 0",
    labelVi: "Nhập môn (Hướng dẫn đầy đủ)",
    labelEn: "Tier 0 · Guided Onboarding",
    descriptionVi: "Làm quen công cụ, cú pháp nền và thói quen an toàn với hướng dẫn từng bước.",
    descriptionEn: "Guided step-by-step introduction with safe habits from day one.",
    passThreshold: 70,
  },
  {
    tier: 1,
    code: "Cấp 1",
    labelVi: "Thực hành theo mẫu",
    labelEn: "Tier 1 · Pattern Guided",
    descriptionVi: "Áp dụng mẫu chuẩn vào bài toán rõ ràng, kiểm tra bằng tiêu chí đo được.",
    descriptionEn: "Apply proven templates to structured specifications with measurable checks.",
    passThreshold: 75,
  },
  {
    tier: 2,
    code: "Cấp 2",
    labelVi: "Tự xây theo yêu cầu",
    labelEn: "Tier 2 · Independent Spec",
    descriptionVi: "Tự thiết kế, cài đặt và viết kiểm thử biên độc lập theo đặc tả đầu ra.",
    descriptionEn: "Independently build and test edge cases against formal requirements.",
    passThreshold: 80,
  },
  {
    tier: 3,
    code: "Cấp 3",
    labelVi: "Xử lý tình huống nhiễu",
    labelEn: "Tier 3 · Noisy Real-World Incident",
    descriptionVi: "Điều tra dữ liệu nhiễu, đối chiếu log, cân nhắc đánh đổi và xác minh định lượng.",
    descriptionEn: "Investigate noisy telemetry, reconcile evidence, and validate quantitative outcomes.",
    passThreshold: 80,
  },
  {
    tier: 4,
    code: "Cấp 4",
    labelVi: "Đồ án độc lập & Bảo vệ quyết định",
    labelEn: "Tier 4 · Independent Capstone & Defense",
    descriptionVi: "Tích hợp đa lớp, lập kế hoạch vận hành/phục hồi và bảo vệ lựa chọn kiến trúc.",
    descriptionEn: "End-to-end architecture, operational handover, and decision defense.",
    passThreshold: 85,
  },
] as const;

export interface MajorSpec {
  id: string;
  facultyId: FacultyId;
  order: number;
  code: string;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
}

export interface FacultySpec {
  id: FacultyId;
  order: number;
  slug: string;
  titleVi: string;
  titleEn: string;
  shortTitle: string;
  descriptionVi: string;
  descriptionEn: string;
  colorHex: string;
  badgeClass: string;
  majors: MajorSpec[];
  /** Non-duplicated studio tool links (e.g. Video Studio inside Creative Media). */
  studioLinks?: { labelVi: string; labelEn: string; href: string; descVi: string }[];
}

export const ACADEMY_FACULTIES: readonly FacultySpec[] = [
  {
    id: "web",
    order: 1,
    slug: "khoa-web",
    titleVi: "Khoa Công nghệ Web",
    titleEn: "Faculty of Web Engineering",
    shortTitle: "Công nghệ Web",
    descriptionVi:
      "Lộ trình 7 lớp W0 → W6 từ Internet/HTTP, HTML/CSS tiếp cận, JS/TS, Backend/SQL, nhận diện sự cố trên dữ liệu giả lập đến bảo mật hồi quy và triển khai.",
    descriptionEn:
      "Structured W0 → W6 progression covering HTTP, accessible HTML/CSS, JS/TS, APIs/SQL, defensive incident analysis, security regression, and production operations.",
    colorHex: "#0d9488",
    badgeClass: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
    majors: [
      {
        id: "web-w1",
        facultyId: "web",
        order: 1,
        code: "W0–W1",
        titleVi: "W0–W1 · Internet, HTML/CSS, Responsive & Accessibility",
        titleEn: "W0–W1 · Web Foundations, HTML/CSS & Accessibility",
        summaryVi: "HTTP/trình duyệt, HTML ngữ nghĩa, CSS responsive 360–1920px, WCAG 2.2 và thói quen an toàn từ đầu.",
        summaryEn: "Browser tools, semantic HTML, responsive CSS, WCAG 2.2 accessibility, and safe coding habits.",
      },
      {
        id: "web-w2",
        facultyId: "web",
        order: 2,
        code: "W2",
        titleVi: "W2 · JavaScript/TypeScript, Frontend & Di động",
        titleEn: "W2 · JavaScript/TypeScript, Frontend & Mobile",
        summaryVi: "Hàm thuần, DOM, trạng thái, form an toàn, React/Next.js và giao diện di động mượt.",
        summaryEn: "Pure functions, DOM, state, forms, React/Next.js, and responsive mobile UIs.",
      },
      {
        id: "web-w3",
        facultyId: "web",
        order: 3,
        code: "W3",
        titleVi: "W3 · Backend, API, SQL & Phân quyền",
        titleEn: "W3 · Backend, API, SQL & Access Control",
        summaryVi: "Node.js REST API, kiểm tra đầu vào, giao dịch PostgreSQL và phân quyền tại server.",
        summaryEn: "Server-side APIs, strict validation, PostgreSQL transactions, and authorization.",
      },
      {
        id: "web-w4",
        facultyId: "web",
        order: 4,
        code: "W4",
        titleVi: "W4 · Nhận diện sự cố & Tác động tấn công Web (Giả lập)",
        titleEn: "W4 · Web Incident Detection & Impact Analysis (Simulated)",
        summaryVi: "Đối chiếu log giả lập dựng sẵn (HTTP 200/403, IDOR theo Scope), không khai thác hay quét hệ thống thật.",
        summaryEn: "Analyze pre-built simulated traces and authorization matrices strictly defensively.",
      },
      {
        id: "web-w5",
        facultyId: "web",
        order: 5,
        code: "W5",
        titleVi: "W5 · Bảo mật Web, Sửa cấu hình & Kiểm thử hồi quy",
        titleEn: "W5 · Web Security Hardening & Regression QA",
        summaryVi: "OWASP ASVS, vá quyền server/RLS, kiểm thử đơn vị/E2E và ngăn tái diễn lỗi.",
        summaryEn: "OWASP ASVS controls, server/RLS fixes, unit/E2E regression testing.",
      },
      {
        id: "web-w6",
        facultyId: "web",
        order: 6,
        code: "W6",
        titleVi: "W6 · Triển khai, Quan sát & Đồ án Web tổng hợp",
        titleEn: "W6 · Deployment, Observability & Web Capstones",
        summaryVi: "Đặc tả, ghép giao diện–API–DB, quan sát vận hành và bảo vệ quyết định kỹ thuật.",
        summaryEn: "End-to-end integration, operational monitoring, and technical defense.",
      },
    ],
  },
  {
    id: "cybersecurity",
    order: 2,
    slug: "khoa-an-ninh-mang",
    titleVi: "Khoa An ninh mạng (Phòng thủ)",
    titleEn: "Faculty of Defensive Cybersecurity",
    shortTitle: "An ninh mạng",
    descriptionVi:
      "8 chuyên ngành phòng thủ thực chiến ánh xạ đủ 20 lab tình huống, 36 phòng SEC và bộ kiểm định không dây Wi-Fi PRO — dùng tiên quyết chung với Khoa Web, không lặp khóa.",
    descriptionEn:
      "Eight defensive security majors mapping all 20 incident labs, 36 SEC rooms, and Wi-Fi PRO defense with shared web prerequisites.",
    colorHex: "#0891b2",
    badgeClass: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    majors: [
      {
        id: "sec-os-net",
        facultyId: "cybersecurity",
        order: 1,
        code: "SEC-NET",
        titleVi: "Nền tảng OS, Mạng & Không dây Wi-Fi PRO",
        titleEn: "OS, Network & Wireless Security PRO",
        summaryVi: "Vệ sinh tài khoản MFA, máy chủ Linux phục hồi, kiểm định 802.11 thụ động, Polkit, PMF và WPA3-SAE.",
        summaryEn: "Account hygiene, Linux server recovery, passive 802.11 auditing, Polkit, PMF & WPA3-SAE.",
      },
      {
        id: "sec-iam",
        facultyId: "cybersecurity",
        order: 2,
        code: "SEC-IAM",
        titleVi: "Quản lý Danh tính & Quyền (IAM / Session)",
        titleEn: "Identity, Access & Session Lifecycle",
        summaryVi: "Quyền tạm thời theo lớp/thời hạn, luân chuyển định danh phiên và kiểm tra thu hồi.",
        summaryEn: "Time-bound least-privilege grants, session renewal, and server-side revocation.",
      },
      {
        id: "sec-appsec",
        facultyId: "cybersecurity",
        order: 3,
        code: "SEC-APP",
        titleVi: "Bảo mật Ứng dụng (AppSec & Trình duyệt)",
        titleEn: "Application & Browser Security",
        summaryVi: "Ranh giới tin cậy, tiếp nhận tệp an toàn (quarantine), chính sách CSP/Headers.",
        summaryEn: "Trust boundaries, safe file intake & quarantine, CSP & HTTP security headers.",
      },
      {
        id: "sec-data",
        facultyId: "cybersecurity",
        order: 4,
        code: "SEC-DATA",
        titleVi: "Bảo vệ Dữ liệu, Log & Bí mật dịch vụ",
        titleEn: "Data Protection, Privacy Logs & Secrets",
        summaryVi: "Ẩn bí mật khỏi log, xoay khóa riêng từng dịch vụ, tách quyền đọc/ghi cơ sở dữ liệu.",
        summaryEn: "Privacy-aware logging, per-service secret rotation, and database role isolation.",
      },
      {
        id: "sec-cloud",
        facultyId: "cybersecurity",
        order: 5,
        code: "SEC-CLOUD",
        titleVi: "Cloud, Container & Kiểm soát quá tải",
        titleEn: "Cloud, Container & Overload Control",
        summaryVi: "Giới hạn hàng đợi/hạn mức, cô lập container non-root và Kubernetes RBAC theo namespace.",
        summaryEn: "Queue bounds, non-root container isolation, and namespace-scoped Kubernetes RBAC.",
      },
      {
        id: "sec-devsecops",
        facultyId: "cybersecurity",
        order: 6,
        code: "SEC-CI",
        titleVi: "DevSecOps & Chuỗi cung ứng bản dựng",
        titleEn: "DevSecOps & Build Provenance",
        summaryVi: "Tách quyền GitHub Actions test/release, ghim commit và đối chiếu nguồn gốc SLSA.",
        summaryEn: "Least-privilege CI/CD tokens, pinned actions, and SLSA build provenance.",
      },
      {
        id: "sec-soc",
        facultyId: "cybersecurity",
        order: 7,
        code: "SEC-SOC",
        titleVi: "Giám sát SOC & Truy vết phân tán",
        titleEn: "SOC Triage & Distributed Tracing",
        summaryVi: "Ghép Trace ID không nhầm cùng giây, đo p95/p99 đuôi phân bố và tối ưu Precision/Recall.",
        summaryEn: "Trace correlation, tail latency p95/p99 monitoring, and alert quality triage.",
      },
      {
        id: "sec-ir-recovery",
        facultyId: "cybersecurity",
        order: 8,
        code: "SEC-IR",
        titleVi: "Ứng phó sự cố, Phục hồi & Quản trị rủi ro",
        titleEn: "Incident Response, Recovery & Governance",
        summaryVi: "Điều phối sự cố NIST SP 800-61, diễn tập RPO/RTO, phân tích không đổ lỗi và quản trị rủi ro.",
        summaryEn: "NIST incident command, RPO/RTO backup drills, blameless postmortems, and risk governance.",
      },
    ],
  },
  {
    id: "programming",
    order: 3,
    slug: "khoa-lap-trinh",
    titleVi: "Khoa Lập trình nền tảng",
    titleEn: "Faculty of Core Programming",
    shortTitle: "Lập trình nền tảng",
    descriptionVi:
      "Tư duy thuật toán, cấu trúc dữ liệu, lập trình Python tự động hóa và kiểm thử tái lập.",
    descriptionEn:
      "Algorithmic thinking, data structures, Python scripting, and reproducible testing.",
    colorHex: "#d97706",
    badgeClass: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
    majors: [
      {
        id: "prog-python",
        facultyId: "programming",
        order: 1,
        code: "PRG-PY",
        titleVi: "Lập trình Python & Xử lý dữ liệu",
        titleEn: "Python & Data Scripting",
        summaryVi: "Cú pháp nền, làm sạch CSV/JSON, Pytest và pipeline thống kê tái lập.",
        summaryEn: "Core syntax, CSV/JSON cleaning, pytest suites, and reproducible scripts.",
      },
      {
        id: "prog-algo",
        facultyId: "programming",
        order: 2,
        code: "PRG-ALG",
        titleVi: "Cấu trúc dữ liệu & Thuật toán",
        titleEn: "Algorithms & Data Structures",
        summaryVi: "Big-O, tìm kiếm, cây/đồ thị, kiểm tra chu trình DAG và quy hoạch động.",
        summaryEn: "Complexity analysis, search, trees/graphs, DAG validation, and optimization.",
      },
    ],
  },
  {
    id: "data-ai",
    order: 4,
    slug: "khoa-du-lieu-ai",
    titleVi: "Khoa Dữ liệu & AI",
    titleEn: "Faculty of Data & AI",
    shortTitle: "Dữ liệu & AI",
    descriptionVi:
      "SQL/PostgreSQL chuyên sâu, kỹ thuật dữ liệu & System Design chịu tải cao, và huấn luyện/đánh giá model AI chống rò rỉ dữ liệu.",
    descriptionEn:
      "PostgreSQL & RLS, scalable Data Engineering & System Design, and leak-free ML/LLM evaluation.",
    colorHex: "#e11d48",
    badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    majors: [
      {
        id: "data-sql",
        facultyId: "data-ai",
        order: 1,
        code: "DAT-SQL",
        titleVi: "Cơ sở dữ liệu & SQL / PostgreSQL",
        titleEn: "Databases & PostgreSQL",
        summaryVi: "Thiết kế bảng, chuẩn hóa, Index, giao dịch ACID, RLS và sao lưu phục hồi.",
        summaryEn: "Relational modeling, indexes, transactions, Row Level Security, and recovery.",
      },
      {
        id: "data-eng",
        facultyId: "data-ai",
        order: 2,
        code: "DAT-SYS",
        titleVi: "Kỹ thuật Dữ liệu & System Design PRO",
        titleEn: "Data Engineering & System Design",
        summaryVi: "ETL/ELT, Data Warehouse, phân vùng, bộ nhớ đệm, hàng đợi và quan sát hệ thống.",
        summaryEn: "ETL/ELT pipelines, warehousing, caching, queues, and high-load system design.",
      },
      {
        id: "data-ai-ml",
        facultyId: "data-ai",
        order: 3,
        code: "DAT-AI",
        titleVi: "AI & Huấn luyện Model (ML / LLMOps)",
        titleEn: "AI Training & LLMOps",
        summaryVi: "Chống Data Leakage, đánh giá F1/Recall trên dữ liệu lệch, Fine-tuning và RAG an toàn.",
        summaryEn: "Leak-free Train/Val/Test pipelines, F1/Precision/Recall evaluation, and safe RAG.",
      },
    ],
  },
  {
    id: "systems",
    order: 5,
    slug: "khoa-he-thong",
    titleVi: "Khoa Hệ thống & Hạ tầng",
    titleEn: "Faculty of Systems & Cloud Infrastructure",
    shortTitle: "Hệ thống & Cloud",
    descriptionVi:
      "Nền tảng máy tính, hệ điều hành Linux, Terminal/Git, mạng HTTP/DNS/TLS, Container CI/CD và độ tin cậy SRE.",
    descriptionEn:
      "Computer fundamentals, Linux & Git, HTTP/DNS/TLS networking, CI/CD containers, and SRE rollbacks.",
    colorHex: "#4f46e5",
    badgeClass: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
    majors: [
      {
        id: "sys-it",
        facultyId: "systems",
        order: 1,
        code: "SYS-IT",
        titleVi: "Nền tảng Máy tính, OS, Git & Mạng (W0 chung)",
        titleEn: "IT, OS, Git & Networking Foundations",
        summaryVi: "Cấu trúc thư mục, sao lưu, dòng lệnh Linux, quyền tệp và đường đi gói tin HTTP/TLS.",
        summaryEn: "Filesystems, CLI permissions, Git history, and DNS/HTTP/TLS diagnostics.",
      },
      {
        id: "sys-ops",
        facultyId: "systems",
        order: 2,
        code: "SYS-OPS",
        titleVi: "Cloud, DevOps & Độ tin cậy SRE",
        titleEn: "Cloud, DevOps & SRE Reliability",
        summaryVi: "Build pipeline, Docker, quản lý bí mật, SLI/SLO, canary và diễn tập rollback.",
        summaryEn: "Linux services, containers, CI secrets, SLI/SLO observability, and canary rollbacks.",
      },
    ],
  },
  {
    id: "game",
    order: 6,
    slug: "khoa-game",
    titleVi: "Khoa Phát triển Game",
    titleEn: "Faculty of Game Engineering",
    shortTitle: "Phát triển Game",
    descriptionVi:
      "Lộ trình chuyên biệt cho lập trình game: vòng lặp game (delta-time) → vật lý & chuyển động → va chạm AABB → tối ưu 30/60/120 FPS.",
    descriptionEn:
      "Dedicated game development track from game loops and delta-time physics to AABB collision detection and frame-rate independence.",
    colorHex: "#7c3aed",
    badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    majors: [
      {
        id: "game-2d",
        facultyId: "game",
        order: 1,
        code: "GAM-2D",
        titleVi: "Vòng lặp Game, Vật lý, Va chạm & Tối ưu FPS",
        titleEn: "Game Loops, Physics, Collisions & FPS Optimization",
        summaryVi: "Mô phỏng chuyển động theo delta-time 30/60/120 FPS, kiểm chồng diện tích vs chạm cạnh và lệch trục.",
        summaryEn: "30/60/120 FPS delta-time motion, area overlap vs edge touch, and Godot 4 Area2D workflows.",
      },
    ],
  },
  {
    id: "english-it",
    order: 7,
    slug: "khoa-tieng-anh-cntt",
    titleVi: "Khoa Tiếng Anh CNTT",
    titleEn: "Faculty of Technical English for IT",
    shortTitle: "Tiếng Anh CNTT",
    descriptionVi:
      "Lộ trình chuyên biệt cho giao tiếp kỹ thuật: từ vựng hệ thống → tách sự kiện khỏi suy đoán → viết ticket & đọc báo cáo ca trực 50 từ.",
    descriptionEn:
      "Dedicated IT communication track from technical vocabulary to blameless tickets and concise 50-word incident updates.",
    colorHex: "#ea580c",
    badgeClass: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    majors: [
      {
        id: "eng-ops",
        facultyId: "english-it",
        order: 1,
        code: "ENG-IT",
        titleVi: "Từ vựng CNTT → Viết Ticket → Báo cáo ca trực",
        titleEn: "IT Vocabulary → Tickets → On-Call Reports",
        summaryVi: "Dùng động từ chủ động, mốc thời gian xác minh và luyện đọc chuẩn báo cáo trực ca.",
        summaryEn: "Active voice, timestamped evidence, separating facts from assumptions, and spoken updates.",
      },
    ],
  },
  {
    id: "marketing-ads",
    order: 8,
    slug: "khoa-marketing-ads",
    titleVi: "Khoa Marketing & Đo lường Ads",
    titleEn: "Faculty of Performance Marketing & Measurement",
    shortTitle: "Marketing / Ads",
    descriptionVi:
      "Lộ trình phân tích hiệu quả quảng cáo bằng dữ liệu giả lập: mục tiêu → đo lường phễu → ngân sách & CPA hòa vốn → A/B testing → phân tích sai lệch cỡ mẫu.",
    descriptionEn:
      "Evidence-based marketing track using synthetic datasets: objectives, funnel math, break-even CPA, A/B testing, and sample-size caveats.",
    colorHex: "#65a30d",
    badgeClass: "bg-lime-500/15 text-lime-800 dark:text-lime-300",
    majors: [
      {
        id: "ads-perf",
        facultyId: "marketing-ads",
        order: 1,
        code: "MKT-ADS",
        titleVi: "Mục tiêu, Đo lường, Ngân sách, A/B & Sai lệch",
        titleEn: "Objectives, Measurement, Budget, A/B & Bias Analysis",
        summaryVi: "Khử trùng đơn hàng theo mã, so CTR vs CPA trái chiều, tính hòa vốn và ROAS tách biệt lợi nhuận.",
        summaryEn: "Deduplicating orders, contrasting CTR vs CPA, break-even margin math, and A/B test limits.",
      },
    ],
  },
  {
    id: "creative-media",
    order: 9,
    slug: "khoa-sang-tao-media",
    titleVi: "Khoa Sáng tạo Media",
    titleEn: "Faculty of Creative Media & Digital Production",
    shortTitle: "Sáng tạo Media",
    descriptionVi:
      "Thực hành sản xuất video ngắn 9:16, biên tập timeline, phụ đề tiếng Việt, sơ đồ trực quan và âm thanh sạch bằng bộ công cụ tích hợp.",
    descriptionEn:
      "Hands-on digital production covering vertical video editing, captions, diagrams, slides, and local voice cleanup.",
    colorHex: "#0284c7",
    badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    majors: [
      {
        id: "media-video",
        facultyId: "creative-media",
        order: 1,
        code: "MED-VID",
        titleVi: "Dựng Video, Phụ đề & Trình bày Sản phẩm Số",
        titleEn: "Video Editing, Captions & Digital Storytelling",
        summaryVi: "Dựng bài giải thích 15 giây từ 3 cảnh trên Video Studio, kiểm tỷ lệ, phụ đề không tràn và đồng bộ tiếng.",
        summaryEn: "Build a 15s 3-scene explainer in Video Studio verifying aspect ratio, safe captions, and A/V sync.",
      },
    ],
    studioLinks: [
      {
        labelVi: "Video Studio (Dựng & Xuất MP4)",
        labelEn: "Video Studio (Real MP4/WebM Export)",
        href: "/video-studio",
        descVi: "Thực hành bài Lab Media 15 giây 3 cảnh và xuất thành sản phẩm cá nhân.",
      },
      {
        labelVi: "Slide & Word Studio",
        labelEn: "Slide & Word Studio",
        href: "/studio",
        descVi: "Soạn báo cáo đồ án và slide bảo vệ kỹ thuật xuất PPTX/DOCX.",
      },
      {
        labelVi: "Diagram Design",
        labelEn: "Diagram Design",
        href: "/studio/diagram",
        descVi: "Biến văn bản quy trình thành sơ đồ SVG/PNG sắc nét.",
      },
      {
        labelVi: "VoiceStudio Cục bộ",
        labelEn: "Local VoiceStudio",
        href: "/music/voice",
        descVi: "Đọc thử kịch bản và lọc ồn giọng nói trực tiếp trên trình duyệt.",
      },
    ],
  },
] as const;

export interface CourseTaxonomyRecord {
  courseCode: string;
  facultyId: FacultyId;
  majorId: string;
  tier: CompetencyTier;
  language: "vi" | "vi-en";
  secondaryTags: string[];
  crossLinks: string[];
  chapterTitle: string;
  entryRequirementVi: string;
  passCriteriaVi: string;
  capstoneBriefVi: string;
}

const COURSE_PLACEMENT: Record<
  string,
  {
    facultyId: FacultyId;
    majorId: string;
    tier: CompetencyTier;
    language?: "vi" | "vi-en";
    secondaryTags: string[];
    crossLinks: string[];
    chapterTitle: string;
    entryRequirementVi: string;
    passCriteriaVi: string;
  }
> = {
  // --- SYSTEMS (6) ---
  IT1: {
    facultyId: "systems",
    majorId: "sys-it",
    tier: 0,
    secondaryTags: ["W0", "nhập môn", "sao lưu"],
    crossLinks: ["WEB1", "SEC1"],
    chapterTitle: "Chương 1 · Cấu trúc tệp, hệ điều hành & sao lưu an toàn",
    entryRequirementVi: "Không yêu cầu kiến thức trước — dành cho người mới hoàn toàn.",
    passCriteriaVi: "Hoàn thành sơ đồ thư mục và khôi phục đúng tệp mẫu (≥ 70/100).",
  },
  IT2: {
    facultyId: "systems",
    majorId: "sys-it",
    tier: 1,
    secondaryTags: ["CLI", "Git", "Linux"],
    crossLinks: ["OPS1", "JS1"],
    chapterTitle: "Chương 2 · Dòng lệnh, phân quyền tệp & lịch sử Git",
    entryRequirementVi: "Nắm thao tác máy tính cơ bản (IT1).",
    passCriteriaVi: "Đạt các bài kiểm quyền tệp và lịch sử commit sạch (≥ 75/100).",
  },
  IT3: {
    facultyId: "systems",
    majorId: "sys-it",
    tier: 2,
    secondaryTags: ["W0", "HTTP", "DNS", "TLS"],
    crossLinks: ["WEB1", "BE1", "SEC1"],
    chapterTitle: "Chương 3 · Đường đi gói tin DNS, HTTP, TLS & chẩn đoán mạng",
    entryRequirementVi: "Đã làm quen Terminal (IT2).",
    passCriteriaVi: "Giải thích đúng đường đi yêu cầu và đọc mã trạng thái HTTP/TLS (≥ 80/100).",
  },
  OPS1: {
    facultyId: "systems",
    majorId: "sys-ops",
    tier: 1,
    secondaryTags: ["Linux", "Build", "Env"],
    crossLinks: ["IT2", "LAB19"],
    chapterTitle: "Chương 1 · Dịch vụ Linux, biến môi trường & quy trình Build",
    entryRequirementVi: "Biết dùng Terminal & Git (IT2).",
    passCriteriaVi: "Cấu hình môi trường không lộ bí mật và build tái lập được (≥ 75/100).",
  },
  OPS2: {
    facultyId: "systems",
    majorId: "sys-ops",
    tier: 2,
    secondaryTags: ["Docker", "CI/CD", "Secrets"],
    crossLinks: ["LAB28", "LAB30", "LAB25"],
    chapterTitle: "Chương 2 · Container hóa, CI tự động & tách bí mật",
    entryRequirementVi: "Hoàn thành OPS1.",
    passCriteriaVi: "Container chạy non-root và CI tách quyền kiểm thử/phát hành (≥ 80/100).",
  },
  OPS3: {
    facultyId: "systems",
    majorId: "sys-ops",
    tier: 4,
    secondaryTags: ["SRE", "Rollback", "SLO"],
    crossLinks: ["LAB19", "LAB35", "LAB36"],
    chapterTitle: "Chương 3 · Giám sát SLI/SLO, phát hành Canary & diễn tập Rollback",
    entryRequirementVi: "Hoàn thành OPS2.",
    passCriteriaVi: "Đạt kịch bản phục hồi với lỗi < 1% và đủ biên bản bàn giao (≥ 85/100).",
  },

  // --- WEB FACULTY W0..W6 (25) ---
  WEB1: {
    facultyId: "web",
    majorId: "web-w1",
    tier: 0,
    secondaryTags: ["W0", "W1", "HTML5", "CSS", "Accessibility"],
    crossLinks: ["IT3", "JS1", "SEC1"],
    chapterTitle: "Lớp W1 · HTML ngữ nghĩa, biểu mẫu bàn phím & CSS responsive",
    entryRequirementVi: "Không yêu cầu kiến thức lập trình trước.",
    passCriteriaVi: "Đạt 100/100 tiêu chí ngữ nghĩa, neo nội bộ và an toàn DOM (không script tiêm).",
  },
  WEB2: {
    facultyId: "web",
    majorId: "web-w1",
    tier: 1,
    secondaryTags: ["W1", "Grid", "Flexbox", "WCAG 2.2"],
    crossLinks: ["WEB1", "FE1"],
    chapterTitle: "Lớp W1 · Hệ thống bố cục Grid/Flexbox, Dark Mode & WCAG 2.2",
    entryRequirementVi: "Hoàn thành WEB1.",
    passCriteriaVi: "Không tràn ngang trên 360/768/1366px, focus rõ và đủ tương phản AA (≥ 75/100).",
  },
  WEB3: {
    facultyId: "web",
    majorId: "web-w1",
    tier: 2,
    secondaryTags: ["W1", "Performance", "Responsive"],
    crossLinks: ["FE3", "QA3"],
    chapterTitle: "Lớp W1 · Ảnh responsive, tối ưu tải trang & kiểm thử đa thiết bị",
    entryRequirementVi: "Hoàn thành WEB2.",
    passCriteriaVi: "Đạt báo cáo đo trước/sau trên 5 khung màn hình (≥ 80/100).",
  },
  JS1: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 0,
    secondaryTags: ["W2", "JavaScript", "Pure Function", "Edge Case"],
    crossLinks: ["WEB1", "ALG1", "QA1"],
    chapterTitle: "Lớp W2 · Hàm thuần JavaScript, xử lý đầu vào bẩn & ca biên",
    entryRequirementVi: "Biết dùng trình duyệt; không cần kinh nghiệm code trước.",
    passCriteriaVi: "Qua toàn bộ ca công khai, ca ẩn chống hardcode và viết được ca kiểm thử tự chọn.",
  },
  JS2: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 1,
    secondaryTags: ["W2", "DOM", "Async", "Form"],
    crossLinks: ["FE1", "BE1"],
    chapterTitle: "Lớp W2 · DOM an toàn, sự kiện, biểu mẫu & bất đồng bộ",
    entryRequirementVi: "Hoàn thành JS1.",
    passCriteriaVi: "Xử lý đủ trạng thái tải/lỗi/hủy và không dùng innerHTML không an toàn (≥ 75/100).",
  },
  JS3: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 2,
    secondaryTags: ["W2", "TypeScript", "Zod", "Testing"],
    crossLinks: ["FE2", "BE2"],
    chapterTitle: "Lớp W2 · TypeScript nghiêm ngặt, Generics & xác thực runtime",
    entryRequirementVi: "Hoàn thành JS2.",
    passCriteriaVi: "Không lỗi `tsc --noEmit`, đủ schema kiểm đầu vào và test đơn vị (≥ 80/100).",
  },
  FE1: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 1,
    secondaryTags: ["W2", "React", "State", "Form"],
    crossLinks: ["WEB1", "JS1"],
    chapterTitle: "Lớp W2 · Thành phần React, Props, State & Form tìm kiếm",
    entryRequirementVi: "Hoàn thành WEB1 và JS1.",
    passCriteriaVi: "Quản lý trạng thái đồng bộ URL và không tạo lỗi render (≥ 75/100).",
  },
  FE2: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 2,
    secondaryTags: ["W2", "Next.js", "SSR", "Auth"],
    crossLinks: ["BE1", "LAB21"],
    chapterTitle: "Lớp W2 · Next.js App Router, Server/Client boundary & Phiên",
    entryRequirementVi: "Hoàn thành FE1.",
    passCriteriaVi: "Không lộ dữ liệu server vào client bundle, kiểm phiên đúng (≥ 80/100).",
  },
  FE3: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 4,
    secondaryTags: ["W2", "Bundle", "Offline", "A11y"],
    crossLinks: ["WEB3", "QA3"],
    chapterTitle: "Lớp W2 · Tách bundle động, lưu ngoại tuyến & tiếp cận chuyên sâu",
    entryRequirementVi: "Hoàn thành FE2.",
    passCriteriaVi: "Đạt ngân sách tải và xử lý xung đột lưu trữ mượt (≥ 85/100).",
  },
  MOB1: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 1,
    secondaryTags: ["W2", "Mobile", "Touch", "Responsive"],
    crossLinks: ["WEB2", "FE1"],
    chapterTitle: "Lớp W2 · Bố cục di động, điều hướng cảm ứng & vùng an toàn",
    entryRequirementVi: "Hoàn thành JS1.",
    passCriteriaVi: "Nút chạm tối thiểu 40px, không phụ thuộc hover (≥ 75/100).",
  },
  MOB2: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 2,
    secondaryTags: ["W2", "Offline-First", "Cache"],
    crossLinks: ["FE3", "BE1"],
    chapterTitle: "Lớp W2 · Lưu trữ ngoại tuyến, hàng đợi đồng bộ & API di động",
    entryRequirementVi: "Hoàn thành MOB1.",
    passCriteriaVi: "Khôi phục dữ liệu đúng sau mất mạng/reload (≥ 80/100).",
  },
  MOB3: {
    facultyId: "web",
    majorId: "web-w2",
    tier: 4,
    secondaryTags: ["W2", "MASVS", "60fps", "Store"],
    crossLinks: ["SEC2", "QA3"],
    chapterTitle: "Lớp W2 · Bảo mật lưu token di động (MASVS), 60fps & phát hành",
    entryRequirementVi: "Hoàn thành MOB2.",
    passCriteriaVi: "Đạt bảng kiểm MASVS và không rò rỉ bí mật client (≥ 85/100).",
  },
  BE1: {
    facultyId: "web",
    majorId: "web-w3",
    tier: 1,
    secondaryTags: ["W3", "Node.js", "REST", "Validation"],
    crossLinks: ["JS1", "IT3"],
    chapterTitle: "Lớp W3 · Node.js HTTP, xác thực đầu vào & mã lỗi chuẩn",
    entryRequirementVi: "Hoàn thành JS1.",
    passCriteriaVi: "Từ chối đầu vào sai schema và không trả stack trace nhạy cảm (≥ 75/100).",
  },
  BE2: {
    facultyId: "web",
    majorId: "web-w3",
    tier: 2,
    secondaryTags: ["W3", "PostgreSQL", "RBAC", "Transactions"],
    crossLinks: ["DB1", "DB3", "LAB20"],
    chapterTitle: "Lớp W3 · PostgreSQL giao dịch, phân quyền server & nhật ký kiểm tra",
    entryRequirementVi: "Hoàn thành BE1 và DB1.",
    passCriteriaVi: "Kiểm quyền theo chủ sở hữu ở cả API và DB (≥ 80/100).",
  },
  BE3: {
    facultyId: "web",
    majorId: "web-w3",
    tier: 4,
    secondaryTags: ["W3", "Queues", "Idempotency", "Observability"],
    crossLinks: ["DE3", "LAB27"],
    chapterTitle: "Lớp W3 · Hàng đợi tác vụ, khóa chống trùng & nhật ký cấu trúc",
    entryRequirementVi: "Hoàn thành BE2.",
    passCriteriaVi: "Không xử lý trùng khi gửi lặp và kiểm soát được tải đỉnh (≥ 85/100).",
  },
  LAB18: {
    facultyId: "web",
    majorId: "web-w4",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["W4", "Web Incident", "IDOR", "Forensics"],
    crossLinks: ["VAPT1", "BE2", "SEC2"],
    chapterTitle: "Lớp W4 · Nhận diện sự cố web trên 200 bản ghi giả lập & ma trận quyền",
    entryRequirementVi: "Hiểu mã HTTP và phân quyền cơ bản (WEB1/BE1).",
    passCriteriaVi: "Đạt ≥ 80/100 theo thang 5 tiêu chí, tìm đúng 10 bản ghi thiếu dấu vết (5%) và không quy kết sai từ HTTP 200 đơn lẻ.",
  },
  VAPT1: {
    facultyId: "web",
    majorId: "web-w4",
    tier: 2,
    secondaryTags: ["W4", "OWASP A01", "Scope", "Bug Report"],
    crossLinks: ["LAB18", "SEC2", "QA1"],
    chapterTitle: "Lớp W4 · Kiểm định lỗi phân quyền IDOR theo Scope chuẩn Test IO / OWASP",
    entryRequirementVi: "Nắm HTTP cơ bản; chỉ thao tác trên nhật ký giả lập.",
    passCriteriaVi: "Không chạm Out-of-Scope, phân loại đúng A01 mức High, chọn vá server/RLS (≥ 80/100).",
  },
  VAPT2: {
    facultyId: "web",
    majorId: "web-w5",
    tier: 3,
    secondaryTags: ["W5", "OWASP ASVS", "Auth", "Injection"],
    crossLinks: ["VAPT1", "SEC2", "LAB23"],
    chapterTitle: "Lớp W5 · Kiểm chứng cấu hình bảo mật Web/API theo OWASP ASVS",
    entryRequirementVi: "Hoàn thành VAPT1 và SEC1.",
    passCriteriaVi: "Phân tích đúng nguyên nhân gốc và đề xuất kiểm thử hồi quy (≥ 80/100).",
  },
  VAPT3: {
    facultyId: "web",
    majorId: "web-w5",
    tier: 4,
    secondaryTags: ["W5", "CVSS", "Patch", "VDP"],
    crossLinks: ["VAPT2", "LAB37"],
    chapterTitle: "Lớp W5 · Đánh giá mức độ, thiết kế bản vá bền vững & quy trình VDP",
    entryRequirementVi: "Hoàn thành VAPT2.",
    passCriteriaVi: "Xác nhận bản vá đóng đủ biên GET/PATCH/DELETE (≥ 85/100).",
  },
  QA1: {
    facultyId: "web",
    majorId: "web-w5",
    tier: 1,
    secondaryTags: ["W5", "QA", "Boundary", "Test Case"],
    crossLinks: ["JS1", "VAPT1"],
    chapterTitle: "Lớp W5 · Tiêu chí chấp nhận, phân lớp tương đương & ca biên",
    entryRequirementVi: "Không bắt buộc nền tảng code sâu.",
    passCriteriaVi: "Viết đủ ca hợp lệ, biên và ca lỗi tái hiện rõ (≥ 75/100).",
  },
  QA2: {
    facultyId: "web",
    majorId: "web-w5",
    tier: 2,
    secondaryTags: ["W5", "Unit Test", "E2E", "Playwright"],
    crossLinks: ["QA1", "JS3"],
    chapterTitle: "Lớp W5 · Kiểm thử Unit, Integration & E2E độc lập dữ liệu",
    entryRequirementVi: "Hoàn thành QA1 và JS1.",
    passCriteriaVi: "Test chạy độc lập, không phụ thuộc trạng thái dư thừa (≥ 80/100).",
  },
  QA3: {
    facultyId: "web",
    majorId: "web-w5",
    tier: 3,
    secondaryTags: ["W5", "Regression", "A11y", "CI Gate"],
    crossLinks: ["QA2", "WEB3", "LAB30"],
    chapterTitle: "Lớp W5 · Bộ hồi quy phát hành, chống test chập chờn & ngân sách A11y",
    entryRequirementVi: "Hoàn thành QA2.",
    passCriteriaVi: "Không nới assert để xanh; giữ cổng kiểm hồi quy ổn định (≥ 80/100).",
  },
  CAP1: {
    facultyId: "web",
    majorId: "web-w6",
    tier: 2,
    secondaryTags: ["W6", "Spec", "Prototype", "Git"],
    crossLinks: ["WEB1", "JS1", "IT2"],
    chapterTitle: "Lớp W6 · Đặc tả sản phẩm web, wireframe & chia mốc kỹ thuật",
    entryRequirementVi: "Hoàn thành WEB1 và JS1.",
    passCriteriaVi: "Đặc tả đủ tiêu chí chấp nhận và ca biên rõ ràng (≥ 80/100).",
  },
  CAP2: {
    facultyId: "web",
    majorId: "web-w6",
    tier: 3,
    secondaryTags: ["W6", "Integration", "Multi-role"],
    crossLinks: ["CAP1", "FE2", "BE2"],
    chapterTitle: "Lớp W6 · Tích hợp Giao diện – API – DB & kiểm thử đa tài khoản",
    entryRequirementVi: "Hoàn thành CAP1.",
    passCriteriaVi: "Chứng minh phân quyền tách biệt giữa khách và thành viên (≥ 80/100).",
  },
  CAP3: {
    facultyId: "web",
    majorId: "web-w6",
    tier: 4,
    secondaryTags: ["W6", "Capstone", "Defense", "Deploy"],
    crossLinks: ["CAP2", "OPS3", "SEC4"],
    chapterTitle: "Lớp W6 · Gia cố vận hành, quan sát sự cố & bảo vệ đồ án tốt nghiệp",
    entryRequirementVi: "Hoàn thành CAP2.",
    passCriteriaVi: "Bảo vệ thành công quyết định kiến trúc, bảo mật và kế hoạch phục hồi (≥ 85/100).",
  },

  // --- CYBERSECURITY FACULTY (26) ---
  SEC1: {
    facultyId: "cybersecurity",
    majorId: "sec-os-net",
    tier: 0,
    secondaryTags: ["MFA", "Phishing", "Account Hygiene"],
    crossLinks: ["IT1", "LAB21"],
    chapterTitle: "Nền tảng · Vệ sinh tài khoản, chuyển đổi MFA an toàn & chống lừa đảo",
    entryRequirementVi: "Không yêu cầu kiến thức trước — môn nền cho toàn Khoa An ninh mạng.",
    passCriteriaVi: "Chuyển đổi 2FA an toàn, tránh bẫy hỗ trợ giả, thu hồi phiên cũ đúng thứ tự (100/100).",
  },
  WIFI1: {
    facultyId: "cybersecurity",
    majorId: "sec-os-net",
    tier: 2,
    secondaryTags: ["802.11", "Polkit", "PMF", "WPA3-SAE", "Airgorah"],
    crossLinks: ["SEC1", "IT3"],
    chapterTitle: "Không dây · Kiểm định Wi-Fi thụ động, tách quyền Polkit & bật 802.11w PMF",
    entryRequirementVi: "Hoàn thành SEC1.",
    passCriteriaVi: "Không chạy GUI bằng root, chỉ chạm AP In-Scope, bật PMF + WPA3-SAE (≥ 80/100).",
  },
  WIFI2: {
    facultyId: "cybersecurity",
    majorId: "sec-os-net",
    tier: 3,
    secondaryTags: ["EAPOL", "PMKID", "802.1X", "WPA3"],
    crossLinks: ["WIFI1"],
    chapterTitle: "Không dây · Phòng thủ EAPOL 4-Way Handshake, PMKID & 802.1X EAP-TLS",
    entryRequirementVi: "Hoàn thành WIFI1.",
    passCriteriaVi: "Chứng minh cơ chế Forward Secrecy của SAE và tắt WPS/WEP (≥ 80/100).",
  },
  WIFI3: {
    facultyId: "cybersecurity",
    majorId: "sec-os-net",
    tier: 4,
    secondaryTags: ["WIDS", "Evil Twin", "Rogue AP", "NIST 800-153"],
    crossLinks: ["WIFI2", "LAB33", "LAB34"],
    chapterTitle: "Không dây · Giám sát WIDS phát hiện Rogue AP / Evil Twin & ứng cứu",
    entryRequirementVi: "Hoàn thành WIFI2.",
    passCriteriaVi: "Viết playbook cô lập không gây gián đoạn diện rộng (≥ 85/100).",
  },
  LAB19: {
    facultyId: "cybersecurity",
    majorId: "sec-os-net",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Linux", "Canary", "Rollback", "SRE"],
    crossLinks: ["OPS3", "LAB35", "SEC4"],
    chapterTitle: "OS & Phục hồi · Phân tích 15 cửa sổ v8/v9, quay lui an toàn & ổ đĩa 96%",
    entryRequirementVi: "Hiểu dịch vụ Linux cơ bản (OPS1 hoặc SEC1).",
    passCriteriaVi: "Đạt ≥ 80/100: xác nhận biên 19 đạt / 20 trượt trên 2.000 yêu cầu, tách riêng bài toán ổ đĩa 96% và lập kế hoạch có người phụ trách + điều kiện dừng.",
  },
  LAB20: {
    facultyId: "cybersecurity",
    majorId: "sec-iam",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["IAM", "Least Privilege", "Expiry"],
    crossLinks: ["BE2", "LAB26", "SEC1"],
    chapterTitle: "IAM · Ma trận 2 lớp × 2 thời điểm × 3 quyền & thu hồi tự động khi hết hạn",
    entryRequirementVi: "Hoàn thành SEC1.",
    passCriteriaVi: "Đạt ≥ 80/100: cấp đúng 2/12 ô hợp lệ, phân biệt cấp thừa vs từ chối nhầm, xác nhận hết hạn khi chạy đồng hồ giả.",
  },
  LAB21: {
    facultyId: "cybersecurity",
    majorId: "sec-iam",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Session", "Cookie", "Idle Timeout"],
    crossLinks: ["SEC1", "FE2", "LAB20"],
    chapterTitle: "IAM · Vòng đời phiên, đổi định danh khi nâng quyền & vô hiệu hóa máy chủ",
    entryRequirementVi: "Hoàn thành SEC1.",
    passCriteriaVi: "Đạt 100% kiểm định hạn tuyệt đối/chờ và tính đúng 45 phút hết hạn.",
  },
  SEC2: {
    facultyId: "cybersecurity",
    majorId: "sec-appsec",
    tier: 2,
    secondaryTags: ["AppSec", "RLS", "XSS", "Upload"],
    crossLinks: ["WEB1", "BE2", "VAPT1"],
    chapterTitle: "AppSec · Ranh giới tin cậy, lập trình an toàn & khóa phát hành",
    entryRequirementVi: "Hoàn thành SEC1, WEB1 hoặc JS1.",
    passCriteriaVi: "Thiết kế luồng dữ liệu an toàn và khóa đường ghi trực tiếp (≥ 80/100).",
  },
  LAB22: {
    facultyId: "cybersecurity",
    majorId: "sec-appsec",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Upload", "Quarantine", "MIME"],
    crossLinks: ["SEC2", "BE1"],
    chapterTitle: "AppSec · Tiếp nhận tệp an toàn, cách ly chờ duyệt & kiểm quyền người chấm",
    entryRequirementVi: "Hoàn thành SEC2 hoặc BE1.",
    passCriteriaVi: "Cách ly đúng tệp chưa xác thực/sai định dạng/quá 5 MB và tính đúng 13 tệp tồn.",
  },
  LAB23: {
    facultyId: "cybersecurity",
    majorId: "sec-appsec",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["CSP", "HTTP Headers", "Browser Policy"],
    crossLinks: ["SEC2", "WEB1", "VAPT2"],
    chapterTitle: "AppSec · Thiết kế chính sách trình duyệt CSP & lọc nhiễu báo cáo",
    entryRequirementVi: "Hiểu HTTP headers cơ bản (IT3/WEB1).",
    passCriteriaVi: "Chỉ mở đúng nguồn app + CDN1, cấm inline và nhóm đúng 3 loại lỗi CSP.",
  },
  LAB24: {
    facultyId: "cybersecurity",
    majorId: "sec-data",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Logging", "Privacy", "Redaction"],
    crossLinks: ["SEC3", "LAB25"],
    chapterTitle: "Bảo vệ dữ liệu · Chuẩn hóa nhật ký UTC & loại bỏ token/cookie nhạy cảm",
    entryRequirementVi: "Hoàn thành SEC1.",
    passCriteriaVi: "Loại đúng trường bí mật và tính đúng 82 bản ghi đủ cả 2 trường không đếm trùng.",
  },
  LAB25: {
    facultyId: "cybersecurity",
    majorId: "sec-data",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Secrets", "Key Rotation", "Revocation"],
    crossLinks: ["OPS2", "LAB24"],
    chapterTitle: "Bảo vệ dữ liệu · Vòng đời bí mật dịch vụ & xoay khóa không gián đoạn",
    entryRequirementVi: "Hoàn thành SEC1 hoặc OPS1.",
    passCriteriaVi: "Xác nhận thu hồi v1 + kích hoạt v2 và tính đúng 7 phút xoay khóa song song.",
  },
  LAB26: {
    facultyId: "cybersecurity",
    majorId: "sec-data",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["PostgreSQL", "DB Roles", "Least Privilege"],
    crossLinks: ["DB3", "BE2", "LAB20"],
    chapterTitle: "Bảo vệ dữ liệu · Tách vai trò cơ sở dữ liệu chỉ đọc view tổng hợp",
    entryRequirementVi: "Biết SQL cơ bản (DB1).",
    passCriteriaVi: "Cho phép đúng SELECT summary view và từ chối đủ 5/6 ca thừa quyền.",
  },
  LAB27: {
    facultyId: "cybersecurity",
    majorId: "sec-cloud",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Rate Limit", "Backpressure", "DoS Defense"],
    crossLinks: ["BE3", "DE3"],
    chapterTitle: "Cloud · Kiểm soát quá tải hàng đợi, hạn mức & thời gian xả tồn",
    entryRequirementVi: "Hiểu hàng đợi tác vụ (BE3 hoặc OPS1).",
    passCriteriaVi: "Phát hiện nhóm tăng hàng đợi và tính đúng 5 phút xả hết 150 tác vụ tồn.",
  },
  LAB28: {
    facultyId: "cybersecurity",
    majorId: "sec-cloud",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Docker", "Sandbox", "Non-Root"],
    crossLinks: ["OPS2", "LAB29"],
    chapterTitle: "Cloud · Cô lập tác vụ container non-root, vùng tạm riêng & giới hạn RAM",
    entryRequirementVi: "Hoàn thành OPS2 hoặc SEC2.",
    passCriteriaVi: "Chặn root/vượt 512 MB và tính đúng 192 MiB đỉnh vùng tạm.",
  },
  LAB29: {
    facultyId: "cybersecurity",
    majorId: "sec-cloud",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Kubernetes", "RBAC", "Namespace"],
    crossLinks: ["OPS2", "LAB28"],
    chapterTitle: "Cloud · Phân quyền Kubernetes RBAC tối thiểu theo namespace",
    entryRequirementVi: "Hoàn thành LAB28 hoặc OPS2.",
    passCriteriaVi: "Gắn RoleBinding đúng vùng A chỉ list Pods và kiểm đủ 3 ca từ chối.",
  },
  LAB30: {
    facultyId: "cybersecurity",
    majorId: "sec-devsecops",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["GitHub Actions", "CI/CD", "Pinned SHA"],
    crossLinks: ["OPS2", "LAB31"],
    chapterTitle: "DevSecOps · Bảo vệ GitHub Actions, tách quyền token & ghim commit SHA",
    entryRequirementVi: "Biết Git & CI cơ bản (IT2/OPS2).",
    passCriteriaVi: "Tách quyền test/release, không dùng tag trôi và xác định đúng 2 bản chưa duyệt.",
  },
  LAB31: {
    facultyId: "cybersecurity",
    majorId: "sec-devsecops",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["SLSA", "Supply Chain", "Provenance"],
    crossLinks: ["LAB30", "OPS2"],
    chapterTitle: "DevSecOps · Kiểm chứng nguồn gốc bản dựng (SLSA Provenance)",
    entryRequirementVi: "Hoàn thành LAB30.",
    passCriteriaVi: "Đối chiếu đủ 3 trường C7/B/D9 và tính đúng 6/10 gói đạt cả hai tiêu chí.",
  },
  SEC3: {
    facultyId: "cybersecurity",
    majorId: "sec-soc",
    tier: 3,
    secondaryTags: ["SOC", "Logs", "Alerting", "Precision/Recall"],
    crossLinks: ["SEC1", "LAB32", "LAB33"],
    chapterTitle: "SOC · Chuẩn hóa log UTC, xây đường nền & tối ưu ngưỡng cảnh báo",
    entryRequirementVi: "Hoàn thành SEC1.",
    passCriteriaVi: "Đạt chuẩn phân loại cảnh báo không bỏ sót sự cố nghiêm trọng (≥ 80/100).",
  },
  LAB32: {
    facultyId: "cybersecurity",
    majorId: "sec-soc",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["OpenTelemetry", "Trace ID", "Correlation"],
    crossLinks: ["SEC3", "LAB33"],
    chapterTitle: "SOC · Truy vết phân tán theo Trace ID (không ghép nhầm cùng giây)",
    entryRequirementVi: "Hoàn thành SEC3 hoặc BE3.",
    passCriteriaVi: "Tách bạch T9 với T8/missing và tính đúng 170 ms thời gian xử lý tuần tự.",
  },
  LAB33: {
    facultyId: "cybersecurity",
    majorId: "sec-soc",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["SOC", "p95", "p99", "Handover"],
    crossLinks: ["SEC3", "LAB32", "LAB34"],
    chapterTitle: "SOC · Ghép sự kiện theo Trace ID, bỏ trùng, tính p95 từ 100 mẫu & bàn giao ca",
    entryRequirementVi: "Hoàn thành SEC3.",
    passCriteriaVi: "Đạt ≥ 80/100: ghép đúng Trace ID (không ghép theo giây), loại bản trùng, tính chính xác p95 = 900 ms và tách rõ điều đã biết / chưa biết.",
  },
  SEC4: {
    facultyId: "cybersecurity",
    majorId: "sec-ir-recovery",
    tier: 4,
    secondaryTags: ["Incident Command", "RTO/RPO", "Postmortem"],
    crossLinks: ["SEC3", "LAB34", "LAB35", "LAB36"],
    chapterTitle: "Ứng phó · Điều phối sự cố, kiểm kê dịch vụ & diễn tập phục hồi",
    entryRequirementVi: "Hoàn thành SEC3.",
    passCriteriaVi: "Lập đầy đủ hồ sơ ứng phó, kiểm thử phục hồi và hành động khắc phục (≥ 85/100).",
  },
  LAB34: {
    facultyId: "cybersecurity",
    majorId: "sec-ir-recovery",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["NIST 800-61", "Queue Reconciliation", "Comms"],
    crossLinks: ["SEC4", "LAB33", "LAB38"],
    chapterTitle: "Ứng phó · Điều phối sự cố hàng đợi bài thi & đối soát ID duy nhất",
    entryRequirementVi: "Hoàn thành SEC3.",
    passCriteriaVi: "Phân biệt đang chờ với mất dữ liệu, khử trùng 3 bản ghi và xác nhận còn 20 bài chờ.",
  },
  LAB35: {
    facultyId: "cybersecurity",
    majorId: "sec-ir-recovery",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Backup", "RPO", "RTO", "DR Drill"],
    crossLinks: ["SEC4", "DB3", "LAB19"],
    chapterTitle: "Phục hồi · Diễn tập khôi phục bản sao đã kiểm định theo mục tiêu RPO/RTO",
    entryRequirementVi: "Hoàn thành SEC1 hoặc DB3.",
    passCriteriaVi: "Chọn bản 13:50 đã xác minh, khôi phục vùng cô lập và tính đúng 8 phút dự phòng RTO.",
  },
  LAB36: {
    facultyId: "cybersecurity",
    majorId: "sec-ir-recovery",
    tier: 4,
    language: "vi-en",
    secondaryTags: ["Postmortem", "SRE", "MTTD"],
    crossLinks: ["SEC4", "LAB34", "LAB35"],
    chapterTitle: "Phục hồi · Phân tích sau sự cố không đổ lỗi & cải thiện thời gian phát hiện",
    entryRequirementVi: "Hoàn thành LAB34 hoặc LAB35.",
    passCriteriaVi: "Đủ người phụ trách + hạn chót cho mọi hành động và tính đúng giảm 60% MTTD.",
  },
  LAB37: {
    facultyId: "cybersecurity",
    majorId: "sec-ir-recovery",
    tier: 4,
    language: "vi-en",
    secondaryTags: ["NIST CSF", "Risk Governance", "Continuity"],
    crossLinks: ["SEC4", "LAB36"],
    chapterTitle: "Quản trị rủi ro · Đánh giá phụ thuộc đơn điểm & phương án duy trì có kiểm soát",
    entryRequirementVi: "Hoàn thành SEC4 hoặc LAB36.",
    passCriteriaVi: "Yêu cầu chủ sở hữu + dự phòng sẵn sàng và tính đúng 15% tỷ lệ ảnh hưởng diễn tập.",
  },

  // --- PROGRAMMING FACULTY (6) ---
  PY1: {
    facultyId: "programming",
    majorId: "prog-python",
    tier: 0,
    secondaryTags: ["Python", "Basics", "Traceback"],
    crossLinks: ["JS1", "DB1"],
    chapterTitle: "Python · Cú pháp nền, hàm, vòng lặp & đọc thông báo lỗi Traceback",
    entryRequirementVi: "Không yêu cầu kinh nghiệm lập trình trước.",
    passCriteriaVi: "Viết hàm xử lý danh sách và sửa đúng lỗi từ traceback (≥ 70/100).",
  },
  PY2: {
    facultyId: "programming",
    majorId: "prog-python",
    tier: 1,
    secondaryTags: ["Python", "CSV", "Pytest"],
    crossLinks: ["PY1", "DE1"],
    chapterTitle: "Python · Làm sạch CSV/JSON, tổ chức module & kiểm thử Pytest",
    entryRequirementVi: "Hoàn thành PY1.",
    passCriteriaVi: "Xử lý được dòng thiếu/sai định dạng và qua bộ pytest (≥ 75/100).",
  },
  PY3: {
    facultyId: "programming",
    majorId: "prog-python",
    tier: 2,
    secondaryTags: ["Python", "Pipeline", "Statistics"],
    crossLinks: ["PY2", "AI1"],
    chapterTitle: "Python · Pipeline thống kê tái lập & kiểm định chất lượng dữ liệu",
    entryRequirementVi: "Hoàn thành PY2.",
    passCriteriaVi: "Chạy lại cho kết quả đồng nhất và đủ báo cáo ngoại lai (≥ 80/100).",
  },
  ALG1: {
    facultyId: "programming",
    majorId: "prog-algo",
    tier: 1,
    secondaryTags: ["Big-O", "Arrays", "Binary Search"],
    crossLinks: ["JS1", "PY1"],
    chapterTitle: "Thuật toán · Độ phức tạp Big-O, mảng, chuỗi & tìm kiếm nhị phân",
    entryRequirementVi: "Hoàn thành JS1 hoặc PY1.",
    passCriteriaVi: "Đạt đúng độ phức tạp thời gian và qua các ca biên rỗng/1 phần tử (≥ 75/100).",
  },
  ALG2: {
    facultyId: "programming",
    majorId: "prog-algo",
    tier: 2,
    secondaryTags: ["Graphs", "Trees", "DAG"],
    crossLinks: ["ALG1", "DE2"],
    chapterTitle: "Thuật toán · Ngăn xếp, hàng đợi, cây, đồ thị & kiểm tra không chu trình",
    entryRequirementVi: "Hoàn thành ALG1.",
    passCriteriaVi: "Phát hiện chính xác chu trình đồ thị và tối ưu bộ nhớ (≥ 80/100).",
  },
  ALG3: {
    facultyId: "programming",
    majorId: "prog-algo",
    tier: 4,
    secondaryTags: ["Dynamic Programming", "Scheduling", "Optimization"],
    crossLinks: ["ALG2", "DE3"],
    chapterTitle: "Thuật toán · Quy hoạch động, tham lam & phân tích đánh đổi thực tế",
    entryRequirementVi: "Hoàn thành ALG2.",
    passCriteriaVi: "Chứng minh tính tối ưu và vượt qua bộ test giới hạn lớn (≥ 85/100).",
  },

  // --- DATA & AI FACULTY (9) ---
  DB1: {
    facultyId: "data-ai",
    majorId: "data-sql",
    tier: 0,
    secondaryTags: ["SQL", "SELECT", "JOIN", "GROUP BY"],
    crossLinks: ["BE2", "DE1"],
    chapterTitle: "SQL · Thiết kế bảng, khóa chính/ngoại, SELECT, JOIN & GROUP BY",
    entryRequirementVi: "Không yêu cầu kiến thức SQL trước.",
    passCriteriaVi: "Viết truy vấn tổng hợp chính xác không nhân bản dòng khi JOIN (≥ 70/100).",
  },
  DB2: {
    facultyId: "data-ai",
    majorId: "data-sql",
    tier: 1,
    secondaryTags: ["Normalization", "Index", "ACID"],
    crossLinks: ["DB1", "BE2"],
    chapterTitle: "SQL · Chuẩn hóa lược đồ, ràng buộc, Index & Giao dịch ACID",
    entryRequirementVi: "Hoàn thành DB1.",
    passCriteriaVi: "Ngăn dữ liệu bẩn bằng constraint và tránh khóa chết cơ bản (≥ 75/100).",
  },
  DB3: {
    facultyId: "data-ai",
    majorId: "data-sql",
    tier: 3,
    secondaryTags: ["PostgreSQL RLS", "EXPLAIN", "Backup"],
    crossLinks: ["DB2", "LAB26", "LAB35"],
    chapterTitle: "SQL · Bảo mật theo hàng (RLS), đọc EXPLAIN ANALYZE & phục hồi PITR",
    entryRequirementVi: "Hoàn thành DB2.",
    passCriteriaVi: "Chặn đọc chéo giữa 2 tài khoản bằng RLS và tối ưu truy vấn chậm (≥ 80/100).",
  },
  DE1: {
    facultyId: "data-ai",
    majorId: "data-eng",
    tier: 1,
    secondaryTags: ["ETL", "Data Quality", "Schema"],
    crossLinks: ["DB1", "PY2"],
    chapterTitle: "Dữ liệu · Luồng ETL/ELT, chuẩn hóa múi giờ & kiểm định dữ liệu",
    entryRequirementVi: "Hoàn thành DB1.",
    passCriteriaVi: "Khử trùng bản ghi và chuẩn hóa UTC đầy đủ (≥ 75/100).",
  },
  DE2: {
    facultyId: "data-ai",
    majorId: "data-eng",
    tier: 2,
    secondaryTags: ["Warehouse", "Partitioning", "Orchestration"],
    crossLinks: ["DE1", "DB2"],
    chapterTitle: "Dữ liệu · Star Schema, phân vùng dữ liệu lớn & điều phối tác vụ",
    entryRequirementVi: "Hoàn thành DE1.",
    passCriteriaVi: "Thiết kế phân vùng hợp lý và xử lý chạy lại an toàn (≥ 80/100).",
  },
  DE3: {
    facultyId: "data-ai",
    majorId: "data-eng",
    tier: 4,
    secondaryTags: ["System Design", "Caching", "Queue", "Scale"],
    crossLinks: ["DE2", "BE3", "LAB27"],
    chapterTitle: "Dữ liệu · System Design chịu tải cao, Cache, Queue & Observability",
    entryRequirementVi: "Hoàn thành DE2.",
    passCriteriaVi: "Bảo vệ kiến trúc chịu lỗi và kiểm soát nghẽn cổ chai (≥ 85/100).",
  },
  AI1: {
    facultyId: "data-ai",
    majorId: "data-ai-ml",
    tier: 1,
    secondaryTags: ["ML", "Data Leakage", "F1 Score", "Train/Val/Test"],
    crossLinks: ["PY3", "DB1"],
    chapterTitle: "AI · Tách Train/Val/Test chống Data Leakage & đánh giá lệch lớp bằng F1",
    entryRequirementVi: "Biết đọc bảng số liệu và biểu đồ cơ bản.",
    passCriteriaVi: "Fit scaler chỉ trên tập Train, tránh overfitting/divergence và chọn F1 thay cho Accuracy (100/100).",
  },
  AI2: {
    facultyId: "data-ai",
    majorId: "data-ai-ml",
    tier: 2,
    secondaryTags: ["Fine-Tuning", "Evaluation", "Confusion Matrix"],
    crossLinks: ["AI1", "PY3"],
    chapterTitle: "AI · Tinh chỉnh tham số, đọc Confusion Matrix & đánh giá hồi quy",
    entryRequirementVi: "Hoàn thành AI1.",
    passCriteriaVi: "Cân bằng Precision/Recall theo chi phí lỗi thực tế (≥ 80/100).",
  },
  AI3: {
    facultyId: "data-ai",
    majorId: "data-ai-ml",
    tier: 4,
    secondaryTags: ["RAG", "Prompt Injection", "LLMOps"],
    crossLinks: ["AI2", "SEC2"],
    chapterTitle: "AI · RAG có trích dẫn nguồn, phòng thủ Prompt Injection & LLMOps",
    entryRequirementVi: "Hoàn thành AI2.",
    passCriteriaVi: "Tách biệt dữ liệu người dùng khỏi lệnh hệ thống và kiểm thử ảo giác (≥ 85/100).",
  },

  // --- GAME FACULTY (1) ---
  LAB39: {
    facultyId: "game",
    majorId: "game-2d",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Godot 4", "30/60/120 FPS", "AABB Collision", "Delta Time"],
    crossLinks: ["JS1", "ALG1"],
    chapterTitle: "Game 2D · Vòng lặp 30/60/120 FPS, vật lý delta-time & va chạm chồng diện tích",
    entryRequirementVi: "Biết toán tọa độ 2D cơ bản.",
    passCriteriaVi: "Đạt ≥ 80/100: so sai số sau 1 giây ở 30/60/120 FPS (120 px/s), phân biệt chồng diện tích vs chỉ chạm cạnh và lệch trục.",
  },

  // --- ENGLISH FOR IT FACULTY (1) ---
  LAB38: {
    facultyId: "english-it",
    majorId: "eng-ops",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["Technical Writing", "Incident Report", "Speaking", "VoiceStudio"],
    crossLinks: ["LAB34", "LAB36"],
    chapterTitle: "Tiếng Anh CNTT · Từ vựng sự cố, tách dữ kiện khỏi suy đoán & báo cáo ca trực 50 từ",
    entryRequirementVi: "Tiếng Anh đọc hiểu cơ bản; có hướng dẫn song ngữ VI/EN.",
    passCriteriaVi: "Đạt ≥ 80/100: viết đúng 3 câu ≤ 50 từ kèm mốc thời gian, không quy kết nguyên nhân vô căn cứ và luyện đọc rõ.",
  },

  // --- MARKETING / ADS FACULTY (1) ---
  LAB40: {
    facultyId: "marketing-ads",
    majorId: "ads-perf",
    tier: 3,
    language: "vi-en",
    secondaryTags: ["CTR", "CPA", "ROAS", "A/B Testing", "Deduplication"],
    crossLinks: ["DB1", "DE1"],
    chapterTitle: "Ads · Phễu đo lường, khử đơn trùng, CPA hòa vốn & phân tích sai lệch A/B",
    entryRequirementVi: "Biết tỷ lệ phần trăm cơ bản; dùng 100% số liệu giả lập.",
    passCriteriaVi: "Đạt ≥ 80/100: phát hiện đơn trùng, lý giải CTR/CPA trái chiều giữa nhóm A & B, tính đúng CPA hòa vốn = 60k và nêu giới hạn cỡ mẫu.",
  },
};

export function getCourseTaxonomy(courseCode: string): CourseTaxonomyRecord {
  const course = getCourseByCode(courseCode);
  const placed = COURSE_PLACEMENT[courseCode];
  if (!placed) {
    throw new Error(`Course ${courseCode} is missing from COURSE_PLACEMENT taxonomy table`);
  }
  return {
    courseCode,
    facultyId: placed.facultyId,
    majorId: placed.majorId,
    tier: placed.tier,
    language: placed.language ?? "vi",
    secondaryTags: placed.secondaryTags,
    crossLinks: placed.crossLinks,
    chapterTitle: placed.chapterTitle,
    entryRequirementVi: placed.entryRequirementVi,
    passCriteriaVi: placed.passCriteriaVi,
    capstoneBriefVi:
      course?.projectSummary ??
      course?.deliverable ??
      "Hoàn thành sản phẩm thực hành và tự kiểm chứng theo bảng tiêu chí.",
  };
}

export const COURSE_TAXONOMY_TABLE: readonly CourseTaxonomyRecord[] = LEARNING_COURSES.map(
  (c) => getCourseTaxonomy(c.code),
);

export function getFacultyById(id: FacultyId): FacultySpec {
  const found = ACADEMY_FACULTIES.find((f) => f.id === id);
  if (!found) throw new Error(`Unknown faculty: ${id}`);
  return found;
}

export function getMajorById(majorId: string): MajorSpec | undefined {
  for (const fac of ACADEMY_FACULTIES) {
    const m = fac.majors.find((item) => item.id === majorId);
    if (m) return m;
  }
  return undefined;
}

export function getTierMeta(tier: CompetencyTier): TierMeta {
  return COMPETENCY_TIERS[tier];
}

export function getNextCoursesFor(courseCode: string): LearningCourseSpec[] {
  return LEARNING_COURSES.filter((c) =>
    c.prerequisiteCourseCodes.includes(courseCode),
  );
}

export function getCoursesForFaculty(facultyId: FacultyId): LearningCourseSpec[] {
  const codes = new Set(
    COURSE_TAXONOMY_TABLE.filter((r) => r.facultyId === facultyId).map(
      (r) => r.courseCode,
    ),
  );
  return LEARNING_COURSES.filter((c) => codes.has(c.code));
}

export function getCoursesForMajor(majorId: string): LearningCourseSpec[] {
  const codes = new Set(
    COURSE_TAXONOMY_TABLE.filter((r) => r.majorId === majorId).map(
      (r) => r.courseCode,
    ),
  );
  return LEARNING_COURSES.filter((c) => codes.has(c.code));
}

export interface TaxonomyFilterOptions {
  query?: string;
  faculty?: FacultyId | "";
  major?: string;
  tier?: CompetencyTier | "";
  level?: CourseLevel | "";
  language?: "vi" | "vi-en" | "";
  duration?: "short" | "medium" | "long" | "";
  status?: "published" | "planned" | "";
  pathSlug?: string;
  onlyOpen?: boolean;
}

export function searchTaxonomyCatalog(options: TaxonomyFilterOptions) {
  const terms = expandQueryTerms(options.query ?? "");

  const courses = LEARNING_COURSES.filter((course) => {
    const tax = getCourseTaxonomy(course.code);
    if (options.faculty && tax.facultyId !== options.faculty) return false;
    if (options.major && tax.majorId !== options.major) return false;
    if (options.tier !== "" && options.tier !== undefined && tax.tier !== options.tier)
      return false;
    if (options.level && course.level !== options.level) return false;
    if (options.language && tax.language !== options.language) return false;
    if (options.pathSlug && course.pathSlug !== options.pathSlug) return false;

    const isOpen = course.openRoomsCount > 0;
    if (options.onlyOpen && !isOpen) return false;
    if (options.status === "published" && !isOpen) return false;
    if (options.status === "planned" && isOpen) return false;

    if (options.duration === "short" && course.estimatedMinutes > 60) return false;
    if (
      options.duration === "medium" &&
      (course.estimatedMinutes <= 60 || course.estimatedMinutes > 200)
    )
      return false;
    if (options.duration === "long" && course.estimatedMinutes <= 200) return false;

    if (terms.length === 0) return true;
    const fac = getFacultyById(tax.facultyId);
    const maj = getMajorById(tax.majorId);
    const haystack = normalizeVietnamese(
      [
        course.code,
        course.title,
        course.summary,
        course.deliverable,
        fac.titleVi,
        fac.titleEn,
        maj?.titleVi ?? "",
        tax.chapterTitle,
        ...tax.secondaryTags,
        ...getCourseSkills(course),
      ].join(" "),
    );
    return terms.some((t) => haystack.includes(t));
  });

  const matchingCourseCodes = new Set(courses.map((c) => c.code));

  const rooms = ROOM_PLANS.filter((room) => {
    if (!matchingCourseCodes.has(room.course)) return false;
    if (options.onlyOpen && room.status !== "published") return false;
    if (options.status === "published" && room.status !== "published") return false;
    if (options.status === "planned" && room.status === "published") return false;
    if (terms.length === 0) return true;
    const course = getCourseByCode(room.course);
    const tax = getCourseTaxonomy(room.course);
    const haystack = normalizeVietnamese(
      `${room.id} ${room.course} ${room.title} ${room.module} ${room.task} ${course?.title ?? ""} ${tax.secondaryTags.join(" ")}`,
    );
    return terms.some((t) => haystack.includes(t));
  });

  return { courses, rooms };
}

export interface PlacementQuestion {
  id: string;
  facultyId: FacultyId;
  promptVi: string;
  options: { id: string; labelVi: string; isCorrect: boolean }[];
  remediateCourseCode: string;
  remediateHref: string;
  skillLabelVi: string;
}

export const PLACEMENT_QUESTIONS: readonly PlacementQuestion[] = [
  {
    id: "pq-web",
    facultyId: "web",
    promptVi: "Để liên kết nội bộ <a href=\"#lich\"> nhảy đúng bằng bàn phím, phần tử đích cần gì?",
    options: [
      { id: "a", labelVi: "Thuộc tính id=\"lich\" duy nhất trên trang", isCorrect: true },
      { id: "b", labelVi: "Chỉ cần đặt class=\"lich\" là đủ", isCorrect: false },
      { id: "c", labelVi: "Dùng thẻ <div> phóng to chữ thay cho tiêu đề", isCorrect: false },
    ],
    remediateCourseCode: "WEB1",
    remediateHref: "/learn/rooms/web1-01",
    skillLabelVi: "HTML ngữ nghĩa & Accessibility (W1)",
  },
  {
    id: "pq-js",
    facultyId: "web",
    promptVi: "Khi viết hàm remaining(total, done) nhận dữ liệu có thể là chuỗi \"10\" hoặc số âm, cách xử lý đúng nhất là?",
    options: [
      { id: "a", labelVi: "Kiểm tra Number.isSafeInteger và >= 0, sai trả về null", isCorrect: true },
      { id: "b", labelVi: "Cứ trừ thẳng total - done vì JS tự ép kiểu", isCorrect: false },
      { id: "c", labelVi: "Dùng console.log in kết quả là xong", isCorrect: false },
    ],
    remediateCourseCode: "JS1",
    remediateHref: "/learn/rooms/js1-01",
    skillLabelVi: "Kiểm soát kiểu & ca biên JavaScript (W2)",
  },
  {
    id: "pq-sec",
    facultyId: "cybersecurity",
    promptVi: "Một yêu cầu HTTP trả mã 200 OK trên API nội bộ nhưng số bản ghi trả về là 0. Kết luận đúng là?",
    options: [
      { id: "a", labelVi: "Chưa đủ bằng chứng lộ dữ liệu — phải đối chiếu ID, chủ thể và nội dung phản hồi", isCorrect: true },
      { id: "b", labelVi: "Mọi HTTP 200 chắc chắn là rò rỉ dữ liệu nghiêm trọng", isCorrect: false },
      { id: "c", labelVi: "Ẩn nút trên giao diện là đã vá xong phân quyền", isCorrect: false },
    ],
    remediateCourseCode: "LAB18",
    remediateHref: "/learn/pro/web-defense",
    skillLabelVi: "Nhận diện sự cố & Phân quyền API (W4 / AppSec)",
  },
  {
    id: "pq-sre",
    facultyId: "cybersecurity",
    promptVi: "Sau khi quay lui v9 → v8, hệ thống có 2.000 yêu cầu và ngưỡng lỗi < 1%. Số lỗi 5xx tối đa được chấp nhận là?",
    options: [
      { id: "a", labelVi: "19 lỗi (20 lỗi là đúng 1%, vượt ngưỡng < 1%)", isCorrect: true },
      { id: "b", labelVi: "20 lỗi vì làm tròn bằng 1%", isCorrect: false },
      { id: "c", labelVi: "Dịch vụ vừa khởi động lại là đóng sự cố ngay", isCorrect: false },
    ],
    remediateCourseCode: "LAB19",
    remediateHref: "/learn/pro/server-recovery",
    skillLabelVi: "Đo lường & Phục hồi sự cố máy chủ (SRE)",
  },
  {
    id: "pq-ai",
    facultyId: "data-ai",
    promptVi: "Trên dữ liệu mất cân bằng 90/10, thứ tự chuẩn hóa nào tránh Data Leakage?",
    options: [
      { id: "a", labelVi: "Chia Train/Val/Test trước, chỉ fit scaler trên Train rồi đánh giá bằng F1/Recall", isCorrect: true },
      { id: "b", labelVi: "Fit scaler trên toàn bộ 2.000 mẫu trước rồi mới chia", isCorrect: false },
      { id: "c", labelVi: "Chỉ cần Accuracy đạt 90% là mô hình đã tốt", isCorrect: false },
    ],
    remediateCourseCode: "AI1",
    remediateHref: "/learn/rooms/ai1-01",
    skillLabelVi: "Pipeline ML sạch & Chống Data Leakage",
  },
] as const;

export function validateTaxonomyIntegrity(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const seen = new Set<string>();
  const facultyIds = new Set(ACADEMY_FACULTIES.map((f) => f.id));
  const majorIds = new Set(ACADEMY_FACULTIES.flatMap((f) => f.majors.map((m) => m.id)));

  for (const course of LEARNING_COURSES) {
    if (seen.has(course.code)) {
      errors.push(`Duplicate courseCode in taxonomy: ${course.code}`);
    }
    seen.add(course.code);
    const placed = COURSE_PLACEMENT[course.code];
    if (!placed) {
      errors.push(`Course ${course.code} has no primary faculty/major mapping`);
      continue;
    }
    if (!facultyIds.has(placed.facultyId)) {
      errors.push(`Course ${course.code} references invalid faculty ${placed.facultyId}`);
    }
    if (!majorIds.has(placed.majorId)) {
      errors.push(`Course ${course.code} references invalid major ${placed.majorId}`);
    }
    const major = getMajorById(placed.majorId);
    if (major && major.facultyId !== placed.facultyId) {
      errors.push(`Course ${course.code} major ${placed.majorId} belongs to ${major.facultyId}, not ${placed.facultyId}`);
    }
    if (![0, 1, 2, 3, 4].includes(placed.tier)) {
      errors.push(`Course ${course.code} has invalid tier ${placed.tier}`);
    }
  }

  for (const code of Object.keys(COURSE_PLACEMENT)) {
    if (!seen.has(code)) {
      errors.push(`Orphan mapping in COURSE_PLACEMENT for non-existent course ${code}`);
    }
  }

  return { ok: errors.length === 0, errors };
}
