// Sequence is independent of LAB codes so existing links and progress stay valid.
export const stages = [
  {
    id: "start",
    title: ["Web và Linux", "Web and Linux"],
    codes: ["LAB18", "LAB19", "LAB27"],
  },
  {
    id: "observe",
    title: ["Truy vết và cảnh báo", "Tracing and alerts"],
    codes: ["LAB32", "LAB33", "LAB24"],
  },
  {
    id: "access",
    title: ["Tài khoản và dữ liệu", "Accounts and data"],
    codes: ["LAB20", "LAB21", "LAB22", "LAB23", "LAB25", "LAB26"],
  },
  {
    id: "cloud",
    title: ["Hạ tầng và triển khai", "Cloud and delivery"],
    codes: ["LAB28", "LAB29", "LAB30", "LAB31"],
  },
  {
    id: "restore",
    title: ["Ứng phó và phục hồi", "Incident response"],
    codes: ["LAB34", "LAB35", "LAB36", "LAB37"],
  },
  {
    id: "pentest",
    title: ["Pentest nâng cao", "Advanced pentest"],
    codes: ["pentest", "retest"],
  },
  {
    id: "extra",
    title: ["Chuyên đề tự chọn", "Electives"],
    codes: ["LAB38", "LAB39", "LAB40"],
  },
];

export const advanced = [
  {
    code: "pentest",
    slug: "pentest-report",
    title: ["Pentest web · Viết báo cáo", "Web pentest reporting"],
  },
  {
    code: "retest",
    slug: "patch-validation",
    title: ["Kiểm chứng bản vá", "Patch validation"],
  },
];

export const goals: Record<string, string[]> = {
  LAB18: [
    "Xem trang du lịch ngừng phản hồi, khôi phục dịch vụ rồi kiểm tra lại từ phía khách.",
    "Watch a travel site go down, restore service and verify it as a visitor.",
  ],
  LAB19: [
    "Đọc nhật ký Linux, quay về bản ổn định và đo lại tỉ lệ lỗi.",
    "Read Linux logs, roll back a release and measure errors.",
  ],
  LAB27: [
    "Tìm lý do hàng đợi dài thêm 30 tác vụ mỗi phút.",
    "Explain why the queue grows by 30 jobs every minute.",
  ],
  LAB32: [
    "Theo dấu một yêu cầu từ cổng web đến API và tìm dòng log không liên quan.",
    "Follow a request to the API and spot an unrelated log.",
  ],
  LAB33: [
    "So sánh thời gian chờ của số đông với nhóm người dùng chậm nhất.",
    "Compare typical and worst-case response times.",
  ],
  LAB24: [
    "Giữ dấu vết để điều tra mà không ghi thông tin riêng tư.",
    "Preserve evidence without logging private data.",
  ],
  LAB20: [
    "Cấp quyền nhận xét cho trợ giảng đúng lớp trong một ngày.",
    "Grant a tutor access to one class for a day.",
  ],
  LAB21: [
    "Xác định lúc cần đổi và thu hồi mã phiên đăng nhập.",
    "Decide when to rotate and revoke sessions.",
  ],
  LAB22: [
    "Theo dõi bài nộp từ lúc tải lên đến khi người chấm mở tệp.",
    "Trace an upload from submission to review.",
  ],
  LAB23: [
    "Đọc báo cáo vi phạm trước khi bật chính sách trình duyệt.",
    "Read violation reports before enforcing browser policy.",
  ],
  LAB25: [
    "Lập kế hoạch thay khóa dùng chung cho ba dịch vụ.",
    "Plan a shared key rotation across three services.",
  ],
  LAB26: [
    "Giới hạn quyền của tài khoản báo cáo để bảo vệ bảng điểm.",
    "Limit reporting permissions to protect grades.",
  ],
  LAB28: [
    "Đặt giới hạn tài nguyên cho tiến trình tạo PDF.",
    "Set resource limits for a PDF worker.",
  ],
  LAB29: [
    "Chọn phạm vi đọc cho bộ thu thập dữ liệu trong cụm.",
    "Scope a cluster collector’s read access.",
  ],
  LAB30: [
    "Tách quyền kiểm thử khỏi quyền phát hành phần mềm.",
    "Separate test and release permissions.",
  ],
  LAB31: [
    "Đối chiếu mã nguồn, máy dựng và gói phát hành.",
    "Match a source revision to its builder and release.",
  ],
  LAB34: [
    "Kiểm đếm bài thi còn chờ để bàn giao ca trực.",
    "Reconcile pending exam submissions for handover.",
  ],
  LAB35: [
    "Đo thời gian khôi phục và lượng dữ liệu có thể mất.",
    "Measure recovery time and potential data loss.",
  ],
  LAB36: [
    "Dựng lại diễn biến từ khi phát sinh lỗi đến khi web ổn định.",
    "Reconstruct the incident timeline through recovery.",
  ],
  LAB37: [
    "Chọn phương án dự phòng nếu nhà cung cấp ngừng hoạt động.",
    "Choose a fallback for a provider outage.",
  ],
  LAB38: [
    "Viết thông báo sự cố bằng tiếng Anh từ các mốc thời gian.",
    "Write a timed incident update in English.",
  ],
  LAB39: [
    "Thay tốc độ, tua chuyển động và quan sát va chạm.",
    "Change speed, scrub through motion and inspect collisions.",
  ],
  LAB40: [
    "So chi phí mỗi đơn và loại giao dịch trùng.",
    "Compare cost per order and remove duplicate transactions.",
  ],
  pentest: [
    "Xác định phạm vi được phép, đọc bằng chứng có sẵn và viết kết luận cho đội phát triển.",
    "Check scope, interpret supplied evidence and brief developers.",
  ],
  retest: [
    "So kết quả trước và sau bản vá, nhận diện dữ liệu còn thiếu rồi quyết định đóng hay mở lại phiếu.",
    "Compare test records before and after a fix and decide whether to close the ticket.",
  ],
};

export function mapHref(stage: string, en: boolean) {
  return "/learn/pro?stage=" + stage + (en ? "&lang=en" : "");
}

export function stageOf(code: string) {
  return stages.find((s) => s.codes.includes(code)) ?? stages[0];
}
