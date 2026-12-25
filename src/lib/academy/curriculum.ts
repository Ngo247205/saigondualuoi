import { proPaths,proCourses,proRooms } from "./pro";
import roomsPlanRaw from "../../../docs/academy/rooms.plan.json";
import type {
  CourseLevel,
  LearnerGoalId,
  LearningCourseSpec,
  LearningPathSpec,
  RoomMilestone,
  RoomPlanSpec,
} from "@/lib/academy/types";

export const PUBLISHED_M1_ROOM_IDS = new Set([
  "WEB1-01",
  "JS1-01",
  "SEC1-01",
  "VAPT1-01",
  "AI1-01",
]);

export const LEVEL_LABELS: Record<CourseLevel, string> = {
  "co-ban": "Cơ bản",
  "trung-cap": "Nâng cao",
  "chuyen-sau": "PRO",
};

export const LEARNING_PATHS: readonly LearningPathSpec[] = [
  {
    id: "path-01",
    order: 1,
    slug: "nen-tang-cntt",
    title: "01 · Nền tảng CNTT",
    shortTitle: "Nền tảng CNTT",
    summary: "Máy tính, hệ điều hành, tệp, Terminal, Git và mạng HTTP/DNS/TLS căn bản.",
    goalTags: ["explore", "code", "security"],
    courseCodes: ["IT1", "IT2", "IT3"],
    accent: "sky",
  },
  {
    id: "path-02",
    order: 2,
    slug: "lam-web",
    title: "02 · Làm web (HTML & CSS)",
    shortTitle: "Làm web",
    summary: "HTML có ngữ nghĩa, CSS hệ thống, bố cục responsive và tiếp cận theo WCAG 2.2.",
    goalTags: ["web", "explore"],
    courseCodes: ["WEB1", "WEB2", "WEB3"],
    accent: "teal",
  },
  {
    id: "path-03",
    order: 3,
    slug: "lap-trinh-javascript",
    title: "03 · Lập trình JavaScript",
    shortTitle: "JavaScript",
    summary: "Tư duy hàm, điều kiện, mảng/đối tượng, xử lý dữ liệu lỗi, DOM và TypeScript.",
    goalTags: ["code", "web", "explore"],
    courseCodes: ["JS1", "JS2", "JS3"],
    accent: "amber",
  },
  {
    id: "path-04",
    order: 4,
    slug: "frontend",
    title: "04 · Frontend hiện đại",
    shortTitle: "Frontend",
    summary: "React, Next.js App Router, trạng thái, khả năng tiếp cận và tối ưu hiệu năng.",
    goalTags: ["web", "code"],
    courseCodes: ["FE1", "FE2", "FE3"],
    accent: "indigo",
  },
  {
    id: "path-05",
    order: 5,
    slug: "backend-va-api",
    title: "05 · Backend & API",
    shortTitle: "Backend & API",
    summary: "Node.js, HTTP, validate đầu vào, PostgreSQL giao dịch, phân quyền và hàng đợi.",
    goalTags: ["code"],
    courseCodes: ["BE1", "BE2", "BE3"],
    accent: "sky",
  },
  {
    id: "path-06",
    order: 6,
    slug: "du-lieu-va-sql",
    title: "06 · Dữ liệu & SQL",
    shortTitle: "Dữ liệu & SQL",
    summary: "Thiết kế bảng, SELECT/JOIN, chuẩn hóa, index, RLS và sao lưu phục hồi.",
    goalTags: ["code", "explore"],
    courseCodes: ["DB1", "DB2", "DB3"],
    accent: "teal",
  },
  {
    id: "path-07",
    order: 7,
    slug: "python",
    title: "07 · Lập trình Python",
    shortTitle: "Python",
    summary: "Cú pháp căn bản, làm sạch dữ liệu CSV, kiểm thử và pipeline thống kê tái lập.",
    goalTags: ["code", "explore"],
    courseCodes: ["PY1", "PY2", "PY3"],
    accent: "amber",
  },
  {
    id: "path-08",
    order: 8,
    slug: "cloud-va-devops",
    title: "08 · Cloud & DevOps",
    shortTitle: "Cloud & DevOps",
    summary: "Linux, quy trình build, container, CI, quản lý bí mật, giám sát và rollback.",
    goalTags: ["code", "security"],
    courseCodes: ["OPS1", "OPS2", "OPS3"],
    accent: "indigo",
  },
  {
    id: "path-09",
    order: 9,
    slug: "kiem-thu-phan-mem",
    title: "09 · Kiểm thử phần mềm (QA)",
    shortTitle: "Kiểm thử QA",
    summary: "Tiêu chí chấp nhận, phân lớp ca biên, Unit/Integration/E2E và hồi quy phát hành.",
    goalTags: ["web", "code"],
    courseCodes: ["QA1", "QA2", "QA3"],
    accent: "emerald",
  },
  {
    id: "path-10",
    order: 10,
    slug: "thuat-toan",
    title: "10 · Thuật toán & Cấu trúc dữ liệu",
    shortTitle: "Thuật toán",
    summary: "Độ phức tạp, tìm kiếm, ngăn xếp/hàng đợi, cây/đồ thị và tối ưu lịch trình.",
    goalTags: ["code"],
    courseCodes: ["ALG1", "ALG2", "ALG3"],
    accent: "sky",
  },
  {
    id: "path-11",
    order: 11,
    slug: "du-an-nghe-nghiep",
    title: "11 · Dự án nghề nghiệp",
    shortTitle: "Dự án nghề nghiệp",
    summary: "Đặc tả, ghép giao diện–API–dữ liệu, vận hành an toàn và bảo vệ kỹ thuật.",
    goalTags: ["web", "code", "security"],
    courseCodes: ["CAP1", "CAP2", "CAP3"],
    accent: "indigo",
  },
  {
    id: "path-12",
    order: 12,
    slug: "an-toan-thong-tin",
    title: "12 · An toàn thông tin (Phòng thủ)",
    shortTitle: "An toàn thông tin",
    summary:
      "36 phòng phòng thủ qua 12 chuyên đề: MFA, lập trình an toàn, giám sát SOC và ứng phó sự cố.",
    goalTags: ["security", "explore"],
    courseCodes: ["SEC1", "SEC2", "SEC3", "SEC4"],
    accent: "emerald",
    securityFocus: true,
  },
  {
    id: "path-13",
    order: 13,
    slug: "ai-va-huan-luyen-model",
    title: "13 · AI & Huấn luyện Model (ML / LLM)",
    shortTitle: "AI & Train Model",
    summary:
      "Từ dữ liệu sạch Train/Val/Test không rò rỉ → huấn luyện & tinh chỉnh model → LLMOps, RAG an toàn & đánh giá chuẩn PRO.",
    goalTags: ["ai", "code", "explore"],
    courseCodes: ["AI1", "AI2", "AI3"],
    accent: "rose",
    aiFocus: true,
  },
  {
    id: "path-14",
    order: 14,
    slug: "kiem-thu-bao-mat-va-lo-hong",
    title: "14 · Kiểm thử Lỗ hổng & Bug Report (Test IO / OWASP)",
    shortTitle: "Kiểm thử lỗ hổng (Test IO)",
    summary:
      "Kiểm thử chức năng & bảo mật hợp pháp theo Scope: tái hiện lỗi chuẩn Test IO, OWASP Top 10/ASVS, phân loại CVSS và xác minh bản vá.",
    goalTags: ["security", "web", "explore"],
    courseCodes: ["VAPT1", "VAPT2", "VAPT3"],
    accent: "emerald",
    securityFocus: true,
  },
  {
    id: "path-15",
    order: 15,
    slug: "phat-trien-di-dong",
    title: "15 · Phát triển Di động Đa nền tảng",
    shortTitle: "Mobile App",
    summary:
      "Giao diện di động mượt 60fps, lưu trữ ngoại tuyến, bảo mật lưu token và quy trình phát hành Store.",
    goalTags: ["web", "code"],
    courseCodes: ["MOB1", "MOB2", "MOB3"],
    accent: "sky",
  },
  {
    id: "path-16",
    order: 16,
    slug: "ky-thuat-du-lieu-va-he-thong",
    title: "16 · Kỹ thuật Dữ liệu & System Design PRO",
    shortTitle: "Data & System Design",
    summary:
      "Pipeline ETL/ELT, Data Warehouse, bộ nhớ đệm, cân bằng tải và kiến trúc hệ thống chịu tải cao.",
    goalTags: ["ai", "code"],
    courseCodes: ["DE1", "DE2", "DE3"],
    accent: "indigo",
  },
  {
    id: "path-17",
    order: 17,
    slug: "an-ninh-mang-khong-day-pro",
    title: "17 · An ninh Mạng Không dây & Kiểm định Wi-Fi PRO (Airgorah-Inspired)",
    shortTitle: "An ninh Wi-Fi PRO",
    summary:
      "Khóa học chuyên sâu PREMIUM: kiểm định Wi-Fi thụ động trên mô phỏng GUI kiểu Airgorah (Rust/GTK4/Polkit), phòng thủ 802.11w PMF chống Deauth, bảo vệ 4-Way Handshake/PMKID bằng WPA3-SAE & phát hiện Rogue AP.",
    goalTags: ["security", "explore"],
    courseCodes: ["WIFI1", "WIFI2", "WIFI3"],
    accent: "sky",
    securityFocus: true,
    isPremiumPro: true,
  },
  ...proPaths,
] as const;

export const LEARNING_COURSES: readonly LearningCourseSpec[] = [
  // 01 Nền tảng CNTT
  {
    code: "IT1",
    slug: "it1-nen-tang-may-tinh",
    pathSlug: "nen-tang-cntt",
    title: "IT1 · Máy tính, hệ điều hành & sao lưu tệp",
    level: "co-ban",
    summary: "Hiểu cấu trúc thư mục, bộ nhớ, sao lưu và phục hồi tệp mẫu an toàn.",
    deliverable: "Nộp sơ đồ thư mục và phục hồi một tệp mẫu.",
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 150,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "IT2",
    slug: "it2-terminal-va-git",
    pathSlug: "nen-tang-cntt",
    title: "IT2 · Terminal, quyền tệp & Git",
    level: "trung-cap",
    summary: "Thao tác dòng lệnh, phân quyền tệp, quản lý tiến trình và lịch sử Git.",
    deliverable: "Nộp repo có lịch sử và hướng dẫn chạy.",
    prerequisiteSkillIds: ["it-files-basics"],
    prerequisiteCourseCodes: ["IT1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 180,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "IT3",
    slug: "it3-mang-http-dns-tls",
    pathSlug: "nen-tang-cntt",
    title: "IT3 · DNS, HTTP, TLS & chẩn đoán mạng",
    level: "chuyen-sau",
    summary: "Theo dõi đường đi yêu cầu mạng, mã hóa TLS và chẩn đoán sự cố từ dữ liệu mẫu.",
    deliverable: "Nộp sơ đồ đường đi yêu cầu và báo cáo chẩn đoán từ dữ liệu mẫu.",
    prerequisiteSkillIds: ["it-cli-git"],
    prerequisiteCourseCodes: ["IT2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 210,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 02 Làm web
  {
    code: "WEB1",
    slug: "web1-lam-web-tu-trang-trang",
    pathSlug: "lam-web",
    title: "WEB1 · Làm web từ trang trắng (HTML & CSS căn bản)",
    level: "co-ban",
    summary: "HTML có ngữ nghĩa, biểu mẫu truy cập được bằng bàn phím, CSS biến và lưới responsive.",
    deliverable: "Tạo trang đăng ký câu lạc bộ đọc sách chuẩn ngữ nghĩa, 1 và 3 cột, dùng được bằng bàn phím.",
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "published",
    openRoomsCount: 1,
    plannedRoomsCount: 6,
    estimatedMinutes: 170,
    projectSummary:
      "Tạo trang đăng ký CLB đọc sách có tiêu đề, lịch, ảnh kèm alt phù hợp, biểu mẫu truy cập được, 1 và 3 cột, điều hướng bàn phím.",
    examSummary:
      "Bối cảnh mới trang lịch workshop: sửa thứ tự heading, nhãn form, bố cục hẹp và giải thích cách kiểm (mở ở M3).",
    certificateNote:
      "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (chỉ cấp từ M3 khi hoàn thành đủ 6 phòng, dự án ≥ 75/100 và kỳ thi ≥ 80/100 với thực hành ≥ 42/60).",
  },
  {
    code: "WEB2",
    slug: "web2-bo-cuc-va-component",
    pathSlug: "lam-web",
    title: "WEB2 · Grid, Flexbox, Dark Mode & Accessibility",
    level: "trung-cap",
    summary: "Hệ thống kiểu chữ, component tái sử dụng, chế độ tối và tiêu chuẩn WCAG 2.2.",
    deliverable: "Nộp thư viện giao diện.",
    prerequisiteSkillIds: ["web-html-css-basics"],
    prerequisiteCourseCodes: ["WEB1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 220,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "WEB3",
    slug: "web3-hieu-nang-va-da-thiet-bi",
    pathSlug: "lam-web",
    title: "WEB3 · Hiệu năng tải & kiểm thử người dùng",
    level: "chuyen-sau",
    summary: "Ảnh responsive, tối ưu tải trang, thiết kế đa thiết bị và kiểm thử khả năng dùng.",
    deliverable: "Nộp website 5 trang cùng báo cáo trước/sau.",
    prerequisiteSkillIds: ["web-layout-system"],
    prerequisiteCourseCodes: ["WEB2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 240,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 03 JavaScript
  {
    code: "JS1",
    slug: "js1-javascript-tu-buoc-dau",
    pathSlug: "lap-trinh-javascript",
    title: "JS1 · JavaScript từ bước đầu",
    level: "co-ban",
    summary: "Biến, hàm thuần, điều kiện, mảng, đối tượng, xử lý dữ liệu lỗi và viết ca kiểm thử.",
    deliverable: "Viết bộ hàm lập lịch học theo phút rảnh, không thay đổi dữ liệu đầu vào.",
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "published",
    openRoomsCount: 1,
    plannedRoomsCount: 6,
    estimatedMinutes: 175,
    projectSummary:
      "Viết hàm lập lịch từ số phút rảnh, danh sách bài và trạng thái hoàn thành; giữ thứ tự, không vượt ngân sách, không mutate đầu vào.",
    examSummary:
      "Dữ liệu phân bổ ca học mới gồm danh sách rỗng, ngày nghỉ, thời lượng không hợp lệ (mở ở M3).",
    certificateNote:
      "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (chỉ cấp từ M3 khi đủ 6 phòng, dự án và kỳ thi chính thức).",
  },
  {
    code: "JS2",
    slug: "js2-dom-su-kien-va-async",
    pathSlug: "lap-trinh-javascript",
    title: "JS2 · DOM, sự kiện, Form & Async API mô phỏng",
    level: "trung-cap",
    summary: "Tương tác DOM an toàn, module, bất đồng bộ, gọi API mô phỏng và xử lý trạng thái lỗi.",
    deliverable: "Nộp ứng dụng theo dõi kế hoạch.",
    prerequisiteSkillIds: ["js-fundamentals"],
    prerequisiteCourseCodes: ["JS1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 230,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "JS3",
    slug: "js3-typescript-va-tai-cau-truc",
    pathSlug: "lap-trinh-javascript",
    title: "JS3 · TypeScript, Generics & Kiểm thử",
    level: "chuyen-sau",
    summary: "Định kiểu chặt chẽ, generics, xác thực đầu vào runtime và tái cấu trúc an toàn.",
    deliverable: "Nộp thư viện có API được định kiểu.",
    prerequisiteSkillIds: ["js-dom-async"],
    prerequisiteCourseCodes: ["JS2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 260,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 04 Frontend
  {
    code: "FE1",
    slug: "fe1-react-co-ban",
    pathSlug: "frontend",
    title: "FE1 · React, Props, State & Form",
    level: "co-ban",
    summary: "Xây dựng giao diện theo thành phần, quản lý trạng thái và biểu mẫu tìm kiếm.",
    deliverable: "Nộp catalog có tìm kiếm.",
    prerequisiteSkillIds: ["web-html-css-basics", "js-fundamentals"],
    prerequisiteCourseCodes: ["WEB1", "JS1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 220,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "FE2",
    slug: "fe2-nextjs-app-router",
    pathSlug: "frontend",
    title: "FE2 · Next.js App Router, Cache & Session",
    level: "trung-cap",
    summary: "Server và Client Components, kiểm tra phiên phía máy chủ và quản lý cache an toàn.",
    deliverable: "Nộp cổng học có tài khoản.",
    prerequisiteSkillIds: ["fe-react-basics"],
    prerequisiteCourseCodes: ["FE1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 260,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "FE3",
    slug: "fe3-toi-uu-va-ngoai-tuyen",
    pathSlug: "frontend",
    title: "FE3 · Tiếp cận, tách Bundle & Xung đột đồng thời",
    level: "chuyen-sau",
    summary: "Tối ưu tải, tách bundle, hỗ trợ bàn phím và xử lý xung đột chỉnh sửa đa tab.",
    deliverable: "Nộp trang học ngoại tuyến có xử lý xung đột.",
    prerequisiteSkillIds: ["fe-nextjs"],
    prerequisiteCourseCodes: ["FE2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 280,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 05 Backend & API
  {
    code: "BE1",
    slug: "be1-nodejs-http-validate",
    pathSlug: "backend-va-api",
    title: "BE1 · Node.js, HTTP, Validate & Mã lỗi",
    level: "co-ban",
    summary: "Thiết kế hợp đồng API, xác thực dữ liệu đầu vào và trả mã lỗi nhất quán.",
    deliverable: "Nộp API quản lý bài tập.",
    prerequisiteSkillIds: ["js-fundamentals"],
    prerequisiteCourseCodes: ["JS1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 220,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "BE2",
    slug: "be2-postgresql-giao-dich-phan-quyen",
    pathSlug: "backend-va-api",
    title: "BE2 · PostgreSQL, Giao dịch & Phân quyền",
    level: "trung-cap",
    summary: "Giao dịch nguyên tử, phân quyền phía server và phân trang an toàn.",
    deliverable: "Nộp dịch vụ đăng ký khóa.",
    prerequisiteSkillIds: ["be-http-basics", "db-sql-basics"],
    prerequisiteCourseCodes: ["BE1", "DB1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 250,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "BE3",
    slug: "be3-hang-doi-va-nhat-ky",
    pathSlug: "backend-va-api",
    title: "BE3 · Hàng đợi, Idempotency & Nhật ký cấu trúc",
    level: "chuyen-sau",
    summary: "Xử lý lặp chống trùng, đo tải và dịch vụ chấm mô phỏng không chạy mã tùy ý.",
    deliverable: "Nộp dịch vụ chấm mô phỏng không chạy mã tùy ý.",
    prerequisiteSkillIds: ["be-db-auth"],
    prerequisiteCourseCodes: ["BE2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 280,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 06 Dữ liệu & SQL
  {
    code: "DB1",
    slug: "db1-sql-co-ban",
    pathSlug: "du-lieu-va-sql",
    title: "DB1 · Bảng, Khóa, SELECT, Lọc, Nhóm & JOIN",
    level: "co-ban",
    summary: "Truy vấn dữ liệu quan hệ trên bộ dữ liệu lớp học tổng hợp an toàn.",
    deliverable: "Nộp báo cáo lớp từ bộ dữ liệu giả.",
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 200,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "DB2",
    slug: "db2-chuan-hoa-index-transaction",
    pathSlug: "du-lieu-va-sql",
    title: "DB2 · Chuẩn hóa, Ràng buộc, Index & Transaction",
    level: "trung-cap",
    summary: "Thiết kế lược đồ chặt chẽ, đánh chỉ mục hợp lý và kiểm tra tranh chấp đồng thời.",
    deliverable: "Nộp thiết kế dữ liệu và kiểm tra đồng thời.",
    prerequisiteSkillIds: ["db-sql-basics"],
    prerequisiteCourseCodes: ["DB1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 240,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "DB3",
    slug: "db3-rls-hieu-nang-phuc-hoi",
    pathSlug: "du-lieu-va-sql",
    title: "DB3 · Phân quyền theo hàng (RLS), Kế hoạch truy vấn & Phục hồi",
    level: "chuyen-sau",
    summary: "Xây chính sách RLS, đọc EXPLAIN plan và diễn tập sao lưu/phục hồi trên dữ liệu giả.",
    deliverable: "Nộp báo cáo hiệu năng và phục hồi trên dữ liệu giả.",
    prerequisiteSkillIds: ["db-schema-tx"],
    prerequisiteCourseCodes: ["DB2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 270,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 07 Python
  {
    code: "PY1",
    slug: "py1-python-nhap-mon",
    pathSlug: "python",
    title: "PY1 · Cú pháp, Vòng lặp, Hàm & Đọc lỗi",
    level: "co-ban",
    summary: "Làm quen Python từ đầu, đọc traceback và xây chương trình nhỏ đáng tin cậy.",
    deliverable: "Nộp máy tính chi tiêu mẫu.",
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 190,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "PY2",
    slug: "py2-csv-kiem-thu-va-loi",
    pathSlug: "python",
    title: "PY2 · Module, CSV, Kiểm thử & Xử lý lỗi",
    level: "trung-cap",
    summary: "Tổ chức module, làm sạch dữ liệu bảng và viết kiểm thử tự động.",
    deliverable: "Nộp bộ làm sạch dữ liệu học.",
    prerequisiteSkillIds: ["py-basics"],
    prerequisiteCourseCodes: ["PY1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 230,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "PY3",
    slug: "py3-pipeline-thong-ke",
    pathSlug: "python",
    title: "PY3 · Pipeline tái lập, Thống kê & Trực quan hóa",
    level: "chuyen-sau",
    summary: "Kiểm tra chất lượng dữ liệu, thống kê mô tả và biểu đồ từ dữ liệu đã ẩn danh.",
    deliverable: "Nộp phân tích dữ liệu đã ẩn danh.",
    prerequisiteSkillIds: ["py-csv-testing"],
    prerequisiteCourseCodes: ["PY2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 260,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 08 Cloud & DevOps
  {
    code: "OPS1",
    slug: "ops1-linux-moi-truong-build",
    pathSlug: "cloud-va-devops",
    title: "OPS1 · Linux, Cấu hình môi trường & Quy trình Build",
    level: "co-ban",
    summary: "Biến môi trường an toàn, quản lý dịch vụ Linux và đóng gói bản dựng lặp lại được.",
    deliverable: "Nộp hướng dẫn khởi động một ứng dụng mẫu.",
    prerequisiteSkillIds: ["it-cli-git"],
    prerequisiteCourseCodes: ["IT2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 210,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "OPS2",
    slug: "ops2-container-ci-bi-mat",
    pathSlug: "cloud-va-devops",
    title: "OPS2 · Container, CI & Quản lý bí mật",
    level: "trung-cap",
    summary: "Tách môi trường phát triển/thử/thật, tự động hóa kiểm thử CI và bảo vệ secret.",
    deliverable: "Nộp quy trình kiểm thử và build cục bộ.",
    prerequisiteSkillIds: ["ops-linux-build"],
    prerequisiteCourseCodes: ["OPS1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 250,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "OPS3",
    slug: "ops3-giam-sat-va-rollback",
    pathSlug: "cloud-va-devops",
    title: "OPS3 · Giám sát, Độ tin cậy & Diễn tập Rollback",
    level: "chuyen-sau",
    summary: "Mục tiêu độ tin cậy, triển khai theo đợt và kịch bản quay lui an toàn.",
    deliverable: "Nộp bản diễn tập khôi phục dịch vụ.",
    prerequisiteSkillIds: ["ops-ci-secrets"],
    prerequisiteCourseCodes: ["OPS2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 270,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 09 Kiểm thử phần mềm
  {
    code: "QA1",
    slug: "qa1-tieu-chi-va-ca-bien",
    pathSlug: "kiem-thu-phan-mem",
    title: "QA1 · Tiêu chí chấp nhận, Phân lớp đầu vào & Ca biên",
    level: "co-ban",
    summary: "Phân tích yêu cầu, thiết kế ca kiểm thử biểu mẫu và viết báo lỗi tái hiện được.",
    deliverable: "Nộp bộ test form và báo lỗi tái hiện được.",
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 190,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "QA2",
    slug: "qa2-unit-integration-e2e",
    pathSlug: "kiem-thu-phan-mem",
    title: "QA2 · Unit, Integration & E2E độc lập",
    level: "trung-cap",
    summary: "Tổ chức fixture độc lập và kiểm thử tự động luồng ghi danh.",
    deliverable: "Nộp bộ kiểm tra luồng ghi danh.",
    prerequisiteSkillIds: ["qa-basics", "js-fundamentals"],
    prerequisiteCourseCodes: ["QA1", "JS1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 230,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "QA3",
    slug: "qa3-hoi-quy-a11y-hieu-nang",
    pathSlug: "kiem-thu-phan-mem",
    title: "QA3 · Hồi quy, Ổn định Test, A11y & Ngân sách hiệu năng",
    level: "chuyen-sau",
    summary: "Kiểm soát chất lượng phát hành dựa trên bằng chứng đo được.",
    deliverable: "Nộp báo cáo phát hành có căn cứ.",
    prerequisiteSkillIds: ["qa-automation"],
    prerequisiteCourseCodes: ["QA2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 250,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 10 Thuật toán
  {
    code: "ALG1",
    slug: "alg1-do-phuc-tap-mang-chuoi",
    pathSlug: "thuat-toan",
    title: "ALG1 · Độ phức tạp, Mảng, Chuỗi & Tìm kiếm",
    level: "co-ban",
    summary: "Đánh giá thời gian chạy, xử lý chuỗi tiếng Việt và tìm kiếm hiệu quả.",
    deliverable: "Nộp bộ tìm bài học.",
    prerequisiteSkillIds: ["js-fundamentals"],
    prerequisiteCourseCodes: ["JS1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 210,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "ALG2",
    slug: "alg2-cau-truc-du-lieu-do-thi",
    pathSlug: "thuat-toan",
    title: "ALG2 · Stack, Queue, Map, Cây & Đồ thị",
    level: "trung-cap",
    summary: "Áp dụng đồ thị có hướng để phát hiện vòng lặp điều kiện tiên quyết.",
    deliverable: "Nộp kiểm tra vòng lặp điều kiện tiên quyết.",
    prerequisiteSkillIds: ["alg-basics"],
    prerequisiteCourseCodes: ["ALG1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 250,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "ALG3",
    slug: "alg3-quy-hoach-dong-va-toi-uu",
    pathSlug: "thuat-toan",
    title: "ALG3 · Quy hoạch động, Tham lam & Phân tích đánh đổi",
    level: "chuyen-sau",
    summary: "Giải bài toán xếp lịch có ràng buộc kèm bộ ca kiểm thử chứng minh đúng.",
    deliverable: "Nộp bộ xếp lịch có ràng buộc và kiểm thử.",
    prerequisiteSkillIds: ["alg-graphs"],
    prerequisiteCourseCodes: ["ALG2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 280,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 11 Dự án nghề nghiệp
  {
    code: "CAP1",
    slug: "cap1-dac-ta-va-prototype",
    pathSlug: "du-an-nghe-nghiep",
    title: "CAP1 · Git, Yêu cầu, Thiết kế & Chia việc",
    level: "co-ban",
    summary: "Lập đặc tả chức năng, chia mốc nghiệm thu và xây dựng mẫu thử ban đầu.",
    deliverable: "Nộp đặc tả và prototype.",
    prerequisiteSkillIds: ["web-html-css-basics", "js-fundamentals"],
    prerequisiteCourseCodes: ["WEB1", "JS1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 220,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "CAP2",
    slug: "cap2-tich-hop-san-pham-thu",
    pathSlug: "du-an-nghe-nghiep",
    title: "CAP2 · Ghép Giao diện, API, Dữ liệu & Kiểm thử",
    level: "trung-cap",
    summary: "Tích hợp đầu cuối với tài khoản kiểm thử độc lập và tiêu chí bàn giao.",
    deliverable: "Nộp sản phẩm thử với tài khoản riêng.",
    prerequisiteSkillIds: ["cap-spec"],
    prerequisiteCourseCodes: ["CAP1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 260,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },
  {
    code: "CAP3",
    slug: "cap3-van-hanh-bao-mat-phan-bien",
    pathSlug: "du-an-nghe-nghiep",
    title: "CAP3 · Vận hành, Bảo mật, Phản biện & Bàn giao",
    level: "chuyen-sau",
    summary: "Đánh giá rủi ro, nhật ký quyết định kiến trúc và bảo vệ sản phẩm bằng Slide Studio.",
    deliverable: "Nộp sản phẩm, nhật ký quyết định, Slide bảo vệ và hướng dẫn chạy.",
    prerequisiteSkillIds: ["cap-integration"],
    prerequisiteCourseCodes: ["CAP2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 300,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở khi khóa phát hành).",
  },

  // 12 An toàn thông tin (4 khóa · 36 phòng phòng thủ)
  {
    code: "SEC1",
    slug: "sec1-an-toan-so-co-ban",
    pathSlug: "an-toan-thong-tin",
    title: "SEC1 · An toàn số cơ bản (Tài khoản, Thiết bị & Phản ứng)",
    level: "co-ban",
    summary:
      "9 phòng thực hành phòng thủ qua 3 chuyên đề: bảo vệ danh tính/MFA, thiết bị dùng chung & sao lưu, đọc lịch sử đăng nhập và bàn giao sự cố.",
    deliverable:
      "Nộp kế hoạch bảo vệ lớp học giả lập (phân loại tài sản, bảng quyền, MFA, dự phòng và quy trình mất thiết bị).",
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "published",
    openRoomsCount: 1,
    plannedRoomsCount: 9,
    estimatedMinutes: 245,
    projectSummary:
      "Bảo vệ một lớp học giả gồm chủ lớp, trợ giảng và học viên: phân loại tài sản, bảng quyền, quy trình mất thiết bị và kiểm tra khôi phục.",
    examSummary:
      "Tình huống mới về laptop dùng chung: đọc sự kiện, chọn cách bảo vệ, nêu điều chưa đủ bằng chứng và bước xác minh sau xử lý (mở ở M3).",
    certificateNote:
      "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (không dùng làm chứng chỉ hãng/nhà nước; cấp từ M3 khi đạt đủ 9 phòng, dự án và kỳ thi).",
  },
  {
    code: "SEC2",
    slug: "sec2-an-toan-ung-dung-va-du-lieu",
    pathSlug: "an-toan-thong-tin",
    title: "SEC2 · An toàn ứng dụng & dữ liệu (9 phòng · M4)",
    level: "trung-cap",
    summary:
      "Luồng dữ liệu & ranh giới tin cậy, quyền theo hàng (RLS), đổi vai trò an toàn, hợp đồng API, hiển thị ghi chú an toàn, tệp riêng tư và hồ sơ duyệt phát hành.",
    deliverable: "Nộp bộ yêu cầu an toàn ứng dụng, sơ đồ dữ liệu, bảng quyền và bằng chứng kiểm soát.",
    prerequisiteSkillIds: ["sec-basics", "web-http-basics"],
    prerequisiteCourseCodes: ["SEC1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 9,
    estimatedMinutes: 365,
    projectSummary:
      "Thiết kế cổng nộp bài giả lập: sơ đồ dữ liệu, bảng quyền, luồng tệp riêng, 8 kiểm tra cho phép/từ chối và quyết định phát hành.",
    examSummary:
      "Hệ thống mượn thiết bị của lớp: xác định quyền tạm thời và xử lý yêu cầu gửi lặp.",
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M4).",
  },
  {
    code: "SEC3",
    slug: "sec3-giam-sat-va-phan-tich-su-kien",
    pathSlug: "an-toan-thong-tin",
    title: "SEC3 · Giám sát & phân tích sự kiện (9 phòng · M4)",
    level: "chuyen-sau",
    summary:
      "Chuẩn hóa nhật ký UTC, đường cơ sở hoạt động, chất lượng tín hiệu, xếp hàng cảnh báo, precision/recall, đối chiếu nhiều nguồn, timeline và bảo toàn bằng chứng.",
    deliverable: "Nộp hồ sơ điều tra tổng hợp cùng tóm tắt điều hành và báo cáo kỹ thuật.",
    prerequisiteSkillIds: ["sec-basics"],
    prerequisiteCourseCodes: ["SEC1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 9,
    estimatedMinutes: 390,
    projectSummary:
      "Bộ sự kiện hai múi giờ có khoảng trống: bảng chuẩn hóa, ma trận cảnh báo, timeline có nguồn, phiếu bàn giao và tóm tắt điều hành.",
    examSummary:
      "Bộ dữ liệu mới có bảo trì định kỳ và hai sự kiện chưa đủ bằng chứng cần phân loại có giải thích.",
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M4).",
  },
  {
    code: "SEC4",
    slug: "sec4-van-hanh-an-toan-va-ung-pho",
    pathSlug: "an-toan-thong-tin",
    title: "SEC4 · Đám mây, ứng phó sự cố & phục hồi (9 phòng · M4)",
    level: "chuyen-sau",
    summary:
      "Kiểm kê tài sản dịch vụ, quyền tối thiểu, kiểm soát bản dựng, điều phối sự cố, cô lập tác động, truyền thông, RTO/RPO, diễn tập phục hồi và họp rút kinh nghiệm.",
    deliverable: "Nộp hồ sơ diễn tập phục hồi lớp học giả và kế hoạch 3 việc khắc phục có bằng chứng.",
    prerequisiteSkillIds: ["sec-appsec", "sec-monitoring"],
    prerequisiteCourseCodes: ["SEC2", "SEC3"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 9,
    estimatedMinutes: 455,
    projectSummary:
      "Diễn tập cổng thi bị gián đoạn: danh mục dịch vụ, kế hoạch 3 giai đoạn, báo cáo phục hồi dữ liệu và 3 việc theo dõi.",
    examSummary:
      "Đổi giới hạn RTO/RPO, nguồn dữ liệu khả dụng và yêu cầu nghiệp vụ; đánh giá lại và bảo vệ quyết định.",
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M4).",
  },

  // 13 AI & Huấn luyện Model (Cơ bản → Nâng cao → PRO)
  {
    code: "AI1",
    slug: "ai1-du-lieu-va-huan-luyen-model",
    pathSlug: "ai-va-huan-luyen-model",
    title: "AI1 · Cơ bản: Dữ liệu sạch, Train/Val/Test & Huấn luyện Model đầu tiên",
    level: "co-ban",
    summary:
      "Làm sạch tập dữ liệu, tách Train/Val/Test chống data leakage, chọn Learning Rate/Epochs và đọc biểu đồ Loss + F1/Confusion Matrix.",
    deliverable:
      "Hoàn thành pipeline huấn luyện phân loại không rò rỉ dữ liệu đạt F1 ≥ 0.85 trên tập Test.",
    skills: [
      "Train / Val / Test Split",
      "Chống Data Leakage",
      "Chuẩn hóa đặc trưng (Scaling)",
      "Learning Rate & Epochs",
      "Overfitting vs Underfitting",
      "Precision · Recall · F1-Score",
    ],
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "published",
    openRoomsCount: 1,
    plannedRoomsCount: 3,
    estimatedMinutes: 120,
    projectSummary:
      "Thiết kế pipeline huấn luyện mô hình phân loại trên dữ liệu giả lập lệch lớp, báo cáo biểu đồ Loss, Confusion Matrix và kiểm tra rò rỉ.",
    examSummary:
      "Chẩn đoán 3 cấu hình mô hình lỗi (Leakage, Overfit, Divergence) và chọn phương án sửa đạt chuẩn.",
    certificateNote:
      "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở cấp chính thức từ M3 khi hoàn thành đủ phòng, dự án & thi).",
  },
  {
    code: "AI2",
    slug: "ai2-fine-tuning-va-toi-uu-model",
    pathSlug: "ai-va-huan-luyen-model",
    title: "AI2 · Nâng cao: Fine-tuning, Regularization & Đánh giá mô hình",
    level: "trung-cap",
    summary:
      "Cross-Validation, Dropout/Weight Decay, Early Stopping, Fine-tuning mạng nơ-ron / LoRA và phân tích sai số theo nhóm dữ liệu.",
    deliverable: "Nộp bảng so sánh 4 thử nghiệm Hyperparameter kèm phân tích lỗi từng lớp.",
    skills: [
      "K-Fold Cross-Validation",
      "Early Stopping & Dropout",
      "Fine-tuning & LoRA",
      "Hyperparameter Tuning",
      "Error Analysis & Bias Check",
      "ONNX Export cơ bản",
    ],
    prerequisiteSkillIds: ["ai-basics"],
    prerequisiteCourseCodes: ["AI1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 260,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M5).",
  },
  {
    code: "AI3",
    slug: "ai3-llmops-rag-va-trien-khai-pro",
    pathSlug: "ai-va-huan-luyen-model",
    title: "AI3 · PRO: RAG an toàn, Chống Prompt Injection & LLMOps Production",
    level: "chuyen-sau",
    summary:
      "Kiến trúc RAG có kiểm soát quyền, lượng tử hóa (Quantization), đánh giá Hallucination, chống Prompt Injection và giám sát Data Drift.",
    deliverable: "Nộp kiến trúc triển khai model kèm bộ kiểm thử đánh giá tự động và guardrails.",
    skills: [
      "RAG & Vector Indexing",
      "OWASP LLM Top 10 Guardrails",
      "Model Quantization (INT8/FP16)",
      "Eval Harness & Hallucination Check",
      "Data Drift Monitoring",
      "Tối ưu Latency & Chi phí GPU",
    ],
    prerequisiteSkillIds: ["ai-finetuning"],
    prerequisiteCourseCodes: ["AI2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 320,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M5).",
  },

  // 14 Kiểm thử Lỗ hổng & Bug Report chuẩn Test IO / OWASP (Cơ bản → Nâng cao → PRO)
  {
    code: "VAPT1",
    slug: "vapt1-kiem-thu-lo-hong-chuan-test-io",
    pathSlug: "kiem-thu-bao-mat-va-lo-hong",
    title: "VAPT1 · Cơ bản: Kiểm thử QA & Lỗ hổng theo Scope chuẩn Test IO / OWASP",
    level: "co-ban",
    summary:
      "Đọc Rules of Engagement & Scope, phát hiện lỗi phân quyền IDOR/BOLA trên mô hình giả lập, phân loại mức độ và viết báo cáo tái hiện chuẩn Test IO.",
    deliverable:
      "Nộp báo cáo lỗ hổng hợp lệ trong phạm vi có bằng chứng PoC an toàn và tiêu chí kiểm lại sau vá.",
    skills: [
      "Scope & Rules of Engagement",
      "Bug Report chuẩn Test IO",
      "OWASP A01 Broken Access Control",
      "IDOR / BOLA trên mô hình giả",
      "Severity Triage (Low/Med/High)",
      "Kiểm thử hồi quy sau vá",
    ],
    prerequisiteSkillIds: [],
    prerequisiteCourseCodes: [],
    publishStatus: "published",
    openRoomsCount: 1,
    plannedRoomsCount: 3,
    estimatedMinutes: 130,
    projectSummary:
      "Thực hiện vòng kiểm thử hộp xám trên cổng học tập giả lập: lọc lỗi trùng, loại Out-of-Scope và nộp 3 báo cáo đạt chuẩn duyệt.",
    examSummary:
      "Đọc log API mô phỏng mới, phân loại đúng lỗ hổng, chấm mức độ và chọn bản vá triệt để phía server.",
    certificateNote:
      "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (đào tạo kiểm thử hợp pháp & phòng thủ; mở cấp từ M3).",
  },
  {
    code: "VAPT2",
    slug: "vapt2-phan-tich-owasp-asvs-web-api",
    pathSlug: "kiem-thu-bao-mat-va-lo-hong",
    title: "VAPT2 · Nâng cao: Kiểm thử Web/API theo OWASP ASVS (Auth, Injection, SSRF)",
    level: "trung-cap",
    summary:
      "Rà soát phiên đăng nhập/JWT/MFA, XSS/CSP, SQL/NoSQL Injection, CSRF, Upload tệp và Race Condition trên môi trường mô phỏng an toàn.",
    deliverable: "Nộp bảng kiểm OWASP ASVS L2 hoàn chỉnh với bằng chứng cho phép/từ chối.",
    skills: [
      "OWASP ASVS Level 2",
      "Session, JWT & MFA Bypass Check",
      "XSS & Content-Security-Policy",
      "Parameterized Queries & ORM Safety",
      "File Upload & Path Traversal Check",
      "Race Condition & Idempotency",
    ],
    prerequisiteSkillIds: ["vapt-basics", "sec-basics"],
    prerequisiteCourseCodes: ["VAPT1", "SEC1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 280,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M4).",
  },
  {
    code: "VAPT3",
    slug: "vapt3-cvss-va-dieu-phoi-va-lo-hong-pro",
    pathSlug: "kiem-thu-bao-mat-va-lo-hong",
    title: "VAPT3 · PRO: Chấm điểm CVSS v4, Thiết kế Bản vá & VDP Doanh nghiệp",
    level: "chuyen-sau",
    summary:
      "Tính điểm CVSS v4 chính xác, điều phối xử lý lỗ hổng (VDP/Triage), viết test tự động chặn tái diễn và xác minh bản vá trước phát hành.",
    deliverable: "Nộp hồ sơ Triage + bản vá phòng thủ + báo cáo xác minh tái kiểm thử (Retest).",
    skills: [
      "CVSS v4 Vector Scoring",
      "Vulnerability Disclosure Policy (VDP)",
      "Secure Code Patch Design",
      "Security Regression Tests (CI)",
      "Retest & Closure Evidence",
      "Threat Modeling (STRIDE)",
    ],
    prerequisiteSkillIds: ["vapt-asvs"],
    prerequisiteCourseCodes: ["VAPT2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 310,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M4).",
  },

  // 15 Mobile App (Cơ bản → Nâng cao → PRO)
  {
    code: "MOB1",
    slug: "mob1-giao-dien-di-dong-co-ban",
    pathSlug: "phat-trien-di-dong",
    title: "MOB1 · Cơ bản: Bố cục Di động, Điều hướng & Cảm ứng",
    level: "co-ban",
    summary: "Thiết kế giao diện cảm ứng, vùng an toàn (Safe Area), danh sách cuộn và điều hướng đa màn hình.",
    deliverable: "Nộp ứng dụng danh mục học tập chạy mượt trên màn hình 360–430px.",
    skills: ["Mobile Layout & Safe Area", "Navigation Stack & Tabs", "Touch Gestures", "Form Validation"],
    prerequisiteSkillIds: ["js-fundamentals"],
    prerequisiteCourseCodes: ["JS1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 210,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M5).",
  },
  {
    code: "MOB2",
    slug: "mob2-offline-storage-va-api",
    pathSlug: "phat-trien-di-dong",
    title: "MOB2 · Nâng cao: Offline-First, Cache & Đồng bộ API",
    level: "trung-cap",
    summary: "Lưu trữ cục bộ an toàn, hàng đợi gửi lại khi mất mạng và tối ưu danh sách lớn.",
    deliverable: "Nộp ứng dụng ghi chú học tập hoạt động khi mất mạng.",
    skills: ["Offline Storage", "Optimistic UI", "Retry Queue", "List Virtualization"],
    prerequisiteSkillIds: ["mob-basics"],
    prerequisiteCourseCodes: ["MOB1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 250,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M5).",
  },
  {
    code: "MOB3",
    slug: "mob3-bao-mat-hieu-nang-va-store-pro",
    pathSlug: "phat-trien-di-dong",
    title: "MOB3 · PRO: Bảo mật Di động (MASVS), 60fps & Phát hành Store",
    level: "chuyen-sau",
    summary: "Lưu token an toàn theo OWASP MASVS, đo khung hình 60fps, crash reporting và quy trình phát hành.",
    deliverable: "Nộp bảng kiểm bảo mật di động + hồ sơ tối ưu hiệu năng trước phát hành.",
    skills: ["OWASP MASVS", "Secure Keychain/Keystore", "60fps Profiling", "Release Pipeline"],
    prerequisiteSkillIds: ["mob-offline"],
    prerequisiteCourseCodes: ["MOB2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 280,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M5).",
  },

  // 16 Kỹ thuật Dữ liệu & System Design (Cơ bản → Nâng cao → PRO)
  {
    code: "DE1",
    slug: "de1-etl-va-lam-sach-du-lieu",
    pathSlug: "ky-thuat-du-lieu-va-he-thong",
    title: "DE1 · Cơ bản: Luồng ETL/ELT, Chuẩn hóa & Kiểm định Dữ liệu",
    level: "co-ban",
    summary: "Xây luồng nạp dữ liệu có schema, phát hiện bản ghi trùng/lỗi và ẩn danh dữ liệu nhạy cảm.",
    deliverable: "Nộp pipeline ETL mẫu có báo cáo kiểm định chất lượng dữ liệu.",
    skills: ["ETL / ELT Patterns", "Schema Validation", "Deduplication", "PII Masking"],
    prerequisiteSkillIds: ["db-sql-basics"],
    prerequisiteCourseCodes: ["DB1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 220,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M5).",
  },
  {
    code: "DE2",
    slug: "de2-data-warehouse-va-phan-vung",
    pathSlug: "ky-thuat-du-lieu-va-he-thong",
    title: "DE2 · Nâng cao: Star Schema, Partitioning & Orchestration",
    level: "trung-cap",
    summary: "Thiết kế kho dữ liệu phân tích, phân vùng theo thời gian và lập lịch tác vụ có retry an toàn.",
    deliverable: "Nộp lược đồ kho dữ liệu phân tích kèm truy vấn tối ưu.",
    skills: ["Star Schema", "Table Partitioning", "DAG Orchestration", "Backfill & Idempotency"],
    prerequisiteSkillIds: ["de-etl"],
    prerequisiteCourseCodes: ["DE1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 260,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M5).",
  },
  {
    code: "DE3",
    slug: "de3-system-design-chiu-tai-cao-pro",
    pathSlug: "ky-thuat-du-lieu-va-he-thong",
    title: "DE3 · PRO: System Design chịu tải cao, Cache, Queue & Observability",
    level: "chuyen-sau",
    summary: "Thiết kế kiến trúc phân tán, chiến lược Cache, Rate Limiting, Circuit Breaker và SLO/SLI.",
    deliverable: "Nộp hồ sơ System Design + kịch bản chịu lỗi (Failure Modes) cho hệ thống học trực tuyến.",
    skills: ["Load Balancing & CDN", "Redis Cache Strategies", "Message Queues & Outbox", "Rate Limiting & Backpressure", "SLO / SLI & Tracing"],
    prerequisiteSkillIds: ["de-warehouse"],
    prerequisiteCourseCodes: ["DE2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 300,
    certificateNote: "Chứng nhận hoàn thành khóa học nội bộ saigondualuoi (mở ở M5).",
  },

  // 17 An ninh Mạng Không dây & Kiểm định Wi-Fi PRO (PREMIUM · Airgorah-Inspired)
  {
    code: "WIFI1",
    slug: "wifi1-kiem-dinh-wi-fi-va-polkit-pro",
    pathSlug: "an-ninh-mang-khong-day-pro",
    title: "WIFI1 · PRO: Kiểm định Wi-Fi thụ động, Kiến trúc Polkit & Gia cố 802.11",
    level: "trung-cap",
    summary:
      "Lấy cảm hứng từ kiến trúc công cụ mở Airgorah (Rust + GTK4 + tách quyền Polkit): quan sát thụ động AP & Client trong phòng lab giả lập, tuân thủ phạm vi pháp lý, bật 802.11w PMF chống Deauth và nâng cấp WPA3-SAE.",
    deliverable:
      "Hoàn thành báo cáo kiểm định & gia cố 5 AP phòng lab giả lập đạt 100/100 điểm phòng thủ không vi phạm Out-of-Scope.",
    skills: [
      "Kiến trúc Tách quyền Polkit (Airgorah)",
      "Quét thụ động 802.11 & BSSID/RSSI",
      "Phạm vi kiểm định hợp pháp (RoE)",
      "Phòng thủ 802.11w PMF chống Deauth",
      "WPA3-SAE & Tắt WEP/WPS",
      "Cách ly VLAN IoT & Client Isolation",
    ],
    prerequisiteSkillIds: ["sec-basics"],
    prerequisiteCourseCodes: ["SEC1"],
    publishStatus: "published",
    openRoomsCount: 1,
    plannedRoomsCount: 3,
    estimatedMinutes: 140,
    projectSummary:
      "Đánh giá an ninh mạng không dây cho văn phòng giả lập 5 AP: kiểm kê mã hóa, tách quyền công cụ kiểm định, xây kế hoạch chuyển đổi sang WPA3-SAE/802.1X và xác minh hồi quy.",
    examSummary:
      "Phân tích ảnh chụp telemetry AP/Client mới có lẫn AP hàng xóm Out-of-Scope và 1 Rogue AP; lập kế hoạch gia cố đạt chuẩn NIST SP 800-153.",
    certificateNote:
      "Chứng nhận chuyên sâu Wi-Fi Security PRO nội bộ saigondualuoi (mở cấp chính thức ở mốc M3–M4).",
    isPremiumPro: true,
  },
  {
    code: "WIFI2",
    slug: "wifi2-phong-thu-handshake-pmkid-wpa3",
    pathSlug: "an-ninh-mang-khong-day-pro",
    title: "WIFI2 · PRO: Bảo vệ EAPOL 4-Way Handshake, PMKID & Triển khai 802.1X",
    level: "chuyen-sau",
    summary:
      "Giải phẫu chu trình EAPOL M1–M4 và RSN PMKID dưới góc độ phòng thủ, phân tích độ mạnh khóa, triển khai WPA3-SAE Dragonfly và hạ tầng chứng chỉ EAP-TLS RADIUS.",
    deliverable:
      "Nộp kiến trúc chuyển đổi từ WPA2-PSK sang WPA3-Enterprise 802.1X kèm kiểm thử PMF.",
    skills: [
      "EAPOL 4-Way Handshake Anatomy",
      "PMKID & RSN IE Defense",
      "WPA3-SAE (Dragonfly) Forward Secrecy",
      "802.1X / EAP-TLS & RADIUS",
      "Passphrase Entropy Policy",
    ],
    prerequisiteSkillIds: ["wifi-audit-core"],
    prerequisiteCourseCodes: ["WIFI1"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 240,
    certificateNote: "Chứng nhận chuyên sâu Wi-Fi Security PRO nội bộ saigondualuoi (mở ở M4).",
    isPremiumPro: true,
  },
  {
    code: "WIFI3",
    slug: "wifi3-wids-rogue-ap-va-ung-cuu-khong-day",
    pathSlug: "an-ninh-mang-khong-day-pro",
    title: "WIFI3 · PRO Mastery: WIDS Phát hiện Rogue AP / Evil Twin & Ứng cứu Sự cố",
    level: "chuyen-sau",
    summary:
      "Xây luật giám sát WIDS phát hiện bất thường khung Deauth, BSSID giả mạo (Evil Twin), quy trình cô lập thiết bị và lập báo cáo điều hành chuẩn NIST SP 800-153.",
    deliverable:
      "Nộp playbook phát hiện & cô lập sự cố Evil Twin trên tập log 802.11 giả lập.",
    skills: [
      "WIDS / WIPS Alert Engineering",
      "Evil Twin & Rogue AP Detection",
      "Deauth Flood Anomaly Thresholds",
      "NIST SP 800-153 Wireless Audit",
      "Incident Containment & Recovery",
    ],
    prerequisiteSkillIds: ["wifi-wpa3-enterprise"],
    prerequisiteCourseCodes: ["WIFI2"],
    publishStatus: "planned",
    openRoomsCount: 0,
    plannedRoomsCount: 0,
    estimatedMinutes: 280,
    certificateNote: "Chứng nhận chuyên sâu Wi-Fi Security PRO nội bộ saigondualuoi (mở ở M4).",
    isPremiumPro: true,
  },
  ...proCourses,
] as const;

const EXTRA_MODERN_ROOM_PLANS: readonly RoomPlanSpec[] = [
  {
    id: "VAPT1-01",
    slug: "vapt1-01",
    course: "VAPT1",
    module: "Kiểm thử lỗ hổng chuẩn Test IO / OWASP",
    minutes: 20,
    title: "Báo cáo lỗ hổng IDOR theo Scope chuẩn Test IO",
    input: "3 mẫu request/response HTTP giả lập từ cổng học viên hư cấu + bảng Rules of Engagement",
    task: "Kiểm tra phạm vi Scope, phân loại OWASP A01, đánh giá mức độ, chọn bản vá server/RLS và viết bước tái hiện",
    acceptance: "Không chạm Out-of-Scope, phân loại đúng A01 IDOR/BOLA mức High, chọn vá RLS/server (không ẩn UI/Base64)",
    milestone: "M1",
    status: "published",
    exerciseKind: "vapt_triage",
  },
  {
    id: "VAPT1-02",
    slug: "vapt1-02",
    course: "VAPT1",
    module: "Kiểm thử lỗ hổng chuẩn Test IO / OWASP",
    minutes: 30,
    title: "Phân loại lỗi trùng, False Positive & bằng chứng PoC an toàn",
    input: "8 phiếu báo lỗi giả lập gồm lỗi trùng, lỗi môi trường và 2 lỗi thật về phiên đăng nhập",
    task: "Gộp phiếu trùng, loại báo cáo thiếu bằng chứng và chuẩn hóa mô tả ảnh hưởng",
    acceptance: "Không đánh đồng hành vi thiết kế với lỗ hổng, giữ đủ bước tái hiện tối thiểu",
    milestone: "M4",
    status: "planned",
  },
  {
    id: "VAPT1-03",
    slug: "vapt1-03",
    course: "VAPT1",
    module: "Kiểm thử lỗ hổng chuẩn Test IO / OWASP",
    minutes: 35,
    title: "Kiểm thử lại bản vá (Retest) & khóa tái diễn",
    input: "Phiên bản API trước vá và sau vá kèm bộ 6 ca kiểm tra biên",
    task: "Xác nhận bản vá chặn cả đường trực tiếp lẫn biên cạnh và đề xuất test hồi quy CI",
    acceptance: "Phát hiện bản vá chỉ chặn một nửa (ví dụ vá GET nhưng quên PATCH)",
    milestone: "M4",
    status: "planned",
  },
  {
    id: "AI1-01",
    slug: "ai1-01",
    course: "AI1",
    module: "Dữ liệu & Huấn luyện Model AI",
    minutes: 20,
    title: "Tách Train/Val/Test & Huấn luyện Model không rò rỉ",
    input: "Bộ dữ liệu giả lập 2.000 mẫu lệch lớp (90/10) và bảng cấu hình huấn luyện trực quan",
    task: "Chọn tỷ lệ chia dữ liệu, chống Data Leakage khi chuẩn hóa, chỉnh Learning Rate/Epochs và đọc biểu đồ Loss + F1",
    acceptance: "Không Data Leakage, tránh Underfitting/Overfitting/Divergence, dùng F1/Precision/Recall thay vì chỉ Accuracy",
    milestone: "M1",
    status: "published",
    exerciseKind: "ai_training",
  },
  {
    id: "AI1-02",
    slug: "ai1-02",
    course: "AI1",
    module: "Dữ liệu & Huấn luyện Model AI",
    minutes: 30,
    title: "Đọc Confusion Matrix & điều chỉnh ngưỡng quyết định (Threshold)",
    input: "Bảng dự đoán xác suất trên dữ liệu giả lập cảnh báo bất thường",
    task: "Cân bằng False Positive / False Negative theo yêu cầu nghiệp vụ",
    acceptance: "Giải thích đánh đổi Precision–Recall và chọn ngưỡng phù hợp chi phí lỗi",
    milestone: "M5",
    status: "planned",
  },
  {
    id: "AI1-03",
    slug: "ai1-03",
    course: "AI1",
    module: "Dữ liệu & Huấn luyện Model AI",
    minutes: 35,
    title: "Kiểm thử chất lượng dữ liệu & phát hiện lệch phân phối (Drift)",
    input: "2 ảnh chụp dữ liệu huấn luyện và dữ liệu vận hành giả lập",
    task: "Phát hiện cột thiếu, ngoại lai và dịch chuyển phân phối làm tụt F1",
    acceptance: "Lập quy tắc kiểm tra dữ liệu đầu vào trước khi huấn luyện lại",
    milestone: "M5",
    status: "planned",
  },
  {
    id: "WIFI1-01",
    slug: "wifi1-01",
    course: "WIFI1",
    module: "An ninh Mạng Không dây PRO (Airgorah-Inspired)",
    minutes: 25,
    title: "Kiểm định Wi-Fi thụ động, Tách quyền Polkit & Gia cố WPA3/PMF",
    input:
      "Bảng điều khiển mô phỏng GUI kiểu Airgorah (Rust/GTK4/Polkit) với 5 AP giả lập (02:xx MAC), danh sách Client và trạng thái 802.11w PMF/WPS",
    task: "Chọn kiến trúc tách quyền Polkit, khoanh đúng 3 AP rủi ro IN-SCOPE (bỏ qua mạng hàng xóm), bật 802.11w PMF chống Deauth và nâng cấp WPA3-SAE/tắt WPS",
    acceptance:
      "Không chạy GUI quyền root, không chạm AP Out-of-Scope, bác bỏ biện pháp giả (ẩn SSID/lọc MAC/giữ WEP) và đạt điểm phòng thủ ≥ 80/100",
    milestone: "M1",
    status: "published",
    exerciseKind: "wifi_audit",
    isPremiumPro: true,
  },
  {
    id: "WIFI1-02",
    slug: "wifi1-02",
    course: "WIFI1",
    module: "An ninh Mạng Không dây PRO (Airgorah-Inspired)",
    minutes: 30,
    title: "Giải phẫu EAPOL 4-Way Handshake & PMKID dưới góc độ phòng thủ",
    input: "Nhật ký trao đổi khung EAPOL M1–M4 giả lập giữa 2 AP (WPA2-PSK yếu vs WPA3-SAE)",
    task: "So sánh bề mặt lộ mật khẩu ngoại tuyến và chứng minh cơ chế bảo vệ Forward Secrecy của WPA3-SAE",
    acceptance: "Chỉ rõ lý do tắt PMKID caching / nâng cấp SAE ngăn chặn dò từ điển ngoại tuyến",
    milestone: "M4",
    status: "planned",
    isPremiumPro: true,
  },
  {
    id: "WIFI1-03",
    slug: "wifi1-03",
    course: "WIFI1",
    module: "An ninh Mạng Không dây PRO (Airgorah-Inspired)",
    minutes: 35,
    title: "Phát hiện Rogue AP / Evil Twin & cấu hình cảnh báo WIDS",
    input: "Bảng telemetry 802.11 giả lập có 1 AP trùng ESSID nhưng lệch BSSID, kênh và thiếu PMF",
    task: "Đối chiếu BSSID/OUI/kênh để xác định Evil Twin và viết quy tắc cảnh báo WIDS + cô lập",
    acceptance: "Phân biệt đúng AP hợp lệ với Rogue AP và đề xuất bước ứng cứu không gây gián đoạn diện rộng",
    milestone: "M4",
    status: "planned",
    isPremiumPro: true,
  },
];

export const ROOM_PLANS: readonly RoomPlanSpec[] = [
  ...(
    roomsPlanRaw as Array<{
      id: string;
      course: string;
      module: string;
      minutes: number;
      title: string;
      input: string;
      task: string;
      acceptance: string;
      milestone: RoomMilestone;
      status: string;
    }>
  ).map((raw) => {
    const isM1 = PUBLISHED_M1_ROOM_IDS.has(raw.id);
    const exerciseKind =
      raw.id === "WEB1-01"
        ? ("html_structure" as const)
        : raw.id === "JS1-01"
          ? ("js_contract" as const)
          : raw.id === "SEC1-01"
            ? ("sec_simulation" as const)
            : undefined;
    return {
      id: raw.id,
      slug: raw.id.toLowerCase(),
      course: raw.course,
      module: raw.module,
      minutes: raw.minutes,
      title: raw.title,
      input: raw.input,
      task: raw.task,
      acceptance: raw.acceptance,
      milestone: raw.milestone,
      status: (isM1 ? "published" : "planned") as "published" | "planned",
      exerciseKind,
    };
  }),
  ...EXTRA_MODERN_ROOM_PLANS,
  ...proRooms,
];

export function normalizeVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

const SEARCH_SYNONYMS: Record<string, string[]> = {
  "bao mat": ["an toan thong tin", "sec", "vapt", "wifi", "phong thu", "mfa", "rls", "owasp", "lo hong", "pmf", "wpa3"],
  "an toan": ["bao mat", "sec", "vapt", "wifi", "phong thu"],
  "an ninh mang": ["bao mat", "an toan thong tin", "wifi", "vapt", "sec", "airgorah", "wpa3", "pmf"],
  security: ["an toan thong tin", "bao mat", "sec", "vapt", "wifi"],
  cyber: ["an toan thong tin", "bao mat", "sec", "vapt", "wifi", "airgorah"],
  airgorah: ["wifi1", "wifi2", "wifi3", "an ninh mang khong day", "polkit", "pmf", "wpa3"],
  wifi: ["wifi1", "wifi2", "wifi3", "airgorah", "802.11", "wpa3", "pmf", "khong day"],
  "wi-fi": ["wifi1", "wifi2", "wifi3", "airgorah", "wpa3", "pmf"],
  "khong day": ["wifi1", "wifi2", "wifi3", "airgorah", "wpa3", "pmf"],
  wpa3: ["wifi1", "wifi2", "wifi3", "pmf", "sae"],
  pmf: ["wifi1", "wifi2", "802.11w", "deauth"],
  deauth: ["wifi1", "wifi3", "pmf", "wids"],
  handshake: ["wifi1", "wifi2", "pmkid", "eapol", "wpa3"],
  pmkid: ["wifi1", "wifi2", "handshake", "wpa3"],
  polkit: ["wifi1", "airgorah"],
  "test io": ["vapt", "qa", "kiem thu", "lo hong", "bug report", "idor", "owasp"],
  "lo hong": ["vapt", "owasp", "idor", "bao mat", "kiem thu"],
  "bug bounty": ["vapt", "owasp", "scope", "lo hong"],
  pentest: ["vapt", "owasp", "sec2", "lo hong"],
  ai: ["ai1", "ai2", "ai3", "model", "train", "llm", "rag", "ml"],
  "train model": ["ai1", "ai2", "ai3", "huan luyen", "loss", "f1"],
  model: ["ai1", "ai2", "ai3", "huan luyen"],
  llm: ["ai3", "rag", "prompt"],
  mobile: ["mob1", "mob2", "mob3", "di dong"],
  web: ["html", "css", "web1", "lam web"],
  html: ["web1", "lam web", "the"],
  css: ["web1", "web2", "lam web"],
  js: ["javascript", "js1", "ham"],
  javascript: ["js1", "js2", "js3", "lap trinh"],
  code: ["javascript", "python", "html", "lap trinh"],
};

export const COURSE_DEFAULT_SKILLS: Record<string, string[]> = {
  IT1: ["Kiến trúc máy tính", "Hệ điều hành", "Hệ thống tệp", "Sao lưu & Khôi phục"],
  IT2: ["Linux/Bash CLI", "Quyền tệp (chmod)", "Tiến trình", "Git Branch & PR"],
  IT3: ["DNS & TCP/IP", "HTTP/HTTPS & TLS", "Chẩn đoán mạng", "Wireshark cơ bản (mô phỏng)"],
  WEB1: ["Semantic HTML5", "Accessible Forms", "CSS Variables", "Responsive Grid", "WCAG 2.2"],
  WEB2: ["Flexbox & CSS Grid Pro", "Design Tokens", "Dark Mode", "Component Patterns"],
  WEB3: ["Core Web Vitals", "Responsive Images", "A11y Audit", "Cross-device QA"],
  JS1: ["Biến & Kiểu dữ liệu", "Hàm thuần (Pure Fn)", "Array & Object", "Xử lý ca biên", "Unit Test"],
  JS2: ["DOM & Events", "Async/Await & Fetch", "Error Handling", "ES Modules"],
  JS3: ["TypeScript Strict", "Generics & Zod", "Refactoring", "API Contract Types"],
  FE1: ["React 19 Components", "Props & State", "Controlled Forms", "Search & Filter"],
  FE2: ["Next.js App Router", "Server & Client Components", "Auth Session", "Caching"],
  FE3: ["Bundle Splitting", "Offline & Conflict UI", "A11y Keyboard", "Concurrency"],
  BE1: ["Node.js Runtime", "REST API Design", "Input Validation", "HTTP Status & Errors"],
  BE2: ["PostgreSQL Transactions", "RBAC & Auth", "Cursor Pagination", "Audit Logs"],
  BE3: ["Queues & Workers", "Idempotency Keys", "Structured Logging", "Load Control"],
  DB1: ["Relational Tables", "Primary/Foreign Keys", "SELECT & JOIN", "GROUP BY"],
  DB2: ["Normalization", "Constraints & Indexes", "ACID & Locking", "Migrations"],
  DB3: ["Postgres RLS", "EXPLAIN ANALYZE", "Backup & PITR Restore", "Zero-downtime Schema"],
  PY1: ["Python Syntax", "Functions & Loops", "Traceback Reading", "Data Structures"],
  PY2: ["CSV & JSON Cleaning", "Pytest", "Modules & Typing", "Exception Handling"],
  PY3: ["Reproducible Pipelines", "Descriptive Stats", "Data Quality Checks", "Visualization"],
  OPS1: ["Linux Services", "Env Config", "Build Pipeline", "Process Monitoring"],
  OPS2: ["Docker Containers", "CI/CD Workflows", "Secrets Management", "Staging/Prod Split"],
  OPS3: ["SLI / SLO Monitoring", "Canary Deploy", "Rollback Drills", "Incident Runbooks"],
  QA1: ["Test Cases & Equivalence", "Boundary Analysis", "Bug Report Triage", "Checklist QA"],
  QA2: ["Unit & Integration Tests", "E2E Playwright", "Isolated Fixtures", "API Testing"],
  QA3: ["Regression Suites", "Flaky Test Fixes", "A11y & Perf Budget", "Release Gate"],
  ALG1: ["Big-O Complexity", "Arrays & Strings", "Binary Search", "Two Pointers"],
  ALG2: ["Stack & Queue", "Hash Map", "Trees & Graphs", "Cycle Detection (DAG)"],
  ALG3: ["Dynamic Programming", "Greedy & Tradeoffs", "Scheduling Constraints", "Proof Tests"],
  CAP1: ["Product Spec", "Wireframe & Prototype", "Git Workflow", "Task Breakdown"],
  CAP2: ["End-to-End Integration", "Multi-account QA", "API + DB Sync", "Handover Docs"],
  CAP3: ["Security Hardening", "Architecture Decision Log", "Defense Slides", "Production Readiness"],
  SEC1: ["MFA & Session Hygiene", "Phishing Triage", "Least Privilege", "Backup Verification", "Incident Handoff"],
  SEC2: ["Data Flow & Trust Boundaries", "Postgres RLS", "Safe API Contracts", "XSS/Upload Defense", "Release Gate"],
  SEC3: ["UTC Log Normalization", "Activity Baselines", "Alert Triage", "Precision/Recall", "Chain of Custody"],
  SEC4: ["Service Asset Inventory", "Minimal Service IAM", "Incident Command", "RTO / RPO Recovery", "Post-mortem"],
};

export function getCourseSkills(course: LearningCourseSpec): string[] {
  return course.skills && course.skills.length > 0
    ? course.skills
    : COURSE_DEFAULT_SKILLS[course.code] ?? [];
}

export function expandQueryTerms(rawQuery: string): string[] {
  const norm = normalizeVietnamese(rawQuery);
  if (!norm) return [];
  // Exact room IDs (e.g. WEB1-01, JS1-01, SEC1-01, VAPT1-01, AI1-01) should not expand to broad topic synonyms.
  if (/^[a-z]+\d+-\d+$/.test(norm)) {
    return [norm];
  }
  const terms = new Set<string>([norm]);
  const padded = ` ${norm.replace(/[^a-z0-9]+/g, " ").trim()} `;
  for (const [key, expansions] of Object.entries(SEARCH_SYNONYMS)) {
    const normKey = key.replace(/[^a-z0-9]+/g, " ").trim();
    if (normKey && padded.includes(` ${normKey} `)) {
      expansions.forEach((t) => terms.add(t));
    }
  }
  return [...terms];
}

export function getPathBySlug(slug: string): LearningPathSpec | undefined {
  return LEARNING_PATHS.find((p) => p.slug === slug);
}

export function getCourseBySlug(slug: string): LearningCourseSpec | undefined {
  return LEARNING_COURSES.find((c) => c.slug === slug || c.code.toLowerCase() === slug.toLowerCase());
}

export function getCourseByCode(code: string): LearningCourseSpec | undefined {
  return LEARNING_COURSES.find((c) => c.code === code);
}

export function getCoursesForPath(pathSlug: string): LearningCourseSpec[] {
  return LEARNING_COURSES.filter((c) => c.pathSlug === pathSlug);
}

export function getRoomsForCourse(courseCode: string): RoomPlanSpec[] {
  return ROOM_PLANS.filter((r) => r.course === courseCode);
}

export function getRoomPlanBySlug(slug: string): RoomPlanSpec | undefined {
  const lower = slug.toLowerCase();
  return ROOM_PLANS.find((r) => r.slug === lower || r.id.toLowerCase() === lower);
}

export function getAcademyStats() {
  const openRooms = ROOM_PLANS.filter((r) => r.status === "published");
  const openCourses = LEARNING_COURSES.filter((c) => c.openRoomsCount > 0);
  const securityRooms = ROOM_PLANS.filter((r) => r.course.startsWith("SEC"));
  return {
    totalPaths: LEARNING_PATHS.length,
    plannedCourses: LEARNING_COURSES.length,
    openCoursesCount: openCourses.length,
    totalPlannedRooms: ROOM_PLANS.length,
    openRoomsCount: openRooms.length,
    securityPlannedRooms: securityRooms.length,
  };
}

export function searchCatalog(options: {
  query?: string;
  pathSlug?: string;
  level?: CourseLevel | "";
  onlyOpen?: boolean;
}) {
  const terms = expandQueryTerms(options.query ?? "");
  const filteredCourses = LEARNING_COURSES.filter((course) => {
    if (options.pathSlug && course.pathSlug !== options.pathSlug) return false;
    if (options.level && course.level !== options.level) return false;
    if (options.onlyOpen && course.openRoomsCount === 0) return false;
    if (terms.length === 0) return true;
    const pathTitle = getPathBySlug(course.pathSlug)?.title ?? "";
    const haystack = normalizeVietnamese(
      `${course.code} ${course.title} ${course.summary} ${course.deliverable} ${pathTitle}`,
    );
    return terms.some((t) => haystack.includes(t));
  });

  const filteredRooms = ROOM_PLANS.filter((room) => {
    const course = getCourseByCode(room.course);
    if (options.pathSlug && course?.pathSlug !== options.pathSlug) return false;
    if (options.level && course?.level !== options.level) return false;
    if (options.onlyOpen && room.status !== "published") return false;
    if (terms.length === 0) return true;
    const haystack = normalizeVietnamese(
      `${room.id} ${room.course} ${room.title} ${room.module} ${room.task} ${room.input} ${course?.title ?? ""}`,
    );
    return terms.some((t) => haystack.includes(t));
  });

  return { courses: filteredCourses, rooms: filteredRooms };
}

/**
 * Validates that course prerequisites contain no cycles and no broken references.
 */
export function validatePrerequisiteGraph(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const codeMap = new Map(LEARNING_COURSES.map((c) => [c.code, c]));

  for (const course of LEARNING_COURSES) {
    for (const prereq of course.prerequisiteCourseCodes) {
      if (prereq === course.code) {
        errors.push(`Self-prerequisite detected on ${course.code}`);
      } else if (!codeMap.has(prereq)) {
        errors.push(`Missing prerequisite ${prereq} referenced by ${course.code}`);
      }
    }
  }

  // DFS cycle detection
  const state = new Map<string, 0 | 1 | 2>();
  const visit = (code: string, trail: string[]) => {
    const st = state.get(code) ?? 0;
    if (st === 1) {
      errors.push(`Prerequisite cycle detected: ${[...trail, code].join(" -> ")}`);
      return;
    }
    if (st === 2) return;
    state.set(code, 1);
    const course = codeMap.get(code);
    if (course) {
      for (const pre of course.prerequisiteCourseCodes) {
        if (codeMap.has(pre)) visit(pre, [...trail, code]);
      }
    }
    state.set(code, 2);
  };

  for (const course of LEARNING_COURSES) {
    if ((state.get(course.code) ?? 0) === 0) visit(course.code, []);
  }

  return { ok: errors.length === 0, errors };
}

export const GOAL_CARDS: readonly {
  id: LearnerGoalId;
  title: string;
  description: string;
  recommendedPathSlug: string;
  firstRoomSlug: "web1-01" | "js1-01" | "sec1-01" | "vapt1-01" | "ai1-01" | "wifi1-01";
  firstRoomLabel: string;
}[] = [
  {
    id: "explore",
    title: "Tất cả (40 lộ trình)",
    description: "Xem toàn bộ 40 lộ trình CNTT từ Cơ bản → Nâng cao → PRO & PREMIUM.",
    recommendedPathSlug: "lam-web",
    firstRoomSlug: "web1-01",
    firstRoomLabel: "Thử ngay WEB1-01",
  },
  {
    id: "web",
    title: "Làm Web & Mobile",
    description: "HTML/CSS, Frontend React/Next.js, Mobile App và kiểm thử UI.",
    recommendedPathSlug: "lam-web",
    firstRoomSlug: "web1-01",
    firstRoomLabel: "Mở WEB1-01",
  },
  {
    id: "code",
    title: "Code & System",
    description: "JavaScript, Python, Backend API, SQL, Thuật toán & System Design.",
    recommendedPathSlug: "lap-trinh-javascript",
    firstRoomSlug: "js1-01",
    firstRoomLabel: "Mở JS1-01",
  },
  {
    id: "security",
    title: "Bảo mật · Test IO · Wi-Fi PRO",
    description: "Phòng thủ MFA/SOC (36 phòng), Test IO/OWASP & An ninh Wi-Fi PRO (Airgorah-inspired).",
    recommendedPathSlug: "an-ninh-mang-khong-day-pro",
    firstRoomSlug: "wifi1-01",
    firstRoomLabel: "Mở WIFI1-01 PRO",
  },
  {
    id: "ai",
    title: "AI & Train Model",
    description: "Tách dữ liệu, huấn luyện model không rò rỉ, Fine-tuning & LLMOps PRO.",
    recommendedPathSlug: "ai-va-huan-luyen-model",
    firstRoomSlug: "ai1-01",
    firstRoomLabel: "Mở AI1-01",
  },
] as const;
