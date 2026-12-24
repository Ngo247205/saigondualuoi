import type { M1RoomContent } from "@/lib/academy/types";

export const M1_ROOMS: Record<"web1-01" | "js1-01" | "sec1-01", M1RoomContent> = {
  "web1-01": {
    id: "WEB1-01",
    slug: "web1-01",
    courseCode: "WEB1",
    pathSlug: "lam-web",
    title: "Trang học đầu tiên",
    module: "Cấu trúc, biểu mẫu và bố cục",
    minutes: 20,
    exerciseKind: "html_structure",
    version: "1.0.0-m1",
    objective:
      "Xây dựng trang giới thiệu lớp có cấu trúc HTML đúng ngữ nghĩa (main, h1, p) và liên kết nội bộ nhảy đúng tới mục Lịch học.",
    prerequisitesNote:
      "Không yêu cầu kinh nghiệm trước. Chưa cần viết CSS; trình xem trước đã đặt sẵn ngôn ngữ, charset và khung chữ dễ đọc.",
    openingScenario:
      "Bạn nhận lời làm một trang cho câu lạc bộ. Người đọc cần biết tên lớp, lớp dạy gì và tìm lịch mà không phải cuộn cả trang. Hãy dùng phần tử HTML để trình duyệt nhận ra đúng vai trò của từng đoạn.",
    conceptBlocks: [
      {
        heading: "Vì sao trình duyệt cần thẻ ngữ nghĩa thay vì chỉ dùng <div>?",
        body: "Thẻ <div> chỉ là một hộp trống không có ý nghĩa. Khi bạn dùng <main>, <h1>, <p> và <a href=\"#...\">, trình duyệt, bàn phím và trình đọc màn hình đều nhận ra đâu là nội dung chính, đâu là tiêu đề lớn nhất, đâu là đoạn văn và đâu là liên kết có thể bấm Enter để nhảy tới.",
      },
      {
        heading: "Cách hoạt động của liên kết nội bộ (#id)",
        body: "Một liên kết tới #dia-diem sẽ tìm phần tử mang thuộc tính id=\"dia-diem\" trong cùng tài liệu. Lưu ý: viết hai dấu # trong href (##dia-diem) hoặc viết cả dấu # vào trong id (id=\"#dia-diem\") đều làm liên kết không tìm thấy đích. Mỗi giá trị id trên trang phải là duy nhất.",
      },
    ],
    glossary: [
      { term: "main", meaning: "Vùng bao quanh nội dung chính duy nhất của trang." },
      { term: "h1", meaning: "Tiêu đề chính cấp 1, đặt tên tổng quát cho trang." },
      { term: "p", meaning: "Đoạn văn bản (paragraph)." },
      { term: "href", meaning: "Thuộc tính địa chỉ đích của thẻ liên kết <a>." },
      { term: "id", meaning: "Mã định danh duy nhất của một phần tử trong tài liệu HTML." },
    ],
    workedExample: {
      title: "Ví dụ minh họa (chủ đề khác đề chính: Địa điểm)",
      context:
        "Trang mẫu giới thiệu buổi gặp mặt có liên kết nhảy nhanh tới mục Địa điểm:",
      code: `<main>
  <h1>Câu lạc bộ Thiết kế</h1>
  <p>Nơi thực hành dựng giao diện dễ đọc mỗi cuối tuần.</p>
  <a href="#dia-diem">Xem địa điểm</a>
  <section id="dia-diem">
    <h2>Địa điểm</h2>
    <p>Phòng 204, tòa nhà học tập.</p>
  </section>
</main>`,
      takeaway:
        "Tên id ở đây là \"dia-diem\" nhưng bạn có thể đặt tên id hợp lệ khác cho bài Lịch học (ví dụ \"lich-hoc\" hoặc \"lich\"), miễn khớp chính xác sau dấu # và không bị trùng.",
    },
    starterCode: `<div>
  <div>Web cho người mới</div>
  <div>Mỗi tuần chúng ta cùng làm một trang nhỏ.</div>
  <span>Xem lịch học</span>
  <section>
    <h2>Lịch học</h2>
    <p>Thứ bảy, 9 giờ sáng.</p>
  </section>
</div>`,
    steps: [
      {
        id: "main-region",
        order: 1,
        title: "Chọn vùng chính của trang (<main>)",
        description: "Thay thẻ bao ngoài bằng đúng một phần tử <main> chứa toàn bộ nội dung chính.",
        points: 20,
        mandatory: true,
      },
      {
        id: "h1-heading",
        order: 2,
        title: "Đặt tên lớp làm tiêu đề chính (<h1>)",
        description: "Đặt đúng một <h1> chứa tên lớp bên trong <main>, nằm trước tiêu đề <h2> Lịch học.",
        points: 20,
        mandatory: true,
      },
      {
        id: "intro-paragraph",
        order: 3,
        title: "Đánh dấu đoạn giới thiệu (<p>)",
        description: "Dùng thẻ <p> riêng cho câu giới thiệu lớp (không tính <p> đã có trong mục Lịch học).",
        points: 15,
        mandatory: false,
      },
      {
        id: "internal-anchor",
        order: 4,
        title: "Tạo liên kết “Xem lịch học” trỏ đúng đích",
        description: "Thay <span> bằng <a href=\"#...\"> có chữ đọc được và trỏ duy nhất tới <section> Lịch học hoặc <h2> của nó.",
        points: 30,
        mandatory: true,
      },
      {
        id: "keyboard-check",
        order: 5,
        title: "Chạy thử và giải thích điều hướng bàn phím",
        description: "Thử bấm Tab đến liên kết, nhấn Enter trong bản xem trước và ghi ngắn gọn điều gì xảy ra với focus.",
        points: 15,
        mandatory: false,
      },
    ],
    commonMistakes: [
      "Tăng cỡ chữ bằng <div> hoặc style thay vì dùng thẻ <h1> — chữ to hơn nhưng trình đọc màn hình không nhận ra tiêu đề chính.",
      "Đặt href=\"#lich-hoc\" nhưng quên thêm id=\"lich-hoc\" vào <section> hoặc viết nhầm thành id=\"#lich-hoc\".",
      "Gắn cùng một id cho cả <section> và <h2> gây trùng ID trên trang.",
      "Đặt liên kết bên trong comment <!-- ... --> khiến trình duyệt bỏ qua.",
    ],
    hints: [
      {
        level: 1,
        title: "Gợi ý cấp 1 · Nhận diện vùng nội dung",
        body: "Trình duyệt cần gọi vùng nội dung lớn nhất, quan trọng nhất của trang bằng thẻ ngữ nghĩa nào thay cho <div> ngoài cùng?",
      },
      {
        level: 2,
        title: "Gợi ý cấp 2 · Phân biệt tiêu đề và đoạn văn",
        body: "Trong ví dụ trang khác: <h1>Câu lạc bộ Thiết kế</h1> đặt tên trang, còn <p>Nơi thực hành mỗi cuối tuần.</p> là đoạn giới thiệu. Hãy kiểm tra hai dòng <div> đầu tiên trong mã nguồn.",
      },
      {
        level: 3,
        title: "Gợi ý cấp 3 · Ghép cặp liên kết và đích (mẫu Địa điểm)",
        body: "Đối chiếu cặp mẫu sau rồi tự áp dụng cho phần Lịch học của bạn (bạn có thể chọn tên id khác như lich-hoc):",
        exampleCode: `<a href="#dia-diem">Xem địa điểm</a>\n<section id="dia-diem">\n  <h2>Địa điểm</h2>\n</section>`,
      },
    ],
    selfCheck: {
      question: "Đổi chữ hiển thị của liên kết <a> có làm đổi nơi nó dẫn tới không?",
      options: [
        {
          id: "yes",
          label: "Có, trình duyệt tự tìm phần tử có cùng dòng chữ đó.",
          isCorrect: false,
          explanation:
            "Chưa đúng. Chữ bên trong thẻ <a> là tên đọc được cho người dùng, còn đích đến được quyết định hoàn toàn bởi thuộc tính href.",
        },
        {
          id: "no",
          label: "Không, chữ trong thẻ là tên đọc được còn địa chỉ đích do thuộc tính href quyết định.",
          isCorrect: true,
          explanation:
            "Chính xác! Tên hiển thị giúp người đọc và trình đọc màn hình hiểu liên kết làm gì, còn href=\"#id\" quyết định vị trí nhảy tới.",
        },
      ],
    },
    transferChallenge: {
      title: "Bài biến thể (Chuyển ngữ cảnh)",
      prompt:
        "Sau khi đạt bài chính, hãy thử thêm một mục mới “Học phí” (<section id=\"hoc-phi\"><h2>Học phí</h2><p>Miễn phí cho thành viên.</p></section>) và thêm liên kết “Xem học phí” nhảy thẳng tới mục đó.",
      guidance:
        "Kiểm tra chắc chắn cả hai liên kết “Xem lịch học” và “Xem học phí” đều có id đích riêng, không trùng nhau.",
    },
    reviewLinks: [
      { label: "Xem lộ trình Làm web", href: "/learn/paths/lam-web" },
      { label: "Xem khóa WEB1 (6 phòng)", href: "/learn/courses/web1-lam-web-tu-trang-trang" },
    ],
    sources: [
      {
        label: "MDN Learn Web Development — Structuring content with HTML",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
        accessedOn: "2026-12-25",
        note: "Tài liệu tham khảo cấu trúc ngữ nghĩa HTML chuẩn.",
      },
      {
        label: "W3C WCAG 2.2 — Info and Relationships & Keyboard Navigation",
        url: "https://www.w3.org/TR/WCAG22/",
        accessedOn: "2026-12-25",
        note: "Tiêu chí tiếp cận heading, link name và điều hướng bàn phím.",
      },
    ],
  },

  "js1-01": {
    id: "JS1-01",
    slug: "js1-01",
    courseCode: "JS1",
    pathSlug: "lap-trinh-javascript",
    title: "Tính thời gian học",
    module: "Hàm, dữ liệu và kiểm thử",
    minutes: 20,
    exerciseKind: "js_contract",
    version: "1.0.0-m1",
    objective:
      "Viết hàm thuần remaining(total, done) tuân thủ hợp đồng kiểu dữ liệu số nguyên an toàn không âm, không trả số âm và từ chối dữ liệu sai kiểu.",
    prerequisitesNote:
      "Chưa cần cài Node.js. Trình chạy M1 dùng bộ diễn giải JavaScript giới hạn bước (không dùng eval) hỗ trợ biến, if/else, return, toán tử so sánh, Number.isSafeInteger và Math.max/min.",
    openingScenario:
      "Bạn có kế hoạch học 45 phút. Sau 18 phút ứng dụng phải báo còn 27 phút. Nếu bạn học vượt kế hoạch, màn hình chỉ hiển thị 0.",
    conceptBlocks: [
      {
        heading: "return khác gì với console.log?",
        body: "console.log chỉ in chữ ra bảng nhật ký cho người lập trình xem. Muốn hàm khác hoặc bộ kiểm thử nhận được kết quả để dùng tiếp, hàm bắt buộc phải trả giá trị bằng từ khóa return.",
      },
      {
        heading: "Hợp đồng của hàm remaining(total, done)",
        body: "Hàm nhận hai số nguyên an toàn không âm (dùng Number.isSafeInteger(x) && x >= 0). Nếu hợp lệ, trả về số phút còn lại với mức thấp nhất là 0 (ví dụ Math.max(0, total - done)). Nếu một tham số sai kiểu (chuỗi \"30\", null, undefined), là số lẻ (10.5), NaN, Infinity hoặc số âm → trả về null. Không tự ép kiểu chuỗi sang số.",
      },
    ],
    glossary: [
      { term: "return", meaning: "Trả kết quả từ hàm về nơi gọi và kết thúc hàm." },
      { term: "Number.isSafeInteger(n)", meaning: "Kiểm tra n đúng là kiểu number và là số nguyên an toàn (từ -(2^53-1) đến 2^53-1)." },
      { term: "null", meaning: "Giá trị biểu thị kết quả không hợp lệ theo hợp đồng." },
      { term: "Ca biên (edge case)", meaning: "Trường hợp nằm ở ranh giới như 0, bằng nhau, vượt ngưỡng hoặc dữ liệu sai kiểu." },
    ],
    workedExample: {
      title: "Ví dụ minh họa (khác đề chính: tính số ghế trống phòng đọc)",
      context: "Hàm emptySeats(capacity, occupied) trả số ghế còn trống, tối thiểu 0, sai dữ liệu trả null:",
      code: `function emptySeats(capacity, occupied) {
  if (!Number.isSafeInteger(capacity) || !Number.isSafeInteger(occupied)) {
    return null;
  }
  if (capacity < 0 || occupied < 0) {
    return null;
  }
  const diff = capacity - occupied;
  return diff > 0 ? diff : 0;
}`,
      takeaway:
        "Tách rõ 2 phần: kiểm tra đầu vào hợp lệ trước (guard clause), rồi mới tính phép trừ và chặn mức dưới 0.",
    },
    starterCode: `function remaining(total, done) {
  // Kiểm tra hai đầu vào trước khi tính.
  // Khi hoàn thành sớm hoặc muộn, kết quả không được âm.
  return null;
}`,
    steps: [
      {
        id: "normal-cases",
        order: 1,
        title: "Trường hợp thông thường",
        description: "Hàm trả đúng số phút còn lại khi total > done (ví dụ remaining(45, 18) === 27).",
        points: 25,
        mandatory: true,
      },
      {
        id: "boundary-cases",
        order: 2,
        title: "Các ca biên (bằng nhau, vượt tổng, 0)",
        description: "Trả về 0 khi done === total, done > total hoặc cả hai bằng 0 — không bao giờ trả số âm.",
        points: 25,
        mandatory: true,
      },
      {
        id: "invalid-inputs",
        order: 3,
        title: "Từ chối dữ liệu sai kiểu, số âm, số lẻ",
        description: "Trả về null với chuỗi \"30\", số âm, số thập phân, NaN, Infinity hoặc thiếu tham số.",
        points: 30,
        mandatory: true,
      },
      {
        id: "custom-case",
        order: 4,
        title: "Tự thêm 1 ca kiểm thử mới",
        description: "Nhập một cặp (total, done) chưa có trong bảng mẫu kèm kết quả kỳ vọng để kiểm chứng hàm của bạn.",
        points: 10,
        mandatory: false,
      },
      {
        id: "explain-contract",
        order: 5,
        title: "Giải thích ngắn gọn quy tắc",
        description: "Nêu vì sao không nên để JavaScript tự ép chuỗi \"30\" thành số hoặc trả số âm.",
        points: 10,
        mandatory: false,
      },
    ],
    commonMistakes: [
      "Dùng console.log(total - done) mà quên return khiến hàm trả về undefined.",
      "Dùng !total để kiểm tra dữ liệu thiếu — vô tình loại luôn số 0 hợp lệ!",
      "Chỉ kiểm tra typeof x === 'number' mà quên số lẻ (10.5), NaN, Infinity hoặc số âm.",
      "Trừ trực tiếp total - done mà không chặn mức dưới 0 khi học vượt kế hoạch.",
    ],
    hints: [
      {
        level: 1,
        title: "Gợi ý cấp 1 · Xác định đầu vào & đầu ra",
        body: "Hàm remaining(total, done) nhận vào loại dữ liệu nào và phải trả về loại dữ liệu nào khi hợp lệ so với khi đầu vào bị sai?",
      },
      {
        level: 2,
        title: "Gợi ý cấp 2 · Tách bước kiểm tra khỏi phép trừ",
        body: "Hãy viết câu lệnh if kiểm tra hợp lệ ở đầu hàm và return null ngay nếu sai. Chỉ xuống dòng tính total - done khi chắc chắn cả hai đều là số nguyên không âm.",
      },
      {
        level: 3,
        title: "Gợi ý cấp 3 · Dùng kiểm tra số nguyên an toàn",
        body: "Kết hợp Number.isSafeInteger(total) && Number.isSafeInteger(done) và điều kiện >= 0 trước khi giới hạn kết quả dưới bằng Math.max(0, total - done).",
        exampleCode: `if (!Number.isSafeInteger(total) || !Number.isSafeInteger(done) || total < 0 || done < 0) {\n  return null;\n}`,
      },
    ],
    selfCheck: {
      question: "Vì sao kiểm tra `if (!total) return null` sẽ gây lỗi cho bài toán này?",
      options: [
        {
          id: "zero-falsy",
          label: "Vì trong JavaScript số 0 có giá trị falsy, nên remaining(0, 0) sẽ bị trả nhầm về null thay vì 0.",
          isCorrect: true,
          explanation:
            "Chính xác! Số 0 là giá trị hợp lệ theo hợp đồng, cần kiểm tra bằng Number.isSafeInteger thay vì phủ định boolean !total.",
        },
        {
          id: "syntax-error",
          label: "Vì dấu ! không dùng được với biến kiểu số.",
          isCorrect: false,
          explanation:
            "Chưa đúng. Dấu ! vẫn chạy được nhưng biến số 0 thành true, làm mất trường hợp biên remaining(0, 0).",
        },
      ],
    },
    transferChallenge: {
      title: "Bài biến thể (Chuyển ngữ cảnh)",
      prompt:
        "Đổi ngữ cảnh sang tính dung lượng lưu trữ còn trống (MB): remainingStorage(quotaMb, usedMb). Quy tắc vẫn yêu cầu số nguyên an toàn không âm, vượt quota trả về 0 và dữ liệu sai trả về null.",
      guidance:
        "Hãy thử kiểm tra với các ca: (500, 120) → 380, (500, 620) → 0, (\"500\", 10) → null.",
    },
    reviewLinks: [
      { label: "Xem lộ trình JavaScript", href: "/learn/paths/lap-trinh-javascript" },
      { label: "Xem khóa JS1 (6 phòng)", href: "/learn/courses/js1-javascript-tu-buoc-dau" },
    ],
    sources: [
      {
        label: "MDN Web Docs — Number.isSafeInteger()",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger",
        accessedOn: "2026-12-25",
        note: "Tài liệu chuẩn về kiểm tra số nguyên an toàn trong JavaScript.",
      },
    ],
  },

  "sec1-01": {
    id: "SEC1-01",
    slug: "sec1-01",
    courseCode: "SEC1",
    pathSlug: "an-toan-thong-tin",
    title: "Giữ quyền truy cập khi đổi điện thoại",
    module: "Danh tính và tài khoản",
    minutes: 20,
    exerciseKind: "sec_simulation",
    version: "1.0.0-m1",
    objective:
      "Phân biệt thiết bị, phiên đăng nhập và phương thức xác minh hai bước (MFA); thực hành chuyển MFA sang điện thoại mới an toàn mà không tự khóa tài khoản.",
    prerequisitesNote:
      "Mô hình 100% hư cấu cho lớp học giả. KHÔNG nhập email, mật khẩu, ảnh QR hay OTP thật của bạn và KHÔNG tác động tới cài đặt /security thật.",
    openingScenario:
      "Lan đang dùng một máy tính riêng (D1) và sắp giao điện thoại cũ (D2) cho cửa hàng. Dịch vụ lớp học giả cho phép đăng ký hai phương thức xác minh cùng lúc. Điện thoại cũ vẫn đang trong tay Lan. Hãy hướng dẫn Lan chuyển sang điện thoại mới (D3) và chứng minh máy cũ không còn cần thiết.",
    conceptBlocks: [
      {
        heading: "Phân biệt 3 khái niệm: Thiết bị · Phiên đăng nhập · Phương thức xác minh",
        body: "Thiết bị là phần cứng (D1, D2, D3). Phiên đăng nhập (session) là trạng thái đang vào sẵn tài khoản trên thiết bị đó. Phương thức xác minh (F1, F2) là yếu tố thứ hai dùng khi đăng nhập mới. Gỡ F1 không tự đăng xuất phiên đang mở trên D2, và đăng xuất D2 không tự gỡ F1.",
      },
      {
        heading: "Nguyên tắc vàng trước khi gỡ phương thức cũ",
        body: "Chỉ thấy F2 hiện trong danh sách đã thêm là CHƯA đủ để giao máy cũ. Bạn phải mở một phiên đăng nhập thử độc lập và xác minh thành công bằng F2 trước; sau đó mới gỡ F1 và kết thúc phiên trên D2 (hai bước cuối có thể làm theo thứ tự nào cũng được).",
      },
    ],
    glossary: [
      { term: "Phiên (Session)", meaning: "Trạng thái đã đăng nhập trên một trình duyệt hoặc ứng dụng cụ thể." },
      { term: "Phương thức xác minh (Factor)", meaning: "Yếu tố thứ hai (F1/F2) chứng minh quyền sở hữu khi đăng nhập." },
      { term: "Kênh phục hồi (Recovery)", meaning: "Đường dự phòng chính thức (R1) được kiểm tra trước để phòng trường hợp mất thiết bị." },
    ],
    workedExample: {
      title: "Ví dụ minh họa (chủ đề khác: đổi khóa dự phòng trên tủ hồ sơ)",
      context:
        "Khi làm chìa mới cho tủ lớp học: (1) thử mở ổ khóa bằng chìa mới nhiều lần trước; (2) chỉ sau khi chắc chắn chìa mới mở được mới thu hồi và vô hiệu chìa cũ.",
      takeaway:
        "Luôn xác nhận phương án thay thế hoạt động thực tế trước khi loại bỏ phương án đang hoạt động.",
    },
    starterCode: "",
    steps: [
      {
        id: "inspect-recovery",
        order: 1,
        title: "Nhận diện phiên đang kiểm soát & kiểm tra kênh dự phòng R1",
        description: "Xác nhận D1/D2 còn vào được và kiểm tra R1 ở trạng thái sẵn sàng (không để lộ bí mật).",
        points: 15,
        mandatory: false,
      },
      {
        id: "add-verify-f2",
        order: 2,
        title: "Thêm và xác minh phương thức mới F2 trên D3",
        description: "Thực hiện từ phiên đủ quyền trên D1; nếu thử nhánh lỗi thì giữ nguyên F1.",
        points: 20,
        mandatory: true,
      },
      {
        id: "test-login-f2",
        order: 3,
        title: "Đăng nhập thử độc lập bằng F2 trước khi tháo F1",
        description: "Chứng minh F2 hoạt động thực tế ở một phiên mới — bỏ qua bước này không thể đạt.",
        points: 25,
        mandatory: true,
      },
      {
        id: "cleanup-d2-f1",
        order: 4,
        title: "Loại F1 và kết thúc phiên trên điện thoại cũ D2",
        description: "Thực hiện đủ cả hai thao tác (thứ tự linh hoạt) sau khi F2 đã đăng nhập thử thành công.",
        points: 20,
        mandatory: true,
      },
      {
        id: "lost-device-reflection",
        order: 5,
        title: "Giải thích & xử lý biến thể mất điện thoại D2",
        description: "Chọn đúng quy trình khi D2 đã bị thất lạc và giải thích khác biệt với trường hợp còn giữ D2.",
        points: 20,
        mandatory: false,
      },
    ],
    commonMistakes: [
      "Gỡ F1 ngay khi mới bấm thêm F2 mà chưa mở phiên thử đăng nhập bằng F2.",
      "Chỉ gỡ F1 nhưng quên kết thúc phiên đang đăng nhập sẵn trên điện thoại cũ D2.",
      "Gửi mã xác minh cho người tự xưng là bộ phận hỗ trợ kỹ thuật.",
      "Áp nguyên quy trình còn giữ máy D2 sang tình huống D2 đã bị mất.",
    ],
    hints: [
      {
        level: 1,
        title: "Gợi ý cấp 1 · Phương án dự phòng",
        body: "Nếu điện thoại mới D3 gặp lỗi lúc thiết lập F2, Lan cần kiểm tra thiết bị và kênh dự phòng nào trước để không bao giờ bị khóa khỏi tài khoản?",
      },
      {
        level: 2,
        title: "Gợi ý cấp 2 · Khác biệt giữa “đã thêm” và “đã đăng nhập thử”",
        body: "Thấy F2 xuất hiện trong danh sách chỉ chứng minh bước gắn mã đã lưu, chưa chứng minh ứng dụng trên D3 sinh đúng mã khi đăng nhập thật ở phiên độc lập.",
      },
      {
        level: 3,
        title: "Gợi ý cấp 3 · Sơ đồ điều kiện trước khi tháo F1",
        body: "Thứ tự an toàn: Kiểm tra D1 & R1 → Thêm F2 trên D3 → Xác minh F2 thành công → Đăng nhập thử phiên mới bằng F2 → Loại F1 + Kết thúc phiên D2 (cả hai thứ tự cuối đều đúng).",
      },
    ],
    selfCheck: {
      question: "Thấy F2 đã xuất hiện trong danh sách phương thức có đủ để giao điện thoại cũ D2 cho cửa hàng ngay chưa?",
      options: [
        {
          id: "not-enough",
          label: "Chưa đủ — cần đăng nhập thử ở phiên độc lập bằng F2, sau đó mới gỡ F1 và kết thúc phiên trên D2.",
          isCorrect: true,
          explanation:
            "Chính xác! Thử đăng nhập độc lập chứng minh F2 hoạt động thật, còn gỡ F1 và đăng xuất D2 đảm bảo máy cũ không giữ quyền truy cập.",
        },
        {
          id: "enough",
          label: "Đủ rồi, chỉ cần đóng ứng dụng trên máy cũ là xong.",
          isCorrect: false,
          explanation:
            "Chưa an toàn. Đóng ứng dụng không kết thúc phiên đăng nhập, và chưa thử F2 có nguy cơ mất quyền truy cập nếu F2 cấu hình sai.",
        },
      ],
    },
    transferChallenge: {
      title: "Tình huống biến thể: Điện thoại cũ D2 bị thất lạc",
      prompt:
        "Giả sử D2 không còn trong tay Lan mà đã bị thất lạc ở quán cà phê. Bạn KHÔNG thể áp nguyên quy trình cũ — hãy chọn hướng xử lý đúng trong mục Biến thể ở khung thực hành.",
      guidance:
        "Ưu tiên: dùng kênh phục hồi chính thức, bảo vệ/thu hồi phiên D2, báo đầu mối lớp học chính thức, không chia sẻ OTP và xác minh lại thiết bị còn tin cậy sau xử lý.",
    },
    reviewLinks: [
      { label: "Xem lộ trình An toàn thông tin (36 phòng)", href: "/learn/paths/an-toan-thong-tin" },
      { label: "Xem khóa SEC1 (9 phòng)", href: "/learn/courses/sec1-an-toan-so-co-ban" },
    ],
    sources: [
      {
        label: "NIST NICE Cybersecurity Workforce Framework",
        url: "https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center",
        accessedOn: "2026-12-25",
        note: "Khung tham chiếu kỹ năng quản lý danh tính và bảo vệ tài khoản.",
      },
      {
        label: "NIST Cybersecurity Framework (CSF)",
        url: "https://www.nist.gov/cyberframework",
        accessedOn: "2026-12-25",
        note: "Tham chiếu nguyên tắc kiểm soát truy cập và phục hồi an toàn.",
      },
    ],
  },
};

export function getM1RoomContent(slug: string): M1RoomContent | undefined {
  const key = slug.toLowerCase();
  if (key === "web1-01" || key === "js1-01" || key === "sec1-01") {
    return M1_ROOMS[key];
  }
  return undefined;
}
