import "server-only";

type Pair = [string, string];
export type Decision = {
  evidence: string;
  question: Pair;
  answers: [Pair, Pair, Pair];
  correct: number;
  why: Pair;
};

const pentest: Decision[] = [
  {
    evidence:
      "PT-17   ·   portal.test\nIN     gradebook-demo   ·   class A\nOUT    payments         ·   production",
    question: [
      "Đội kiểm thử được phép đánh giá phần nào?",
      "What is within the authorized assessment?",
    ],
    answers: [
      ["Cả hai hệ thống", "Both systems"],
      ["Sổ điểm mẫu của lớp A", "Class A demo gradebook"],
      ["Thanh toán thật", "Production payments"],
    ],
    correct: 1,
    why: [
      "Biên bản PT-17 chỉ cho phép đánh giá sổ điểm mẫu lớp A. Tách các hệ thống ngoài phạm vi khỏi báo cáo.",
      "PT-17 covers only the class A demo gradebook. Exclude other systems from the report.",
    ],
  },
  {
    evidence:
      "Fixture A-07    ·   PT-17\nRole            tutor / read only\nExpected        no grade changes\nObserved        200 OK\nAudit           0 updated rows",
    question: [
      "Có thể khẳng định điểm đã bị sửa không?",
      "Can we confirm that a grade changed?",
    ],
    answers: [
      ["Có, vì HTTP 200", "Yes, because of HTTP 200"],
      ["Không có rủi ro nào", "There is no risk"],
      ["Chưa đủ bằng chứng về thay đổi dữ liệu", "The change is unconfirmed"],
    ],
    correct: 2,
    why: [
      "Mã HTTP mô tả phản hồi. Nhật ký ghi 0 dòng thay đổi. Cần đối chiếu trạng thái đã lưu trước và sau để đánh giá tác động.",
      "HTTP describes the response. The audit shows zero updates. Compare stored state before and after to assess impact.",
    ],
  },
  {
    evidence:
      "A-07   ·   snapshot\nBefore   8.0     After   8.0\nUI       Saved   Audit   0 changes",
    question: [
      "Ghi nhận gì trong báo cáo gửi đội phát triển?",
      "What should the development team receive?",
    ],
    answers: [
      [
        "Thông báo lưu sai, kèm ảnh chụp trước và sau đã ẩn danh",
        "Misleading save message with redacted snapshots",
      ],
      ["Toàn bộ dữ liệu lớp đã bị sửa", "All grades were changed"],
      [
        "Đóng phiếu vì điểm không đổi",
        "Close because the grade stayed unchanged",
      ],
    ],
    correct: 0,
    why: [
      "Điểm vẫn là 8. Giao diện báo lưu thành công gây hiểu nhầm. Yêu cầu hiển thị kết quả thực và kiểm tra lại bằng cùng mẫu.",
      "The grade stays at 8. The UI falsely confirms saving. Request an accurate message and a retest with the same fixture.",
    ],
  },
];

const retest: Decision[] = [
  {
    evidence:
      "FIX-22   ·   gradebook-demo\nv1   tutor   read only   UI: Saved\nv2   admin   editor      UI: Saved",
    question: [
      "Bản ghi v2 có xác nhận lỗi của trợ giảng đã hết?",
      "Does the v2 record verify the tutor fix?",
    ],
    answers: [
      ["Có vì quản trị viên lưu được", "Yes, the admin can save"],
      ["Có vì đã lên v2", "Yes, it is v2"],
      [
        "Chưa, cần cùng vai trò và cùng bài mẫu",
        "No, match role and fixture first",
      ],
    ],
    correct: 2,
    why: [
      "Đổi vai trò làm thay đổi quyền dự kiến. So cùng vai trò, dữ liệu đầu vào và ngữ cảnh giữa hai bản.",
      "The expected permissions differ. Compare the same role, fixture and context across releases.",
    ],
  },
  {
    evidence:
      "v2   ·   fixture A-07\ntutor   read only   UI: Denied\nbefore  8.0         after  8.0\naudit   0 changes",
    question: [
      "Cần bổ sung đối chứng nào để tránh chặn nhầm?",
      "What positive control checks for overblocking?",
    ],
    answers: [
      [
        "Giáo viên có quyền vẫn lưu được điểm mẫu",
        "An authorized teacher can still save",
      ],
      ["Thêm một ảnh thông báo từ chối", "Another denial screenshot"],
      ["Chỉ đo thời gian tải", "Only measure latency"],
    ],
    correct: 0,
    why: [
      "Một kiểm tra từ chối có thể đạt ngay cả khi mọi người đều bị chặn. Thêm đối chứng có quyền để bắt lỗi hồi quy.",
      "A denial passes even if everyone is blocked. Include an allowed control to detect regression.",
    ],
  },
  {
    evidence:
      "v2   ·   fixture A-07\ntutor     denied    8.0 → 8.0\nteacher   saved     8.0 → 9.0\naudit     teacher   1 change",
    question: ["Đưa ra quyết định cho FIX-22.", "Decide on FIX-22."],
    answers: [
      ["Chứng nhận an toàn cho mọi lớp", "Certify every class"],
      [
        "Đóng cho mẫu đã thử, ghi rõ phạm vi",
        "Close for the tested fixture and record scope",
      ],
      [
        "Mở lại vì giáo viên đã sửa điểm",
        "Reopen because a teacher edited a grade",
      ],
    ],
    correct: 1,
    why: [
      "Hai kết quả khớp chính sách trên v2 với mẫu A-07. Đính kèm nhật ký đã ẩn danh và nêu rõ các vai trò khác chưa được kiểm tra.",
      "Both outcomes match policy on v2 for A-07. Attach redacted logs and identify untested roles.",
    ],
  },
];

export function plusCases(code: string) {
  return code === "pentest" ? pentest : retest;
}
