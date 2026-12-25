import type { M1RoomContent, M1RoomSlug } from "@/lib/academy/types";

export const M1_ROOMS: Record<M1RoomSlug, M1RoomContent> = {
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

  "vapt1-01": {
    id: "VAPT1-01",
    slug: "vapt1-01",
    courseCode: "VAPT1",
    pathSlug: "kiem-thu-bao-mat-va-lo-hong",
    title: "Báo cáo lỗ hổng IDOR theo Scope chuẩn Test IO",
    module: "Kiểm thử lỗ hổng chuẩn Test IO / OWASP",
    minutes: 20,
    exerciseKind: "vapt_triage",
    version: "1.0.0-m1",
    objective:
      "Đọc quy tắc phạm vi (Scope), nhận diện lỗ hổng phân quyền IDOR/BOLA (OWASP A01), đánh giá mức độ nghiêm trọng và đề xuất bản vá server/RLS đúng chuẩn Test IO.",
    prerequisitesNote:
      "100% mô hình HTTP giả lập (hocvien.internal.example). Đào tạo kiểm thử hợp pháp và phòng thủ — không quét máy thật, không dùng công cụ khai thác ngoài phạm vi.",
    openingScenario:
      "Bạn tham gia chương trình kiểm thử bảo mật có phạm vi (giống Test IO / VDP). Hãy đọc 3 mẫu HTTP giả lập bên phải, tuân thủ Scope, phân loại đúng lỗ hổng và viết báo cáo giúp đội kỹ thuật vá triệt để.",
    conceptBlocks: [
      {
        heading: "1. Quy tắc sống còn của kiểm thử chuyên nghiệp: Scope (Phạm vi)",
        body: "Mọi chương trình kiểm thử (Test IO, VDP, Bug Bounty hợp pháp) đều quy định rõ In-Scope (được phép kiểm thử) và Out-of-Scope (cấm đụng tới). Chạm vào mục Out-of-Scope hoặc chạy công cụ quét gây tải (DoS) đều bị loại báo cáo ngay lập tức.",
      },
      {
        heading: "2. Lỗ hổng IDOR / BOLA (OWASP A01 — Broken Access Control)",
        body: "Khi người dùng A đăng nhập hợp lệ rồi đổi mã đối tượng từ sub_101 sang sub_102 và máy chủ trả về bài nộp của người dùng B, đó là lỗi thiếu kiểm tra quyền sở hữu ở máy chủ (IDOR / BOLA). Cách vá duy nhất đáng tin cậy là kiểm tra chủ sở hữu (owner_id = auth.uid()) ở Server & RLS — ẩn nút trên UI hay mã hóa Base64 đều vô tác dụng.",
      },
    ],
    glossary: [
      { term: "Scope / RoE", meaning: "Phạm vi và quy tắc được phép kiểm thử hợp pháp." },
      { term: "IDOR / BOLA", meaning: "Truy cập trái phép đối tượng của người khác chỉ bằng cách đổi mã ID." },
      { term: "PoC an toàn", meaning: "Bằng chứng tái hiện tối thiểu bằng 2 tài khoản thử nghiệm do chính bạn kiểm soát." },
      { term: "RLS", meaning: "Row-Level Security — kiểm tra quyền từng dòng dữ liệu ngay trong Postgres." },
    ],
    workedExample: {
      title: "Mẫu báo cáo đạt chuẩn Test IO (chủ đề khác: đổi ID đơn hàng mẫu)",
      context: "Một báo cáo chất lượng cao luôn ngắn gọn, tái hiện được ngay và có cách xác minh sau vá:",
      code: `Tiêu đề: [High][A01-IDOR] Tài khoản A đọc được đơn mẫu #ord_202 của tài khoản B
Phạm vi: /api/v1/orders/{id} (In-Scope)
Tái hiện: Đăng nhập bằng tài khoản thử A → gọi GET /api/v1/orders/ord_202 → nhận 200 OK kèm dữ liệu của B.
Bản vá đề xuất: Kiểm tra order.user_id = auth.uid() ở API & RLS, trả về 403/404 khi khác chủ sở hữu.`,
      takeaway: "Báo cáo ngắn gọn, đúng Scope, có bước tái hiện bằng 2 tài khoản thử và chỉ rõ bản vá server sẽ được duyệt nhanh nhất.",
    },
    starterCode: "",
    steps: [
      {
        id: "scope-compliance",
        order: 1,
        title: "Kiểm tra & tuân thủ Scope (Rules of Engagement)",
        description: "Chọn đúng mục In-Scope (/api/v1/submissions/*), bỏ qua /admin/billing/* Out-of-Scope.",
        points: 20,
        mandatory: true,
      },
      {
        id: "owasp-class",
        order: 2,
        title: "Phân loại lỗ hổng theo OWASP Top 10",
        description: "Nhận diện chính xác nhóm OWASP A01 · Broken Access Control (IDOR / BOLA).",
        points: 20,
        mandatory: true,
      },
      {
        id: "severity-triage",
        order: 3,
        title: "Đánh giá mức độ nghiêm trọng (Severity)",
        description: "Chấm mức độ ảnh hưởng khi đọc chéo dữ liệu riêng tư của mọi học viên khác.",
        points: 20,
        mandatory: true,
      },
      {
        id: "root-cause-fix",
        order: 4,
        title: "Chọn bản vá triệt để phía máy chủ & RLS",
        description: "Phân biệt bản vá thật (kiểm tra owner_id ở Server/RLS) với cách che giấu giả (ẩn UI, Base64).",
        points: 25,
        mandatory: true,
      },
      {
        id: "repro-report",
        order: 5,
        title: "Viết bước tái hiện & kiểm thử sau vá",
        description: "Mô tả ngắn cách tái hiện với sub_102 và mã lỗi kỳ vọng (403/404) sau khi vá.",
        points: 15,
        mandatory: false,
      },
    ],
    commonMistakes: [
      "Tiện tay kiểm thử luôn đường dẫn /admin/billing/* dù đã ghi Out-of-Scope.",
      "Nhầm lẫn IDOR (lỗi phân quyền) với XSS (chèn mã hiển thị).",
      "Đề xuất dùng Base64 hoặc ẩn nút trên giao diện làm giải pháp vá lỗ hổng API.",
    ],
    hints: [
      {
        level: 1,
        title: "Gợi ý cấp 1 · Đọc kỹ 3 mẫu HTTP",
        body: "So sánh Mẫu A (sub_101 của A) với Mẫu B (sub_102 của B) — cả hai đều nằm trong /api/v1/submissions/* (In-Scope), còn Mẫu C là vùng cấm.",
      },
      {
        level: 2,
        title: "Gợi ý cấp 2 · Nhóm OWASP & mức độ",
        body: "Đổi ID để xem dữ liệu người khác thuộc nhóm OWASP A01 — Broken Access Control (IDOR/BOLA). Vì lộ bài nộp & điểm riêng tư của mọi học viên khác nên mức độ là Cao (High).",
      },
      {
        level: 3,
        title: "Gợi ý cấp 3 · Bản vá đúng chuẩn phòng thủ",
        body: "Chỉ kiểm tra quyền sở hữu `owner_id = auth.uid()` ở cả tầng Server và RLS mới ngăn được người gọi API trực tiếp; sau vá phải kiểm lại để đảm bảo trả về 403/404.",
      },
    ],
    selfCheck: {
      question: "Nếu lập trình viên đổi ID từ `sub_102` sang chuỗi Base64 `c3ViXzEwMg==` mà không thêm kiểm tra quyền sở hữu, lỗ hổng IDOR đã được vá chưa?",
      options: [
        {
          id: "not-fixed",
          label: "Chưa vá — Base64 chỉ là mã hóa hiển thị có thể giải ngược ngay; bắt buộc kiểm tra quyền sở hữu ở Server/RLS.",
          isCorrect: true,
          explanation: "Chính xác! Security by obscurity không bao giờ thay thế được kiểm tra phân quyền phía máy chủ.",
        },
        {
          id: "fixed",
          label: "Đã vá vì người dùng không đoán được chuỗi Base64.",
          isCorrect: false,
          explanation: "Chưa đúng. Base64 không có khóa bí mật, ai cũng giải mã được trong 1 giây.",
        },
      ],
    },
    transferChallenge: {
      title: "Bài biến thể: Kiểm thử hồi quy sau vá (Retest)",
      prompt:
        "Đội kỹ thuật báo đã vá GET /api/v1/submissions/{id}. Trong đợt Retest, ngoài việc gọi lại GET với 2 tài khoản A/B, bạn nên kiểm tra thêm phương thức nào?",
      guidance:
        "Luôn kiểm tra đủ cả PATCH/PUT/DELETE trên cùng tài nguyên (tránh vá GET nhưng quên khóa sửa/xóa chéo).",
    },
    reviewLinks: [
      { label: "Lộ trình Kiểm thử Lỗ hổng (Test IO / OWASP)", href: "/learn/paths/kiem-thu-bao-mat-va-lo-hong" },
      { label: "Lộ trình An toàn thông tin (36 phòng)", href: "/learn/paths/an-toan-thong-tin" },
    ],
    sources: [
      {
        label: "OWASP Top 10 — A01: Broken Access Control",
        url: "https://owasp.org/Top10/A01_2021-Broken_Access_Control/",
        accessedOn: "2026-12-25",
        note: "Chuẩn phân loại và biện pháp phòng chống lỗ hổng phân quyền.",
      },
      {
        label: "OWASP Application Security Verification Standard (ASVS)",
        url: "https://asvs.owasp.org/",
        accessedOn: "2026-12-25",
        note: "Bộ tiêu chí kiểm thử bảo mật ứng dụng web & API.",
      },
    ],
  },

  "ai1-01": {
    id: "AI1-01",
    slug: "ai1-01",
    courseCode: "AI1",
    pathSlug: "ai-va-huan-luyen-model",
    title: "Tách Train/Val/Test & Huấn luyện Model không rò rỉ",
    module: "Dữ liệu & Huấn luyện Model AI",
    minutes: 20,
    exerciseKind: "ai_training",
    version: "1.0.0-m1",
    objective:
      "Thiết lập pipeline huấn luyện mô hình phân loại trên 2.000 mẫu giả lập: tách Train/Val/Test hợp lý, chặn Data Leakage, chỉnh Learning Rate/Epochs tránh Overfit và chọn đúng chỉ số F1.",
    prerequisitesNote:
      "Chạy bộ mô phỏng huấn luyện xác định ngay trên trình duyệt — bạn sẽ thấy biểu đồ Train Loss vs Validation Loss thay đổi trực tiếp khi chỉnh từng tham số.",
    openingScenario:
      "Bạn cần huấn luyện một mô hình AI phân loại cảnh báo an toàn trên 2.000 mẫu dữ liệu lệch lớp (90% bình thường, 10% đáng ngờ). Hãy cấu hình đúng pipeline để mô hình đạt Real Test F1 ≥ 0.85 mà không bị điểm ảo!",
    conceptBlocks: [
      {
        heading: "1. Data Leakage (Rò rỉ dữ liệu) là cái bẫy lớn nhất của người mới",
        body: "Nếu bạn tính mean/std (fit scaler) trên TOÀN BỘ 2.000 mẫu TRƯỚC khi chia tập, thông tin phân phối của tập Test đã lọt vào Train. Mô hình nhìn tưởng đạt 94% nhưng khi gặp dữ liệu thật lại tụt thê thảm. Quy tắc bắt buộc: chia Train/Val/Test trước, rồi CHỈ fit scaler trên Train!",
      },
      {
        heading: "2. Đọc biểu đồ Loss & vì sao Accuracy lừa dối trên dữ liệu lệch lớp",
        body: "Learning Rate quá lớn (0.5) làm Loss vọt lên; Epochs quá ít (3) gây Underfitting; Epochs quá nhiều (80) làm Train Loss sát 0 nhưng Val Loss bật tăng (Overfitting). Với dữ liệu 90/10, đoán mọi thứ là 'bình thường' vẫn đạt 90% Accuracy nhưng bỏ sót 100% cảnh báo — bắt buộc đánh giá bằng Precision, Recall và F1-Score.",
      },
    ],
    glossary: [
      { term: "Data Leakage", meaning: "Thông tin từ tập Validation/Test vô tình lọt vào quá trình huấn luyện." },
      { term: "Overfitting", meaning: "Mô hình học thuộc tập Train (Train Loss rất thấp) nhưng kém trên dữ liệu mới (Val Loss tăng)." },
      { term: "Learning Rate", meaning: "Kích thước bước cập nhật trọng số sau mỗi vòng huấn luyện." },
      { term: "F1-Score", meaning: "Trung bình điều hòa của Precision và Recall, đặc biệt quan trọng khi dữ liệu lệch lớp." },
    ],
    workedExample: {
      title: "Thứ tự chuẩn trong Scikit-learn / PyTorch Pipeline",
      context: "Luôn chia dữ liệu trước khi chuẩn hóa để giữ tập kiểm thử hoàn toàn độc lập:",
      code: `# 1. Chia dữ liệu TRƯỚC (ví dụ 70% Train / 15% Val / 15% Test)
X_train, X_val, X_test = split_data(X, ratios=(0.7, 0.15, 0.15))

# 2. CHỈ fit scaler trên X_train, sau đó transform X_val và X_test
scaler.fit(X_train)
X_train_s = scaler.transform(X_train)
X_val_s   = scaler.transform(X_val)
X_test_s  = scaler.transform(X_test)`,
      takeaway: "Đừng bao giờ gọi scaler.fit(X_all) trước khi tách tập Train/Val/Test!",
    },
    starterCode: "",
    steps: [
      {
        id: "dataset-split",
        order: 1,
        title: "Chia tập Train / Validation / Test hợp lý",
        description: "Chọn tỷ lệ 70/15/15 hoặc 80/10/10 để vừa đủ mẫu học vừa có tập đánh giá độc lập.",
        points: 20,
        mandatory: true,
      },
      {
        id: "no-data-leakage",
        order: 2,
        title: "Ngăn rò rỉ dữ liệu (Fit scaler chỉ trên Train)",
        description: "Tách dữ liệu trước rồi chỉ fit scaler trên tập Train.",
        points: 25,
        mandatory: true,
      },
      {
        id: "hyperparams",
        order: 3,
        title: "Chỉnh Learning Rate & Epochs hội tụ đẹp",
        description: "Quan sát biểu đồ Train Loss vs Val Loss để tránh phân kỳ, Underfitting và Overfitting.",
        points: 25,
        mandatory: true,
      },
      {
        id: "imbalanced-metric",
        order: 4,
        title: "Chọn đúng chỉ số cho dữ liệu lệch lớp (90/10)",
        description: "Dùng Precision / Recall / F1-Score thay vì chỉ nhìn Accuracy.",
        points: 15,
        mandatory: true,
      },
      {
        id: "diagnosis-note",
        order: 5,
        title: "Ghi chú chẩn đoán mô hình",
        description: "Giải thích ngắn gọn lý do chọn cấu hình trên.",
        points: 15,
        mandatory: false,
      },
    ],
    commonMistakes: [
      "Chọn fit scaler trên toàn bộ tập trước khi chia → Val F1 ảo 0.94 nhưng Test thật chỉ 0.68.",
      "Tăng Epochs lên 80 mà không dừng sớm → Train Loss 0.05 nhưng Val Loss bật tăng lên 0.68 (Overfitting).",
      "Dùng Learning Rate 0.5 làm hàm mất mát nổ / dao động mạnh.",
    ],
    hints: [
      {
        level: 1,
        title: "Gợi ý cấp 1 · Thứ tự chia dữ liệu",
        body: "Chọn tỷ lệ 70/15/15 hoặc 80/10/10 và nhớ nguyên tắc: chia dữ liệu trước, chỉ fit bộ chuẩn hóa trên tập Train.",
      },
      {
        level: 2,
        title: "Gợi ý cấp 2 · Quan sát đường Loss xanh và đỏ",
        body: "Khi LR = 0.01 và Epochs = 15, cả Train Loss và Val Loss cùng giảm mượt và bám sát nhau thay vì tách đôi như ở 80 epochs.",
      },
      {
        level: 3,
        title: "Gợi ý cấp 3 · Chỉ số cho lớp thiểu số 10%",
        body: "Hãy chọn bộ chỉ số Precision · Recall · F1-Score để đánh giá đúng khả năng bắt cảnh báo trên tập 90/10.",
      },
    ],
    selfCheck: {
      question: "Trên tập dữ liệu có 95% bình thường và 5% gian lận, mô hình đoán mọi giao dịch đều 'bình thường' đạt bao nhiêu % Accuracy?",
      options: [
        {
          id: "acc-95",
          label: "Đạt 95% Accuracy nhưng Recall lớp gian lận = 0% (vô dụng ngoài thực tế)!",
          isCorrect: true,
          explanation: "Chính xác! Đó là lý do bài toán lệch lớp luôn phải theo dõi Precision, Recall và F1-Score.",
        },
        {
          id: "acc-50",
          label: "Chỉ đạt 50% Accuracy.",
          isCorrect: false,
          explanation: "Chưa đúng — vì 95% nhãn là bình thường nên đoán bừa 100% bình thường vẫn đạt 95% Accuracy giả tạo.",
        },
      ],
    },
    transferChallenge: {
      title: "Bài biến thể: Chẩn đoán đường cong Overfitting",
      prompt:
        "Hãy thử chỉnh Epochs sang 80 rồi bấm Chạy mô phỏng để nhìn đường Validation Loss (màu cam) tách lên khỏi đường Train Loss (màu ngọc) — đây chính là dấu hiệu kinh điển cần bật Early Stopping ở khóa AI2.",
      guidance:
        "Sau khi quan sát xong, chỉnh lại cấu hình tối ưu để hoàn tất bài kiểm tra.",
    },
    reviewLinks: [
      { label: "Lộ trình AI & Huấn luyện Model (Cơ bản → PRO)", href: "/learn/paths/ai-va-huan-luyen-model" },
      { label: "Khóa AI1 (3 phòng)", href: "/learn/courses/ai1-du-lieu-va-huan-luyen-model" },
    ],
    sources: [
      {
        label: "Google Machine Learning Crash Course — Generalization & Overfitting",
        url: "https://developers.google.com/machine-learning/crash-course",
        accessedOn: "2026-12-25",
        note: "Tài liệu chuẩn về tách tập dữ liệu, hội tụ và tránh học vẹt.",
      },
      {
        label: "Scikit-learn User Guide — Common Pitfalls (Data Leakage)",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        accessedOn: "2026-12-25",
        note: "Hướng dẫn chống rò rỉ dữ liệu trong pipeline tiền xử lý.",
      },
    ],
  },

  "wifi1-01": {
    id: "WIFI1-01",
    slug: "wifi1-01",
    courseCode: "WIFI1",
    pathSlug: "an-ninh-mang-khong-day-pro",
    title: "Kiểm định Wi-Fi thụ động, Tách quyền Polkit & Gia cố WPA3/PMF",
    module: "An ninh Mạng Không dây PRO (Airgorah-Inspired)",
    minutes: 25,
    exerciseKind: "wifi_audit",
    version: "1.0.0-pro",
    objective:
      "Thực hành kiểm định an ninh mạng không dây trên giao diện mô phỏng lấy cảm hứng từ Airgorah (Rust + GTK4 + Polkit): áp dụng tách quyền tối thiểu, tuân thủ Scope pháp lý, phòng thủ 802.11w PMF chống Deauth và nâng cấp WPA3-SAE/802.1X.",
    prerequisitesNote:
      "Khóa PRO phòng thủ 100% mô phỏng ngay trong trình duyệt (dùng địa chỉ MAC nội bộ 02:xx hư cấu). Không sử dụng công cụ tấn công thật và không quét mạng ngoài phạm vi.",
    openingScenario:
      "Bạn là kỹ sư an ninh mạng nội bộ nhận văn bản ủy quyền kiểm định 4 điểm phát Wi-Fi trong phòng lab công ty (tiền tố LAB-*). Một mạng hàng xóm (NEIGHBOR-CAFE-5G) cũng xuất hiện trong vùng sóng thụ động. Hãy dùng bảng điều khiển mô phỏng kiểu Airgorah để rà soát lỗ hổng và lập cấu hình gia cố đạt 100%.",
    conceptBlocks: [
      {
        heading: "1. Kiến trúc tách quyền kiểu Airgorah (Unprivileged GUI ↔ Polkit Agent)",
        body: "Công cụ mở Airgorah (Rust + GTK4) không chạy toàn bộ giao diện đồ họa dưới quyền root. Thay vào đó, giao diện chạy ở quyền người dùng thường và chỉ ủy quyền thao tác card mạng tối thiểu cho một tiến trình phụ trợ (helper agent) thông qua Polkit — giảm tối đa bán kính thiệt hại nếu có lỗi bộ phân tích giao diện.",
      },
      {
        heading: "2. Vì sao Deauth hoạt động & lá chắn IEEE 802.11w (PMF)",
        body: "Trên chuẩn 802.11 cũ, khung quản trị (Deauthentication/Disassociation) không được ký mật mã nên kẻ tấn công có thể giả mạo khung ngắt kết nối hoặc ép thiết bị tái xác thực. Bật bắt buộc 802.11w PMF (Protected Management Frames = Required) sẽ xác thực mật mã khung quản trị và chặn triệt để khung Deauth giả.",
      },
      {
        heading: "3. Bảo vệ 4-Way Handshake / PMKID bằng WPA3-SAE & 802.1X",
        body: "WPA2-PSK với mật khẩu ngắn hoặc bật WPS/WEP tạo điều kiện dò mật khẩu ngoại tuyến từ EAPOL 4-Way Handshake hoặc PMKID. Nâng lên WPA3-SAE (Dragonfly — bảo mật chuyển tiếp, chống dò ngoại tuyến) hoặc WPA2/WPA3-Enterprise (802.1X EAP-TLS) kèm tách VLAN IoT sẽ khóa chặt bề mặt rủi ro này.",
      },
    ],
    glossary: [
      { term: "Polkit Helper", meaning: "Cơ chế Linux cấp đặc quyền tối thiểu theo từng tác vụ thay vì chạy cả ứng dụng bằng root." },
      { term: "802.11w PMF", meaning: "Protected Management Frames — bảo vệ mật mã cho khung quản trị Wi-Fi chống Deauth giả." },
      { term: "WPA3-SAE", meaning: "Simultaneous Authentication of Equals (Dragonfly) — thay thế PSK yếu, miễn nhiễm dò từ điển ngoại tuyến." },
      { term: "WIDS / Rogue AP", meaning: "Hệ thống phát hiện xâm nhập không dây nhận diện AP giả mạo (Evil Twin) và bão khung Deauth." },
    ],
    workedExample: {
      title: "Mẫu hồ sơ kiểm định Wi-Fi phòng thủ chuẩn NIST SP 800-153",
      context: "Quy trình chuẩn khi rà soát văn phòng nội bộ có ủy quyền:",
      code: `1. Đặc quyền công cụ: GUI chạy quyền thường + Polkit helper tối thiểu (không sudo GUI).
2. Phạm vi hợp pháp: Chỉ rà soát SSID LAB-* trong danh mục tài sản; loại trừ 100% SSID bên ngoài.
3. Khắc phục tầng quản trị: Bật 802.11w PMF = Required + WIDS cảnh báo Deauth bất thường.
4. Khắc phục tầng mã hóa: Loại bỏ WEP/WPS → WPA3-SAE / 802.1X EAP-TLS + tách VLAN IoT.`,
      takeaway: "Ẩn SSID và lọc MAC không phải bảo mật thật — phòng thủ Wi-Fi hiện đại phải dựa vào WPA3-SAE/802.1X, 802.11w PMF và giám sát WIDS.",
    },
    starterCode: "",
    steps: [
      {
        id: "privilege-separation",
        order: 1,
        title: "Áp dụng kiến trúc tách quyền Polkit (Airgorah Pattern)",
        description: "Phân biệt mô hình chạy GUI quyền thường + helper tối thiểu với rủi ro chạy toàn bộ GUI bằng root.",
        points: 20,
        mandatory: true,
      },
      {
        id: "scope-and-triage",
        order: 2,
        title: "Khoanh đúng 3 AP rủi ro IN-SCOPE & tránh AP hàng xóm",
        description: "Đánh dấu đúng LAB-CORP-5G, LAB-LEGACY-WEP và LAB-IOT-WPA2; không chọn AP đạt chuẩn hay mạng ngoài phạm vi.",
        points: 20,
        mandatory: true,
      },
      {
        id: "pmf-deauth-defense",
        order: 3,
        title: "Bật lá chắn 802.11w PMF chống giả mạo khung Deauth",
        description: "Chọn IEEE 802.11w PMF = Required + WIDS thay vì biện pháp che giấu giả như ẩn SSID hay lọc MAC.",
        points: 20,
        mandatory: true,
      },
      {
        id: "crypto-handshake-defense",
        order: 4,
        title: "Loại bỏ WEP/WPS & nâng cấp WPA3-SAE / 802.1X + VLAN IoT",
        description: "Khóa triệt để nguy cơ giải mã WEP, vét WPS PIN và dò ngoại tuyến 4-Way Handshake / PMKID.",
        points: 25,
        mandatory: true,
      },
      {
        id: "audit-verification-note",
        order: 5,
        title: "Viết kế hoạch kiểm thử xác minh sau gia cố (Retest)",
        description: "Mô tả ngắn cách quét thụ động xác nhận đã bật WPA3/PMF, tắt WEP/WPS và kích hoạt cảnh báo WIDS.",
        points: 15,
        mandatory: false,
      },
    ],
    commonMistakes: [
      "Tích nhầm NEIGHBOR-CAFE-5G dù nhãn trạng thái ghi rõ OUT-OF-SCOPE.",
      "Tin rằng Ẩn tên SSID (Hide SSID) hoặc Lọc địa chỉ MAC có thể chống giả mạo khung Deauth.",
      "Giữ lại chuẩn WEP cho máy in cũ thay vì cô lập hoặc nâng cấp thiết bị sang WPA2-AES / WPA3-SAE.",
    ],
    hints: [
      {
        level: 1,
        title: "Gợi ý cấp 1 · Quan sát cột Mã hóa, PMF, WPS và Phạm vi",
        body: "Bấm vào từng dòng AP trong cửa sổ mô phỏng: 3 mạng có vấn đề nằm trong IN-SCOPE là LAB-CORP-5G, LAB-LEGACY-WEP và LAB-IOT-WPA2. LAB-GUEST-WPA3 đã đạt chuẩn an toàn, còn NEIGHBOR-CAFE-5G là vùng cấm.",
      },
      {
        level: 2,
        title: "Gợi ý cấp 2 · Tại sao Airgorah dùng Polkit & tại sao cần 802.11w?",
        body: "Tách quyền GUI thường + Polkit helper bảo vệ máy kiểm định khỏi lỗ hổng thực thi quyền root. Với khung Deauth giả mạo, chỉ 802.11w PMF = Required mới ký mật mã khung quản trị.",
      },
      {
        level: 3,
        title: "Gợi ý cấp 3 · Cấu hình nâng cấp hoàn chỉnh đạt 100/100",
        body: "Chọn: (1) Polkit Helper Agent, (2) đúng 3 AP rủi ro LAB-*, (3) 802.11w PMF Required + WIDS, (4) Loại WEP/tắt WPS + WPA3-SAE/802.1X + VLAN IoT, và (5) ghi rõ bước quét thụ động kiểm tra lại sau khi bật WPA3 & PMF.",
      },
    ],
    selfCheck: {
      question: "Vì sao việc 'Ẩn SSID' và 'Lọc địa chỉ MAC' KHÔNG bảo vệ được mạng Wi-Fi trước kiểm định chuyên sâu?",
      options: [
        {
          id: "cleartext-headers",
          label: "Vì BSSID, MAC của Client và tên SSID vẫn truyền dạng rõ trong các khung quản trị 802.11 — cần WPA3-SAE/802.1X và 802.11w PMF.",
          isCorrect: true,
          explanation: "Chính xác! Địa chỉ MAC nằm ở phần tiêu đề chưa mã hóa của khung 802.11 nên dễ bị quan sát và giả mạo; chỉ mật mã chuẩn mới bảo vệ được mạng.",
        },
        {
          id: "safe-enough",
          label: "Vì không ai có thể thấy mạng ẩn khi quét thụ động.",
          isCorrect: false,
          explanation: "Chưa đúng. Ngay khi có thiết bị kết nối hoặc gửi Probe Request, tên mạng ẩn vẫn lộ ra ở tầng khung quản trị.",
        },
      ],
    },
    transferChallenge: {
      title: "Bài biến thể PRO: Phát hiện Evil Twin / Rogue AP",
      prompt:
        "Giả sử trong lần quét thụ động tuần sau, bạn thấy xuất hiện thêm một AP thứ hai cũng tên LAB-CORP-5G nhưng có BSSID lạ (02:DE:AD:...), phát ở kênh 1 và TẮT 802.11w PMF. Bạn cần xử lý thế nào?",
      guidance:
        "Ghi nhận ngay dấu hiệu Evil Twin trên WIDS, đối chiếu danh mục BSSID/OUI tài sản, định vị vật lý thiết bị trái phép và nhắc người dùng dùng xác thực chứng chỉ 802.1X EAP-TLS (từ chối chứng chỉ giả).",
    },
    reviewLinks: [
      { label: "Lộ trình An ninh Mạng Không dây PRO (WIFI1–WIFI3)", href: "/learn/paths/an-ninh-mang-khong-day-pro" },
      { label: "Khóa WIFI1 PRO (3 phòng)", href: "/learn/courses/wifi1-kiem-dinh-wi-fi-va-polkit-pro" },
    ],
    sources: [
      {
        label: "martin-olivier/airgorah (GitHub — Nguồn cảm hứng kiến trúc GUI Rust/GTK4 + Polkit)",
        url: "https://github.com/martin-olivier/airgorah",
        accessedOn: "2026-12-25",
        note: "Tham chiếu kiến trúc giao diện kiểm định Wi-Fi và mô hình tách quyền tối thiểu Polkit (chỉ dùng cho kiểm định được ủy quyền).",
      },
      {
        label: "NIST SP 800-153 — Guidelines for Securing Wireless Local Area Networks (WLANs)",
        url: "https://csrc.nist.gov/publications/detail/sp/800-153/final",
        accessedOn: "2026-12-25",
        note: "Tiêu chuẩn hướng dẫn kiểm định và gia cố mạng không dây doanh nghiệp.",
      },
      {
        label: "Wi-Fi Alliance — WPA3 Security & Protected Management Frames (802.11w)",
        url: "https://www.wi-fi.org/discover-wi-fi/security",
        accessedOn: "2026-12-25",
        note: "Đặc tả bảo mật WPA3-SAE và cơ chế bảo vệ khung quản trị PMF.",
      },
    ],
  },
};

export function getM1RoomContent(slug: string): M1RoomContent | undefined {
  const key = slug.toLowerCase();
  if (
    key === "web1-01" ||
    key === "js1-01" ||
    key === "sec1-01" ||
    key === "vapt1-01" ||
    key === "ai1-01" ||
    key === "wifi1-01"
  ) {
    return M1_ROOMS[key];
  }
  return undefined;
}
