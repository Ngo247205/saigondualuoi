# 05 · Kiểm thử và bàn giao theo từng đợt

[Bản giao chính](../ANTIGRAVITY_ACADEMY.md) · [Hệ thống](04_HE_THONG.md)

Các mã dưới đây là **ca cần chạy**, chưa có kết quả. Đánh dấu `PASS`, `FAIL`, `BLOCKED`, `NOT RUN` kèm môi trường và bằng chứng. Ghi rõ mô phỏng cục bộ, PGlite, trình duyệt nối backend thử hay dịch vụ thật được phép. Không dùng kết quả của môi trường này thay cho môi trường khác.

## M0 · Đóng luồng cũ và kiểm tra hồi quy

| ID | Thao tác cần thử | Điều kiện đạt |
|---|---|---|
| N01 | Mở `/` ở desktop/mobile khi là khách và khi đã đăng nhập | Vào Học tập. Đúng 4 mục và active state. Không có sidebar xã hội, tab video hoặc Shop |
| N02 | Mở từng link cũ kể cả bài, tin nhắn, hồ sơ theo ID, query, URL demo | Không render hay tải trước dữ liệu cũ, không vòng lặp, không chuyển ID cũ vào tham số học tập |
| N03 | Đăng nhập từ bài đang làm, có và không có TOTP. Dùng callback xác nhận email thường | Về đúng đích nội bộ hợp lệ. Không còn fallback bảng tin. Cookie refresh còn hoạt động |
| N04 | Mở link khôi phục, thử phiên hết hạn và mã đã dùng trong môi trường thử | Luồng hợp lệ đổi mật khẩu được. Luồng lỗi cho phép yêu cầu lại. Không tới dashboard trước bước cần thiết |
| N05 | Kiểm bảng quyền action, RPC, Storage và URL trực tiếp bằng fixture tài khoản thử | Thao tác xã hội bị dừng ở đúng tầng. Hồ sơ cần cho Studio và hỗ trợ vẫn hoạt động. Ghi rõ phần chưa áp dụng live |
| N06 | Quan sát request khi vào Học tập và chuyển qua lại 4 mục | Không gọi unread chat, notifications, feed, video, friend suggestion. Không tải editor, mô hình âm thanh, Office và Three.js khi không cần |
| N07 | Thử Studio khách, Free, Pro, xuất một PPTX và DOCX có dấu. Kiểm lần lưu tài liệu khác tab nếu hỗ trợ | Mẫu đúng quyền, nội dung không mất, file sửa được, không tự mở quyền học hoặc làm hỏng revision |
| N08 | Mở Nhạc, Producer, Game, Arena rồi quay lại Học tập | Đúng nhóm cha, không tự phát âm thanh, dùng tệp được phép nếu cần. Game phản hồi và không giữ vòng lặp nền sau khi rời |
| N09 | Dùng app khi thiếu cấu hình trong môi trường phát triển tách biệt | Bài công khai mở được, UI giải thích giới hạn. Không giả lập user thật, không ghi thành tích hoặc mở admin |

## M1 · Phòng học dễ dùng

| ID | Thao tác cần thử | Điều kiện đạt |
|---|---|---|
| L01 | Khách mới mở một phòng từ trang chính | Không quá 2 thao tác từ trang chính, không bắt đăng nhập để đọc và thử |
| L02 | Tìm “bao mat”, “bảo mật”, “JavaScript”, mã phòng và từ khóa không có kết quả | Có từ đồng nghĩa bảo mật/an toàn thông tin, đúng bộ lọc khi back, không thấy nháp, có xóa lọc |
| L03 | Kiểm thử 360×800, 390×844, 768×1024 và 1440×900, sáng/tối | Không tràn trang, thanh đáy không đè nút. Khi mở bàn phím vẫn xem và sửa được, không mất nội dung |
| L04 | Chỉ dùng bàn phím, phóng to, giảm chuyển động, đọc trạng thái với trình đọc màn hình | Không mắc kẹt editor, thay thế kéo thả, thấy focus, hiểu lỗi không cần dựa vào màu hoặc âm thanh |
| L05 | WEB1-01 có liên kết không đích, sau đó sửa bằng ID khác ví dụ | Chỉ đúng chỗ sai, sau sửa chấp nhận lời giải tương đương. Mã gốc không bị ghi đè |
| L06 | JS1-01 thử các ca biên, dữ liệu sai, nhấn chạy khi đang xử lý và đổi tab | Kết quả đúng hợp đồng, trạng thái chờ/hủy rõ. Không nhầm kết quả bản cũ với bản đang chỉnh |
| L07 | SEC1-01 giả lập lỗi thêm F2, thử gỡ F1 sớm, sau đó xử lý đúng | Mô hình chặn bước mất quyền, giải thích, có thể phục hồi. Không thay đổi tài khoản thật |
| L08 | Mở cả ba cấp gợi ý, nhập nội dung, reset, tải lại, mất mạng và quay lại | Có xác nhận trước khi mất nháp, ghi rõ lưu ở đâu. Không gửi thành tích giả. Khách có thể xóa nháp |
| L09 | Học bài thử rồi chuyển sang đăng nhập, sau đó đổi tài khoản | Chỉ nhập nháp có đồng ý, xác nhận đúng chủ, không biến tự chấm thành điểm và không lộ bản nháp cho tài khoản khác |

## M2 · Nghiệp vụ, quyền và độ tin cậy

| ID | Thao tác cần thử | Điều kiện đạt |
|---|---|---|
| D01 | Cài chuỗi migration trên DB thử mới và DB thử có bản trước | Không mất tài liệu hay quan hệ cũ, policy và grant có đủ, có kịch bản khôi phục đã thử |
| D02 | Thực hiện ma trận quyền trong 04 ở các tầng app, DB, RPC và tệp | A không lấy bài B, người chấm chỉ thấy bài được giao. TOTP pending bị giới hạn. Không thể tự sửa điểm, vai trò |
| D03 | Hai tab cùng ghi danh hoặc gửi cùng một lượt | Một enrollment, một bản nộp và một hiệu ứng tính điểm. Cùng khóa gửi lặp khác nội dung phải báo xung đột |
| D04 | Hai tab ghi cùng revision nháp, sau đó mất mạng | Phát hiện xung đột và giữ cả hai nội dung cho người dùng chọn. Không đồng bộ nhầm giữa các tài khoản |
| D05 | Kiểm dữ liệu công khai trả về trên trang, API, file tĩnh và bản build | Không kèm test ẩn, đáp án chính thức, mã bí mật, hồ sơ riêng hay thông tin chấm của học viên khác |
| D06 | Job hết giờ, worker gián đoạn, sự kiện đến hai lần hoặc sai thứ tự | Quá giới hạn được ngắt. Lỗi hạ tầng không tính trượt. Không ghi đè kết quả mới và không đếm điểm lặp |
| D07 | Kiểm cấu hình cách ly trong hạ tầng kiểm thử chuyên dụng bằng ca kiểm tra vô hại | Có bằng chứng giới hạn tài nguyên, cách ly phiên, không có quyền mạng và dữ liệu chủ. Nếu chưa có, chứng minh chạy code tùy ý bị tắt |
| D08 | Soạn khóa thiếu rubric, trùng slug, vòng lặp môn trước, sửa sau duyệt | Không thể xuất bản. Trả lỗi vào đúng chỗ. Học viên không nhìn thấy bản nháp |
| D09 | Xuất v2 khi A đang học v1, B ghi danh mới. Thử lưu trữ khóa | A còn tiến độ và quy chế cũ, B theo bản mới. Có đường hỗ trợ khi nội dung bị gỡ |
| D10 | Chấm dự án, gửi phúc khảo, người thứ hai xem xét, thử lỗi audit | Có lý do, đúng phân công. Khi audit thất bại không có trạng thái “đã ghi điểm” nửa chừng |
| D11 | Thử hạn mức ghi danh, nộp và xác minh trong hai instance thử dùng chung | Vượt ngưỡng bị chặn hợp lý, trả thời gian thử lại, không cản đọc bài đã công khai |
| D12 | Xem dữ liệu xuất và log thử từ đầu đến cuối | Không lộ OTP, email cá nhân, khóa, mã chia sẻ công khai còn dùng được, nội dung bài riêng hay đáp án chưa công bố |

## M3–M5 · Thi, cấp giấy và chất lượng phát hành

| ID | Thao tác cần thử | Điều kiện đạt |
|---|---|---|
| E01 | Xác nhận có 6 WEB1, 6 JS1, 9 SEC1 và 3 dự án, 3 bài thi | Mỗi phòng có dữ liệu, thao tác thật, lời giải thích, test và bản duyệt. Không đếm phòng chỉ có tiêu đề |
| E02 | Kiểm thiếu một phòng, thiếu dự án, điểm dự án 74/75, đề bị tạm dừng | Server khóa/mở đúng quy chế. Học viên thấy rõ việc còn thiếu và đường quay lại |
| E03 | Bắt đầu hai tab, thay thời gian máy thử, refresh, nộp sát hạn và để hết giờ | Chỉ một đề/lượt. Dùng thời gian máy chủ. Không nhận sửa sau hạn, không mất câu lưu thành công |
| E04 | Điểm lần lượt 36+43, 40+40, 36+44, 40+60 nhưng trượt tiêu chí bắt buộc | Lần lượt trượt tổng, trượt thực hành, đạt nếu đủ mọi điều kiện, trượt điều kiện bắt buộc |
| E05 | Thi lại trước/sau hạn chờ, đủ số lượt, có lỗi hạ tầng và có phúc khảo | Đúng hạn mức theo phiên bản. Không trừ lượt lỗi dịch vụ. Chưa cấp khi cần xét lại |
| E06 | Hai yêu cầu đánh giá hoàn thành đồng thời, worker tạo PDF lỗi rồi phục hồi | Một giấy hiệu lực, một lịch sử cấp hợp lệ. Tạo lại PDF giữ mã, không phát hành trùng |
| E07 | Dùng tên dài có Đ, ă, â, ư, ê, dấu kết hợp. Mở PDF, in A4, quét QR từ bản chia sẻ | Không mất dấu, tràn, cắt mã. Quét về đúng origin và thông tin đã đồng ý |
| E08 | Kiểm riêng tư mặc định, bật chia sẻ, tắt, mở lại, thử QR cũ và mới bằng trình duyệt khách | QR cũ dừng hoạt động, QR mới đúng quyền. Không thể duyệt danh sách. Không lộ email/ID nội bộ |
| E09 | Thu hồi, yêu cầu cấp lại có duyệt, thử tra cứu khi dịch vụ lỗi | Không có hai giấy cùng hiệu lực, trạng thái công khai tối thiểu. Phân biệt không xác minh được và dịch vụ tạm lỗi |
| E10 | M4 rà 27 phòng SEC2–4 và ba đồ án phòng thủ | Đủ 12 chuyên đề, 36 phòng SEC bao gồm SEC1. Tất cả dữ liệu giả, có kiểm chuyên môn và chấm báo cáo có căn cứ |
| E11 | M5 thêm khóa có học phần dùng chung và xuất ghi chú sang Studio | Tiến độ không tính trùng. Có xem trước, không rò dữ liệu thi, không ghi đè tài liệu cũ |
| E12 | Diễn tập khôi phục từ backup thử ở nơi tách biệt | Báo cáo thời gian, dữ liệu có thể mất, bài nộp/điểm/giấy và tình trạng thu hồi khớp. Không chạy lại job đã xong |

## Lệnh và bằng chứng

1. Kiểm tra `git status --short`, `git diff --stat`, `package.json` và tiến trình đang chạy. Tránh chạy hai công cụ cùng ghi `.next`. Không dừng tiến trình của người khác khi chưa phối hợp. Dùng thư mục build thử riêng nếu cần.
2. Chạy bộ có sẵn theo phạm vi và chạy đủ trước bàn giao phiên bản ứng dụng. Lưu mã thoát, lỗi đầu tiên và cách sửa. `npm.cmd run check:security` là bộ cục bộ, không xác minh được email thật.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run check:studio
npm.cmd run check:security
npm.cmd run build
```

3. Tạo thêm script khi triển khai, rồi chạy và ghi kết quả thật. Các tên dưới đây là mục tiêu, chỉ dùng khi đã thêm vào `package.json`.
   - `check:academy-content` kiểm schema, ID, slug, phụ thuộc không chu trình, điểm cộng đủ, fixture, nguồn, cổng duyệt và tình trạng truy cập.
   - `check:academy` kiểm quy tắc điểm, thời gian, trạng thái, điều kiện thi, job lặp, cấp/thu hồi và tính riêng tư.
   - `check:academy-db` chạy grant/RLS/RPC trên DB test với dữ liệu tổng hợp. Kiểm từng lệnh SELECT/INSERT/UPDATE/DELETE có cả trường hợp được phép và bị chặn.
   - `test:academy-e2e` dùng trình duyệt riêng cho khách, A, B, người chấm và quản trị. Có chế độ không dịch vụ để chạy M1 và chế độ kết nối hệ thống thử để xác minh M2–M3.
4. Kiểm nguồn và môi trường trước `check:rls`. Không dùng dữ liệu thật khi chưa được phép, không seed/reset môi trường thật, không tự deploy, gửi email/SMS ngoài phạm vi, mở dịch vụ trả tiền hoặc áp migration live. Không yêu cầu mật khẩu, OTP hay secret qua chat.
5. Sau build, chạy lại dự án để xem thử bằng `npm.cmd run dev` khi không xung đột. Trả URL thực tế đã mở được và kịch bản bấm thử. Không báo thành công chỉ vì tiến trình tồn tại.

## Mẫu cập nhật cho chủ dự án

```text
Đợt và commit được kiểm tra
Chức năng chạy được cùng URL và cách bấm
Bảng ID | Thao tác | Kỳ vọng | Thực tế | Môi trường | Trạng thái | Bằng chứng
Số phòng đã phát hành / đang duyệt / mới có kế hoạch theo từng khóa
File, migration, thay đổi quyền và hướng phục hồi
Rủi ro, phần chưa chạy, phụ thuộc tài khoản hoặc hạ tầng
Bước tiếp theo có mã nhiệm vụ cụ thể
```

Cập nhật `docs/ACADEMY_STATUS.md`, `PROJECT_STATUS.md`, README và roadmap sau khi có thay đổi thực tế. `.env.example` chỉ chứa tên biến và giá trị thay thế. Ảnh chụp, log, video phải che dữ liệu riêng. Bàn giao đủ sớm để chủ dự án xem ba phòng đầu trước khi mở rộng.
