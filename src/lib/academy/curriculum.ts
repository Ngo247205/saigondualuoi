import roomsPlanRaw from "../../../docs/academy/rooms.plan.json";
import type {
  CourseLevel,
  LearnerGoalId,
  LearningCourseSpec,
  LearningPathSpec,
  RoomMilestone,
  RoomPlanSpec,
} from "@/lib/academy/types";

export const PUBLISHED_M1_ROOM_IDS = new Set(["WEB1-01", "JS1-01", "SEC1-01"]);

export const LEVEL_LABELS: Record<CourseLevel, string> = {
  "co-ban": "Cơ bản",
  "trung-cap": "Trung cấp",
  "chuyen-sau": "Chuyên sâu",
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
      "36 phòng thực hành phòng thủ qua 12 chuyên đề: tài khoản, lập trình an toàn, giám sát sự kiện và ứng phó phục hồi.",
    goalTags: ["security", "explore"],
    courseCodes: ["SEC1", "SEC2", "SEC3", "SEC4"],
    accent: "emerald",
    securityFocus: true,
  },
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
] as const;

export const ROOM_PLANS: readonly RoomPlanSpec[] = (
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
      ? "html_structure"
      : raw.id === "JS1-01"
        ? "js_contract"
        : raw.id === "SEC1-01"
          ? "sec_simulation"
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
    status: isM1 ? "published" : "planned",
    exerciseKind,
  };
});

export function normalizeVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

const SEARCH_SYNONYMS: Record<string, string[]> = {
  "bao mat": ["an toan thong tin", "sec", "phong thu", "mfa", "rls"],
  "an toan": ["bao mat", "sec", "phong thu"],
  security: ["an toan thong tin", "bao mat", "sec"],
  cyber: ["an toan thong tin", "bao mat", "sec"],
  web: ["html", "css", "web1", "lam web"],
  html: ["web1", "lam web", "the"],
  css: ["web1", "web2", "lam web"],
  js: ["javascript", "js1", "ham"],
  javascript: ["js1", "js2", "js3", "lap trinh"],
  code: ["javascript", "python", "html", "lap trinh"],
};

export function expandQueryTerms(rawQuery: string): string[] {
  const norm = normalizeVietnamese(rawQuery);
  if (!norm) return [];
  // Exact room IDs (e.g. WEB1-01, JS1-01, SEC1-01) should not expand to broad topic synonyms.
  if (/^[a-z]+\d+-\d+$/.test(norm)) {
    return [norm];
  }
  const terms = new Set<string>([norm]);
  for (const [key, expansions] of Object.entries(SEARCH_SYNONYMS)) {
    if (norm.includes(key)) {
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
  firstRoomSlug: "web1-01" | "js1-01" | "sec1-01";
  firstRoomLabel: string;
}[] = [
  {
    id: "web",
    title: "Làm web",
    description: "Bắt đầu từ trang HTML ngữ nghĩa đầu tiên, rồi lên CSS, Responsive và Frontend.",
    recommendedPathSlug: "lam-web",
    firstRoomSlug: "web1-01",
    firstRoomLabel: "Mở phòng WEB1-01",
  },
  {
    id: "code",
    title: "Viết code",
    description: "Luyện tư duy hàm, điều kiện, xử lý ca biên và kiểm thử với JavaScript.",
    recommendedPathSlug: "lap-trinh-javascript",
    firstRoomSlug: "js1-01",
    firstRoomLabel: "Mở phòng JS1-01",
  },
  {
    id: "security",
    title: "An toàn thông tin",
    description: "Học phòng thủ từ bảo vệ tài khoản MFA đến ứng dụng an toàn và ứng phó sự cố.",
    recommendedPathSlug: "an-toan-thong-tin",
    firstRoomSlug: "sec1-01",
    firstRoomLabel: "Mở phòng SEC1-01",
  },
  {
    id: "explore",
    title: "Khám phá ngành CNTT",
    description: "Xem tổng quan 12 lộ trình và thử ngay 3 phòng thực hành đầu tiên miễn phí.",
    recommendedPathSlug: "lam-web",
    firstRoomSlug: "web1-01",
    firstRoomLabel: "Thử ngay WEB1-01",
  },
] as const;
