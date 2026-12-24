# 04 · Hệ thống học tập, bảo mật và cấp chứng nhận

[Bản giao chính](../ANTIGRAVITY_ACADEMY.md) · [Quy chế đánh giá](01_CHUONG_TRINH.md) · [Nghiệm thu](05_NGHIEM_THU.md)

## A. Ranh giới thiết kế

Tách bốn loại dữ liệu. Nội dung công khai đã duyệt cho khách đọc. Tiến độ, bài nộp và ghi chú thuộc người học. Điểm, đề thi, khóa chấm, lịch sử chấm và bằng chứng cấp giấy thuộc hệ thống đánh giá. Dữ liệu xác minh công khai chỉ là một tập trường nhỏ do chủ chứng nhận cho phép. Không dùng một API lấy toàn bộ rồi lọc ở trình duyệt.

- Giao diện công khai đọc projection đã duyệt, có version. Mọi nội dung cá nhân và đáp án trả về theo người yêu cầu, không dùng cache chung. Không ghi thông tin xác thực hoặc toàn bộ bài nộp vào query string, analytics hay session replay.
- Các hành động có thẩm quyền kiểm phiên bằng phương thức server hợp lệ, subject, quyền, mức xác minh, ràng buộc tài nguyên, trạng thái bài/khóa, thời gian và hạn mức. Kiểm tra vai trò trước khi tải dữ liệu. Không tin user_id, điểm, quyền, đáp án đúng hoặc số phút do client gửi.
- Mức quyền hiện có dùng MFA tùy chọn cho tài khoản thường và yêu cầu admin + AAL2 cho quản trị. `/security` là cài đặt thật. `/learn/paths/an-toan-thong-tin` là lộ trình học. Bài mô phỏng không được gọi chức năng quản lý thiết bị hoặc tài khoản thật.
- Chọn thư viện tin cậy sẵn có cho ID ngẫu nhiên, sinh PDF/QR, phân tích nội dung, xác minh danh tính. Không tự thiết kế cơ chế mã hóa hay lưu bí mật vào client.

## B. Dữ liệu và migration

Các tên bảng dưới đây là mô hình đề xuất. Có thể gộp khi giữ đủ bất biến, chỉ mục và kiểm thử. Dùng ID ổn định, thời gian UTC, khóa ngoại, unique, check enum/range, quy tắc xóa có chủ đích, index cho khóa ngoại và truy vấn phổ biến. Viết migration nối tiếp sau bản mới nhất thực sự có trong nhánh. Không sửa migration đã áp dụng.

| Nhóm | Bảng hoặc quan hệ cần có | Điều kiện toàn vẹn |
|---|---|---|
| Danh mục | `learning_paths`, `learning_courses`, `path_courses`, `learning_skills`, `course_prerequisites` | Slug duy nhất, vị trí trong path duy nhất, không tự tham chiếu hoặc vòng lặp, chỉ công khai khóa đã mở |
| Phiên bản | `course_versions`, `course_modules`, `learning_rooms`, `room_tasks` | Một phiên bản có số cố định, mã phòng và thứ tự không trùng trong phạm vi cha. Sau publish bất biến, sửa bằng phiên bản mới |
| Học liệu | `learning_assets`, `learning_sources`, `content_reviews` | Nguồn, giấy phép, quyền truy cập, alt, checksum, tác giả, người duyệt, thời điểm, lý do trả lại, ngày rà soát |
| Tư liệu chấm | Đề riêng, lời giải, biến thể, rubric chi tiết và test ẩn trong schema riêng ngoài Data API hoặc kho chuyên biệt | Không cấp anon/authenticated đọc trực tiếp. Tách ID bản công khai khỏi khóa đáp án, không để trong Git, static JSON, source map hay RSC |
| Người học | `learner_preferences`, `enrollments`, `learning_notes`, `room_bookmarks`, `learning_drafts` | Khóa duy nhất user + phiên bản khóa hoặc user + task. Khóa theo chủ sở hữu. Nháp có revision để phát hiện xung đột |
| Bài và điểm | `submissions`, `grading_jobs`, `grade_events`, `task_progress`, `room_progress` | Bài đã nộp giữ nguyên, chấm lại thêm sự kiện có lý do. Dedupe theo người, thao tác và idempotency key. Chỉ dịch vụ tin cậy ghi điểm |
| Dự án | `course_projects`, `project_submissions`, `review_assignments`, `project_reviews`, `grade_appeals` | Giao đúng bài cho người chấm, không tự chấm, tách chấm lại, lý do từng tiêu chí, bằng chứng tối thiểu |
| Kỳ thi | `exam_versions`, `exam_attempts`, `attempt_items`, `attempt_answers` | Một lượt mở hợp lệ mỗi người mỗi kỳ thi. Tập câu cố định lúc bắt đầu, deadline server, revision từng câu, chỉ trạng thái mở nhận nháp |
| Chứng nhận | `course_completions`, `learning_certificates`, `certificate_share_links`, `certificate_events` | Mỗi hoàn thành gắn một bản hiệu lực, mã không tuần tự, liên kết có thể tắt, truy ngược bản thay thế, không ghi đè lịch sử |
| Điều hành | `academy_assignments`, `academy_audit_events`, `job_outbox` hoặc dùng hạ tầng sẵn có phù hợp | Giới hạn theo khóa và thời hạn, audit không cho học viên ghi, event phát lại không tạo hiệu ứng trùng |

**Đặc biệt với migration 009** — script áp chính sách kiểm MFA theo danh sách bảng cụ thể. Bảng học mới cần chính sách riêng. Kiểm tra hàm `account_mfa_ready()`, thứ tự rollout trang challenge và trạng thái DB thực tế. Tương tự, xem các thay đổi Studio/admin/chat của 010 nếu có. Không chọn số migration bằng cách đoán.

| Tác nhân | Quyền mặc định | Điều bị cấm |
|---|---|---|
| Khách | Đọc catalog, học liệu mẫu đã xuất bản, tra cứu mã được chia sẻ | Ghi danh chính thức, ghi điểm, xem khóa nháp, liệt kê chứng nhận |
| Học viên | Sửa tùy chọn, nháp, ghi chú của mình. Ghi danh, nộp, xem kết quả đã trả và quản lý chia sẻ qua action | Đọc bài người khác, tác động điểm/đề, tự gán vai trò hoặc tự cấp giấy |
| Tài khoản đã bật TOTP, đang ở AAL1 | Hoàn tất challenge qua luồng hiện có | Đọc hoặc ghi dữ liệu yêu cầu xác minh bổ sung kể cả RPC và Storage |
| Tác giả được giao | Biên tập bản nháp đúng khóa, tạo bản xem trước | Tự phê duyệt bản của mình, xem mọi bài cá nhân hoặc đề ngoài phạm vi |
| Người chấm được giao | Đọc bản nộp được giao, ghi rubric qua action có audit | Chấm bài mình, sửa câu trả lời, đọc ghi chú riêng, đổi điểm ngoài quy trình |
| Quản trị | Admin đã xác minh AAL2, quyền chi tiết phù hợp mới được duyệt bản phát hành, phân công, xử lý phúc khảo và thu hồi | Không tự động được đọc hết nội dung tài khoản hay tệp riêng. Mọi đổi quyền có lý do và audit |
| Worker chuyên biệt | Nhận job tối thiểu qua kênh xác thực riêng, trả sự kiện theo hợp đồng | Truy vấn toàn bộ DB, giữ token người học, tự cấp chứng nhận hoặc dùng secret quản trị trong sandbox |

M2 có thể bắt đầu với nhân sự quản trị đủ AAL2 được phân công riêng. Nếu mở cổng giảng viên, dùng vai trò theo khóa, yêu cầu xác minh bổ sung cho nghiệp vụ nhạy cảm và kiểm tra ở DB. Không trao quyền admin toàn hệ thống cho giảng viên.

Khi tạo bảng, khai báo grant tối thiểu, bật RLS, kiểm `USING` và `WITH CHECK` theo thao tác. Tách hàm đọc công khai khỏi hàm nghiệp vụ. Ưu tiên invoker. Với hàm cần nâng quyền, cố định search path, ghi đầy đủ schema, thu hồi quyền mặc định, cấp EXECUTE có chọn lọc và kiểm chủ thể/quyền bên trong hàm. Kiểm cả đường truy cập trực tiếp. Đối chiếu [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [MFA](https://supabase.com/docs/guides/auth/auth-mfa) và [Database Functions](https://supabase.com/docs/guides/database/functions).

## C. Hợp đồng nghiệp vụ

Kết quả thống nhất gồm `ok`, mã trạng thái nghiệp vụ, thông điệp tiếng Việt, `requestId`, dữ liệu tối thiểu và `retryAfter` khi phù hợp. Lỗi nội bộ không hiện stack trace. Dùng Zod hoặc công cụ tương đương giới hạn trường, kiểu, độ dài, danh sách ID được phép và trạng thái.

| Nghiệp vụ | Đầu vào được phép | Kết quả và điều kiện |
|---|---|---|
| `enrollCourse` | ID khóa, khóa chống gửi lặp | Chọn phiên bản hiện hành phía server. Trả ghi danh hiện có khi nhấn hai lần, không nhân đôi |
| `saveDraft` | Task, nội dung giới hạn, revision kỳ vọng | So sánh phiên bản. Khi conflict giữ hai bản để người học quyết định. Không ghi đè âm thầm |
| `submitTask` | Task, phiên bản, bài làm, khóa chống gửi lặp | Chụp bài làm, xác minh quyền, lưu cùng job trong một giao dịch. Trả ID và trạng thái. Cùng khóa mà nội dung khác báo conflict |
| `getSubmissionResult` | ID lượt nộp | Trả trạng thái, phản hồi theo tiêu chí được công bố. Không trả test ẩn hoặc đáp án thô |
| `reviewProject` | ID phân công, rubric, lý do và phiên bản đang chấm | Xác minh người chấm, khóa giao việc theo trạng thái, ghi kết quả và audit nguyên tử. Chấm lại không sửa bản gốc |
| `startExam` | Kỳ thi, xác nhận quy chế | Kiểm điều kiện, giới hạn lượt. Ghi server start/deadline, câu hỏi và phiên bản. Refresh trở lại lượt đã có |
| `saveExamAnswer` | Lượt thi, item, đáp án, revision | Chỉ nhận đúng item trong lượt đang mở, thời gian DB hợp lệ, trả thời điểm đã lưu, báo xung đột tab |
| `finalizeExam` | Lượt thi, lý do nộp và khóa chống gửi lặp | Chỉ một chuyển tiếp sang đã nộp. Hết giờ đóng với bản lưu hợp lệ cuối, có xử lý chạy bù khi scheduler chậm |
| `openAppeal` | Mục bị khiếu nại, lý do, tham chiếu | Chỉ chủ kết quả, có trạng thái, hạn xử lý và người chấm lại độc lập. Không gửi email thật trong test |
| `evaluateCompletion` | ID ghi danh từ sự kiện server | Đọc lại bằng chứng trong giao dịch, tính đủ điều kiện theo version, ghi completion và yêu cầu cấp. Không có nút client đặt passed |
| `setCertificateSharing` | ID chứng nhận của mình và trạng thái | Xác thực phiên, xoay mã khi mở lại, liên kết cũ hết hiệu lực, chỉ cấp dữ liệu tối thiểu |
| `revokeCertificate` | ID, phiên bản, mã lý do, ghi chú nội bộ | Admin đủ quyền + AAL2, chuyển trạng thái và ghi audit trong cùng giao dịch. Không cho chủ tự khôi phục |

**Trạng thái.** Bài làm đi `draft → submitted → grading → passed / needs_revision / pending_review`. Lỗi dịch vụ là `system_error` có retry, không phải điểm 0. Kỳ thi đi `in_progress → submitted / timed_out → grading → reviewed` hoặc `void` có lý do. Khi có phúc khảo, đóng băng cấp mới đến khi có quyết định. Khóa chấm cũ không được ghi đè kết quả thay thế. Chỉ lưu điểm tốt nhất từ các kết quả còn hiệu lực. Hủy kết quả đã dùng cấp giấy phải mở luồng xem xét chứng nhận liên quan.

## D. Phòng code và bài thực hành an toàn

1. M1 ưu tiên chấm cấu trúc HTML, biểu thức giới hạn, câu hỏi có cấu trúc và mô hình trạng thái từ dữ liệu giả. Mọi loại bài có `exerciseKind`, hợp đồng input/output, phiên bản bộ kiểm, giới hạn và fixture kiểm thử. Giao diện không tự nạp script do tác giả khóa cung cấp.
2. HTML/CSS dùng parser có giới hạn, chỉ hỗ trợ tập phần tử/thuộc tính/kiểu cần cho bài. Xem trước trên vùng cách ly, cấm script, gửi form, mạng ngoài, điều hướng trên cùng, điều hướng riêng ra ngoài, tài nguyên ngoài, popup và download. Liên kết nội bộ chỉ đi tới ID trong mẫu. Không đưa HTML học viên vào DOM ứng dụng. Nếu chưa bảo đảm cách ly, dựng bản xem trước từ cây phần tử an toàn do ứng dụng tạo.
3. JS luyện tập dùng bộ con được định nghĩa và bộ diễn giải giới hạn bước, không dùng eval, Function, shell hoặc Node VM làm ranh giới cách ly. Nếu không hỗ trợ một cú pháp, nêu cú pháp hợp lệ và cho sửa. Không ghi “chạy mọi JavaScript”. Bài SQL dùng dữ liệu tạm riêng, không gửi câu lệnh của học viên đến Supabase của ứng dụng.
4. Với chương trình tùy ý, tách dịch vụ chấm khỏi Next.js. Hàng đợi giao mỗi job cho môi trường cô lập dùng một lần đã được đánh giá, không đặc quyền, không egress, không mạng nội bộ/metadata, không gắn volume chủ, socket quản trị, khóa hoặc cookie. Dùng filesystem nền chỉ đọc, vùng tạm có quota, hủy sau từng job. Không cho cài package tùy ý. Chưa có hạ tầng này thì khóa chế độ chạy tùy ý, vẫn làm các bài an toàn khác.
5. Khởi điểm thử tải cho bài JS nhỏ gồm 32 KiB mã, 2 giây CPU, 5 giây thời gian thực, 128 MiB RAM, 16 KiB đầu ra, 1 lượt đang chạy mỗi học viên. Hiệu chỉnh theo runtime và công bố giới hạn. Có hạn mức hàng đợi, giới hạn tiến trình, ngắt tác vụ treo, retry hữu hạn, nút hủy và thông báo khi quá tải.
6. Test ẩn và quyết định đạt nằm ngoài nơi thực thi mã học viên. Bộ điều phối tách tập test, nhận kết quả giới hạn và đối chiếu. Không tin nội dung stdout tự xưng “passed”. Kiểm quan hệ job, lượt nộp, version và hạn xử lý trước khi nhận kết quả. Phát lại callback, job cũ hoặc job đã hủy không ghi điểm lần hai.
7. Không dùng iframe cùng origin vừa cho script vừa cho same-origin để chạy mã lạ. Nếu dùng postMessage thì giới hạn nguồn gửi, cửa sổ, lược đồ dữ liệu, kích thước và ID job. Không gửi bí mật vào frame. Không nới CSP toàn site vì một trang preview. Đối chiếu [MDN iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) và [giới hạn tài nguyên theo OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html).
8. Lab SEC dùng mô hình đóng nhận thao tác theo danh sách cho phép và phát lại sự kiện trên bản sao riêng. Báo cáo tự luận do người có chuyên môn chấm. Không biến trình luyện thành terminal có quyền mạng, không nhận URL hoặc bí mật thật để “kiểm tra bảo mật”.

## E. Cấp giấy, PDF và xác minh

1. **Tên dùng trên sản phẩm** là “Chứng nhận hoàn thành khóa học” hoặc “Chứng nhận hoàn thành lộ trình”, do saigondualuoi cấp. Trang thông tin và PDF ghi rõ đây là xác nhận nội bộ dựa trên kết quả được mô tả. Không quảng bá là bằng cấp nhà nước, chứng chỉ của hãng hoặc tương đương chứng chỉ nghề độc lập. Nhánh liên kết bên ngoài chỉ mở khi có đối tác, quy trình, quyền dùng tên/logo và phạm vi xác minh được xác nhận.
2. **Điều kiện** theo [chương trình](01_CHUONG_TRINH.md). Học viên thấy chính xác còn thiếu phòng nào, dự án, điểm hay phúc khảo. Khi đạt, cho xác nhận tên hiển thị trên giấy, kiểm tra độ dài và dấu tiếng Việt. Không tự động công khai tên. Không đòi số giấy tờ cá nhân.
3. **Cấp một lần.** Khóa bản ghi hoàn thành, kiểm chứng lại kết quả hợp lệ, lưu snapshot tên khóa, phiên bản, kỹ năng, ngày, quy tắc và tên người nhận trong vùng riêng. Tạo ID ngẫu nhiên không tuần tự, unique, audit và outbox cùng giao dịch. Worker sinh PDF dùng snapshot, thất bại thì thử lại cùng ID. Trạng thái tạo tệp riêng với hiệu lực giấy.
4. **Bản riêng tư.** PDF A4 ngang, nhúng font có quyền dùng và đủ dấu tiếng Việt, căn được tên dài, tên khóa, đơn vị cấp, mã giấy, ngày, kỹ năng, tiêu chí đạt và cách kiểm tra hiện trạng. Không có email, số điện thoại, UUID tài khoản, chữ ký người thật giả lập hoặc điểm chi tiết mặc định. Có trang HTML tương đương truy cập được.
5. **Chia sẻ theo lựa chọn.** Mặc định chỉ chủ sở hữu tải PDF riêng. Nút “Bật xác minh công khai” giải thích chính xác các trường sẽ hiện và cho xem trước. Sau đồng ý, tạo mã chia sẻ ngẫu nhiên riêng với ID giấy. Bản chia sẻ có QR dẫn tới `https://<origin-đã-cấu-hình>/verify/<mã-chia-sẻ>`. Dùng QR tự dựng tại hệ thống, không gửi URL cá nhân qua dịch vụ tạo QR bên ngoài. Bản riêng khi chia sẻ tắt phải ghi rõ chưa bật xác minh công khai.
6. **Xác minh tối thiểu.** Không cần tài khoản ở trang tra cứu. Chỉ với mã và quyền còn hiệu lực mới hiện trạng thái, tên khóa, ngày cấp, đơn vị, mã hiển thị và tên theo mức chủ giấy đồng ý. Mã sai hoặc tắt chia sẻ trả thông báo chung “Không xác minh được liên kết này”. Giấy thu hồi còn bật chia sẻ chỉ báo “Đã thu hồi”, ẩn thông tin cá nhân và lý do nội bộ. Sự cố mạng báo “Tạm thời chưa thể kiểm tra”, không đổi thành “Giấy không hợp lệ”. Không endpoint liệt kê. Noindex, no-store, no-referrer, hạn mức, không tài nguyên theo dõi hay log URL đầy đủ.
7. **Tắt, sửa hoặc thu hồi.** Tắt chia sẻ vô hiệu QR cũ, mở lại tạo mã mới và bản chia sẻ mới. Giải thích file đã tải vẫn có thể tồn tại ngoài hệ thống. Sửa tên cần xác nhận và lưu lịch sử. Cấp lại có liên kết thay thế nội bộ, bản cũ không đồng thời hợp lệ. Chỉ admin được phân công + AAL2 mới thu hồi, có lý do, biên bản, cơ chế khiếu nại. Tải file cũ không chứng minh giấy vẫn còn hiệu lực.
8. **Thử thật trên môi trường thử.** Dùng tên tiếng Việt dài, font, mã dài, 2 thiết bị, in A4 và quét QR bản tải xuống từ máy khác. Nếu chỉ có localhost, dùng origin thử đã được phép và truy cập được hoặc báo chưa kiểm xong QR ngoài máy. Không tự mở tunnel công khai. Giấy thử mang watermark “Mẫu kiểm thử”, không cấp giấy cho người thật trong thử nghiệm.

## F. Trung tâm bảo mật thật của saigondualuoi

| ID | Việc phải làm | Bằng chứng cần có |
|---|---|---|
| SAFE-01 | Rà `src/lib/auth-security.ts`, `session-security.ts`, `src/middleware.ts`, `src/app/actions/auth.ts`, callback, `verify-2fa`. Giữ xác minh server và cửa sổ recovery hiện có. Phân biệt phiên thường, xác minh OTP và mục đích recovery | Test đăng ký → xác nhận → đăng nhập → đăng xuất → quên mật khẩu → đổi → kiểm mật khẩu cũ/mới. Test mã hết hạn/dùng lại, sai origin, refresh không kéo dài cửa sổ, recovery khi có TOTP |
| SAFE-02 | Kiểm cấu hình gửi mail và giới hạn Supabase, Turnstile ở Auth và support, hostname và secret đúng môi trường. Giữ thông báo chung khi chưa đăng nhập. Kiểm cách lấy IP qua proxy tin cậy. Map cục bộ hiện có cần thêm hạn mức dùng chung cho nhiều instance | Test lỗi tải CAPTCHA, thiếu token, gửi lại, quá hạn mức và mở lại sau cooldown. Xác nhận nhận thư ở hộp thử được phép. Không lộ OTP, token hoặc secret |
| SAFE-03 | Nâng `src/components/account-security.tsx` bằng trạng thái email/số đã che, phương thức liên kết, TOTP, cảnh báo thiếu xác minh, giải thích đăng xuất phiên và quy trình mất thiết bị. Chỉ hiển thị danh sách thiết bị cụ thể nếu có nguồn đáng tin | Hai phiên trình duyệt kiểm đăng xuất phiên khác và tất cả. Ghi rõ giới hạn thời hạn token. Support không tự bỏ MFA theo tên hoặc địa chỉ email |
| SAFE-04 | Kiểm quyền học tập và dữ liệu cũ ở route, action, SQL, RPC, Storage, cache, preview file, worker. Tách admin, giảng viên, người chấm và chủ bài. Kiểm AAL2 ngoài kiểm vai trò | Bảng cho phép/từ chối khách, A, B, người chấm đúng/sai phân công, admin AAL1/AAL2. Có ca hợp lệ cạnh mỗi ca bị từ chối |
| SAFE-05 | Tệp bài nộp trong bucket riêng. Ưu tiên văn bản cấu trúc ở M1–M2. Khi mở tệp, kiểm chủ sở hữu, định dạng thực, kích cỡ, quota, cách ly trước duyệt, không thực thi macro, tên object ngẫu nhiên, URL tạm ngắn hạn. Dọn file mồ côi có dry-run | Tệp sai định dạng và vượt ngưỡng bị từ chối. Không đọc chéo. URL hết hạn xử lý được. Đối chiếu [Supabase Storage](https://supabase.com/docs/guides/storage/security/access-control) và [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) |
| SAFE-06 | Rà `next.config.ts` hiện đặt bodySizeLimit 60mb dùng chung. Định hạn mức nhỏ theo nghiệp vụ học, kiểm ảnh hưởng Studio trước khi đổi cấu hình chung. Rà CSP cho preview, PDF, nhà cung cấp nhạc, game và worker. Tách bí mật server khỏi biến public | Bảng dung lượng theo request, kiểm 4 mục và các tích hợp sau thay đổi. Log lỗi không lộ mã nguồn bài, thông tin liên hệ hoặc liên kết xác thực |
| SAFE-07 | Quyền riêng tư học viên gồm xuất tiến độ, ghi chú, bài làm của chính mình, tùy chọn lưu nháp, tắt chia sẻ giấy, xóa dữ liệu theo quy trình đã duyệt và xem thời hạn lưu từng loại. Không trộn dữ liệu A và B khi dùng chung thiết bị | Kiểm dữ liệu xuất không kèm đề ẩn hoặc bài người khác. Có phương án ẩn danh và xử lý quan hệ giấy, phúc khảo, dữ liệu cũ khi đóng tài khoản |
| SAFE-08 | Theo dõi lỗi chấm, hàng đợi lâu, xung đột điểm, cấp trùng, hoạt động admin, job quá quota. Ghi ID tương quan, loại lỗi, mốc giờ và chủ thể tối thiểu theo [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Tách audit khỏi log kỹ thuật | Cảnh báo thử tới nơi thử được phép. Diễn tập khôi phục DB và tệp trong môi trường riêng, kiểm đồng bộ điểm, giấy thu hồi, trạng thái job, quyền truy cập sau phục hồi |

## G. Biên soạn, duyệt và xuất bản

- Chọn lộ trình → tạo bản nháp khóa → nhập mục tiêu và kỹ năng → thêm chương, phòng, task → chọn loại bài → gắn dữ liệu, tiêu chí, gợi ý và nguồn → chạy thử như khách/học viên → gửi kiểm duyệt. Có nút lưu nháp, sao chép sang phiên bản mới và hiển thị khác biệt.
- Trạng thái `draft → in_review → approved → published → archived`. Người duyệt trả về nháp kèm lý do theo trường. Chỉnh sau duyệt phải duyệt lại. Kiểm điều kiện ngay trên máy chủ trước publish. Không dùng nội dung do tác giả soạn như mã MDX/JavaScript thực thi tự do.
- Chặn phát hành khi thiếu học liệu, nguồn, quyền sử dụng, đầu vào, tiêu chí, ví dụ đúng/sai, mục tiêu, kiểm tra kỹ thuật hoặc người duyệt. Đề và test ẩn có luồng nhập riêng. Preview không gửi dữ liệu bí mật tới client. Có lịch sử phiên bản, lý do sửa và tác giả chịu trách nhiệm.
- Người đang học giữ phiên bản đã ghi danh. Bản ngừng có lộ trình chuyển tiếp, thông báo và ánh xạ tín chỉ đã được duyệt. Nội dung có rủi ro được tạm khóa ngay, giữ bằng chứng tiến độ và cơ chế hỗ trợ. Không tự đánh trượt học viên vì đổi bài.
