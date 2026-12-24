# Lệnh triển khai cho Google Antigravity · saigondualuoi

**Làm trực tiếp trong `D:\DU AN MXH`. Chuyển sản phẩm thành nền tảng học CNTT thực hành tiếng Việt. Giữ đúng bốn mục chính theo thứ tự Học tập · Slide & Word · Nhạc · Game.** Mở trang là học thử được. Người đã học có thể trở lại đúng nhiệm vụ đang dở, nộp bài, xem vì sao sai, sửa lại, thi và tải chứng nhận khi đủ điều kiện.

Tài liệu này thay thế thứ tự ưu tiên trong [bàn giao cũ](HANDOFF_ANTIGRAVITY.md), `CONTRIBUTING.md` và roadmap cũ khi có xung đột về tính năng. Giữ quy tắc an toàn, kiểm thử và bảo toàn dữ liệu. Đây là **đặc tả công việc cần làm**. Các con số về khóa học là mục tiêu, chưa phải nội dung đã xuất bản. Các ngưỡng điểm, số lượng bài và giới hạn kỹ thuật là mặc định đề xuất để triển khai và có thể cấu hình theo phiên bản.

## Đọc đủ rồi bắt tay vào code

1. Đọc file này để chốt phạm vi, thiết kế trang, thứ tự và từng mốc nghiệm thu.
2. [Chương trình và cách dạy](academy/01_CHUONG_TRINH.md) quy định 12 lộ trình, 37 khóa dự kiến, chuẩn đầu ra, thi và ôn tập.
3. [Danh sách 48 phòng thực hành](academy/02_PHONG_THUC_HANH.md) ghi mã, thứ tự, dữ liệu đầu vào, việc phải làm, tiêu chí đạt và lỗi cần phát hiện. Có 36 phòng an toàn thông tin trong 12 chuyên đề.
4. [Ba phòng mẫu](academy/03_BAI_MAU.md) hướng dẫn viết học liệu, starter, chấm bài, giải thích và gợi ý.
5. [Kỹ thuật, bảo mật và chứng nhận](academy/04_HE_THONG.md) quy định quyền dữ liệu, chạy code cách ly, chấm điểm, cấp/thu hồi và vận hành.
6. [Kiểm thử và bàn giao](academy/05_NGHIEM_THU.md) là điều kiện để đánh dấu xong từng mốc.

**Đầu ra của bạn là ứng dụng chạy được kèm kiểm thử và bằng chứng.** Sau khi đọc, thực hiện M0 rồi M1 ngay. Không dừng ở báo cáo khảo sát hay giao diện mẫu. Khi cần hạ tầng chưa có, tiếp tục những phần độc lập, đánh dấu đúng phần còn chặn. Mỗi lần bàn giao phải có một đường đi hoàn chỉnh để chủ dự án tự thử.

## 1. Mốc xuất phát và phần được giữ

Khảo sát tại Git `bcba8e1` và các file trong workspace. Trước khi sửa, đọc lại `git status --short`, diff liên quan, `package.json`, `src/app`, migrations, `docs/SECURITY_SETUP.md`, `docs/AUTH_PROVIDERS_SETUP.md` và phần cập nhật mới nhất của `PROJECT_STATUS.md`. Giữ thay đổi của người khác. Không dùng file ZIP cũ làm nguồn chính.

Trong lúc lập tài liệu đã xuất hiện `supabase/migrations/20261225001000_chat_studio_admin_hardening.sql`. File ghép phần chat với revision của Studio, duyệt gói ở admin và dọn rate limit. **Không xóa cả file khi dừng chat.** Kiểm tra nhánh và lịch sử môi trường đích trước khi chọn số migration kế tiếp, rà cả quyền các RPC chat bổ sung. Chưa xác nhận migration nào đang chạy trên máy chủ thật trong lượt lập kế hoạch này.

| Khu vực | Việc phải làm | Phần phải bảo toàn |
|---|---|---|
| Học tập | Xây mới catalog, phòng học, luyện code, học an toàn thông tin, tiến độ, bài thi và chứng nhận | Next.js App Router, TypeScript, Tailwind, UI, Supabase Auth, quyền hiện có |
| Slide & Word | Giữ `/studio`. Đặt `/pricing` trong Studio và menu gói cá nhân. Sau M3 cho phép chuyển dàn ý học viên tự viết vào Studio sau bước xem trước | 100 mẫu theo cấu hình 56 Free + 44 Pro, xuất PPTX/DOCX, lưu cloud, trình chiếu, kiểm tra quyền mẫu máy chủ |
| Nhạc | Giữ `/music`. `/producer` là công cụ con cho tệp người dùng sở hữu hoặc được phép dùng. Liên kết ra nhà cung cấp chính thức | Tôn trọng tệp gốc. Không tự phát, tải nhạc bên thứ ba, tạo nhạc bằng code hay mở rộng tính năng sinh nhạc |
| Game | Giữ `/games` và `/arena` trong Game. Kiểm tra chơi, tạm dừng, làm lại, cảm ứng | Game và nhân vật riêng hiện có. Tải Three.js khi vào game. Chưa mở rộng multiplayer trong đợt học tập |
| Tài khoản | Menu ảnh đại diện gồm Hồ sơ học tập, Cài đặt, Bảo mật tài khoản, Quyền riêng tư, Gói của tôi, Hỗ trợ, Đăng xuất. Khách thấy Đăng nhập / Đăng ký | `/security`, MFA, khôi phục, chỉnh tên, support, chính sách, admin đúng quyền. Không biến thành tab chính thứ năm |
| Tạm dừng | Bảng tin, bạn bè, bài đăng, thích/bình luận, video ngắn, chat, thông báo xã hội, mục đã lưu xã hội, hồ sơ công khai kiểu mạng xã hội, Shop, ngân hàng, chứng khoán, chatbot | Không xóa dữ liệu, bucket, lịch sử, chức năng hỗ trợ hoặc bảng dùng chung. Không mở rộng tính năng đang dừng |

## 2. M0 · Dọn đúng luồng đi cũ

### NAV-01 · Điều hướng và địa chỉ

- Lập một cấu hình có kiểu dữ liệu cho 4 mục dùng ở desktop, mobile, menu, active state và demo. Định nghĩa đường mặc định `/learn` ở module dùng được cả Edge, client và server. Giữ `node:crypto` trong phần chỉ dùng máy chủ.
- `src/app/page.tsx` hiện chuyển `/feed` hoặc `/setup`. Cho `/` đi tới `/learn`. Khi thiếu Supabase vẫn đọc được học liệu công khai đã duyệt và luyện thử cục bộ. Nêu rõ việc lưu, chấm chính thức, đăng nhập và cấp chứng nhận chưa khả dụng. Không tạo phiên giả. Giữ trang cấu hình riêng cho người vận hành.
- `src/app/(app)/layout.tsx` hiện chặn toàn bộ khi thiếu cấu hình và truy vấn số tin nhắn/thông báo. Tách phần công khai khỏi phần yêu cầu tài khoản hoặc thu hẹp guard. Bỏ cả truy vấn cũ, props, đăng ký Realtime và prefetch cũ. Giữ kiểm tra quyền Studio, admin, MFA.
- `src/components/layout/app-shell.tsx`, `social-header.tsx`, `right-rail.tsx`, `experience-hub.tsx`, `src/app/social.css` cần rà đồng bộ. Logo quay về Học tập. Tìm kiếm hướng đến khóa học. Bỏ khối gợi ý kết bạn, ô đăng bài, nút video, Messenger, avatar mở hồ sơ xã hội. Tách CSS học tập để không làm hỏng Studio, Game, Nhạc.
- Đổi trang đăng nhập `src/app/(auth)/layout.tsx`, metadata `src/app/layout.tsx`, tiêu đề, màn hình tải, lỗi, `not-found.tsx`, link quay lại, mô tả chia sẻ, menu cài đặt, mục trợ giúp, liên kết admin và văn bản chính sách theo sản phẩm mới. Giữ liên hệ hỗ trợ và quyền xử lý dữ liệu cũ. Không tự viết cam kết pháp lý chưa được xác minh.
- `src/app/demo/[[...section]]/page.tsx`, `demo-workspace.tsx`, `config-notice.tsx`, `src/lib/demo-config.ts` có luồng demo riêng. Loại đường vào mạng xã hội của demo. Đừng bật demo giả danh người dùng trên production.

### NAV-02 · Đăng nhập, MFA và liên kết cũ

| Điểm vào | Đích hoặc hành vi |
|---|---|
| `/`, logo, đăng nhập không có đích, xác nhận email thông thường | `/learn` |
| `/feed`, `/videos`, `/friends`, `/messages/*`, `/messages`, `/notifications`, `/posts/*`, `/saved`, `/profile/*`, `/shop` và biến thể demo cũ | GET/HEAD chuyển tạm về `/learn`, bỏ tham số và ID cũ. Không tải trước dữ liệu cá nhân. Không redirect POST sang một trang GET |
| Đang học rồi đăng nhập | Lưu đường dẫn nội bộ hợp lệ và ID bước không nhạy cảm, qua xác minh cần thiết rồi về đúng bài. Giữ bản nháp riêng trên thiết bị sau khi người dùng đồng ý |
| `/auth/callback` khôi phục | Hoàn tất xác thực và 2FA nếu có, đến `/reset-password`. Không để fallback mới nuốt luồng quên mật khẩu |
| `/verify-2fa` | Hoàn tất thử thách rồi về đích hợp lệ. Phiên chờ không được ghi dữ liệu. Tránh vòng lặp callback, login, challenge |
| `/settings/profile`, `/privacy`, `/security`, `/admin` | Vẫn kiểm phiên và quyền. `/privacy` thay tùy chọn bài viết/tin nhắn bằng quyền dữ liệu học, chia sẻ chứng nhận, xuất dữ liệu và hỗ trợ dữ liệu cũ |
| `/studio`, `/pricing`, `/music`, `/producer`, `/games`, `/arena` | Đường cũ mở đúng công cụ và đánh dấu đúng nhóm cha |

Tìm toàn bộ `/feed`, `/demo/feed`, `next=` trong middleware, `src/app/actions/auth.ts`, `src/app/auth/callback/route.ts`, `src/lib/auth-security.ts`, `src/app/(auth)/verify-2fa/page.tsx`, `src/components/auth/*` và `scripts/check-auth-flows.cjs`. Giữ kiểm tra cùng origin, chỉ nhận đường nội bộ được hỗ trợ. Test đích bị loại, đích sai, deep link hợp lệ và recovery. Không thay chuỗi hàng loạt trong SQL lịch sử hoặc ảnh `friends.jpg` của mẫu Slide.

### NAV-03 · Ngừng hoạt động mạng xã hội an toàn

1. Lập bảng `route → page → action → RPC → bảng/bucket → đối tượng khác còn dùng`. Tách hồ sơ tài khoản, quyền Pro và admin khỏi hồ sơ xã hội. Chặn mutation cũ ở server. Bỏ link đơn thuần vẫn để lại các đường ghi dữ liệu.
2. Kiểm kê quyền trực tiếp của anon/authenticated, RPC, policy, Realtime và Storage cũ. Chuẩn bị migration có thể hoàn tác để khóa riêng các thao tác xã hội không còn dùng, kể cả đường truy cập Supabase trực tiếp. Không thu hồi quyền bảng dùng chung một cách đại trà. Kiểm lại nhánh hồ sơ, avatar, support và quyền quản trị.
3. Viết báo cáo riêng cho dữ liệu từng công khai, URL cũ còn hiệu lực, phương án lưu trữ, yêu cầu lấy lại dữ liệu. Không hứa dữ liệu cũ đã riêng tư sau khi ẩn giao diện. Không xóa dữ liệu thật hoặc chạy migration live trong nhiệm vụ soạn/triển khai cục bộ.
4. Điều kiện xong M0 là không còn trang xã hội trong hành trình khách hoặc thành viên, không gọi truy vấn xã hội khi vào 4 mục, kiểm tra URL cũ qua cả refresh lẫn điều hướng mềm và có kết quả rõ ràng về quyền dữ liệu cũ.

## 3. M1 · Thiết kế lại website

### UX-01 · Bố cục bắt buộc

**Hướng thiết kế** là môi trường học thực hành gọn, dễ đọc tiếng Việt, màu nền sáng hoặc xanh đen, nhấn xanh ngọc cho thao tác chính. Phân biệt cảnh báo, đạt và lỗi bằng chữ cùng biểu tượng. Dùng hình minh họa dạng sơ đồ, ảnh chụp sản phẩm thật được phép dùng, icon và chữ. Không tạo ảnh AI, không sao chép nhận diện, giáo trình, hình ảnh hay đề thi của TryHackMe. Tham khảo cách học theo lộ trình và chia phòng thành nhiệm vụ có phản hồi.

- Desktop 1440 px dùng thanh điều hướng ngang cao khoảng 64 px, vùng nội dung tối đa khoảng 1280 px. Trong Học tập, cột trái khoảng 232 px dành cho lộ trình và tiến độ. Trang thực hành có thể thu gọn phần này để nhường chỗ cho code. Không để hai sidebar cùng chiếm màn hình.
- Tablet dùng nút mở danh mục. Mobile 360–430 px có thanh đáy đúng 4 mục, tôn trọng vùng an toàn. Trong phòng code cho phép ẩn thanh đáy khi nhập và luôn có đường quay lại. Không để widget hỗ trợ hoặc bàn phím che nút nộp.
- Thân bài tối thiểu khoảng 16 px, giãn dòng 1,5–1,7. Code có font monospace hỗ trợ tiếng Việt. Tương phản theo WCAG 2.2 AA, focus rõ, có lối thoát khỏi trình sửa code bằng bàn phím, nhãn đọc màn hình, thông báo kết quả vừa đủ, tùy chọn giảm chuyển động. Chỉ vùng code/bảng cuộn ngang khi cần.
- Hình ảnh nhận diện cho từng nhánh bằng sơ đồ cấu trúc HTML, luồng dữ liệu hoặc biểu đồ nhiệm vụ thực. Không dùng bộ đếm người học, đánh giá, đối tác hay tỷ lệ tuyển dụng tự đặt.

### UX-02 · Màn hình và hành vi cụ thể

| Đường dẫn đề xuất | Nội dung và nút phải chạy | Khi trống hoặc có lỗi |
|---|---|---|
| `/learn` khách | Tiêu đề “Hôm nay bạn muốn xây gì?”, nút “Viết trang web đầu tiên”, “Học bảo mật từ đầu”, lọc theo mục tiêu. Có bài mẫu mở ngay | Chỉ hiện nút khi có bài thật. Nếu DB lỗi tách học liệu công khai khỏi phần cần kết nối |
| `/learn` thành viên | Một thẻ “Tiếp tục học” có tên bài, bước dở, thời gian còn lại ước tính. Tiếp theo là kế hoạch tuần, lỗi cần ôn, khóa đã ghi danh | Người mới thấy chọn mục tiêu, trình độ, 15/30/60 phút mỗi ngày. Có thể bỏ qua hoặc đổi sau |
| `/learn/catalog` | Tìm có/không dấu theo tên, kỹ năng, mã phòng. Lọc chủ đề, cấp độ, thời lượng, đã mở. Đồng bộ bộ lọc vào URL, xóa lọc, phân trang | Gợi ý từ khóa hoặc bỏ lọc. Không trả khóa nháp, đáp án hoặc dữ liệu người khác |
| `/learn/paths/[slug]` | Sơ đồ đường học nối từng khóa, nhãn Đã đạt / Đang học / Sẵn sàng / Cần học trước. Mỗi nút khóa bị chặn mở lý do và bài cần học | Có bản danh sách cùng chức năng cho di động, bàn phím và trình đọc màn hình |
| `/learn/courses/[slug]` | Mô tả sản phẩm sau khóa, yêu cầu, thời lượng, chương, bài mở thử, tiêu chí thi, loại giấy chứng nhận, ghi danh một lần | Chưa phát hành chỉ hiện mô tả nếu chủ động công bố kế hoạch. Không cho ghi danh hoặc đếm vào thống kê |
| `/learn/rooms/[slug]` | Breadcrumb, tên phòng, tiến độ từng nhiệm vụ, đề bài, tab Code/Xem trước/Kết quả hoặc dữ liệu tình huống, chạy, kiểm tra, gợi ý, làm lại, nộp và bài tiếp | Mất mạng giữ nháp với trạng thái rõ, từ chối nộp giả. Lỗi hệ thống không trừ lượt. Khôi phục nháp có xác nhận |
| `/learn/practice` | Luyện lại theo kỹ năng yếu, loại bài, thời lượng. Tách kết quả luyện khỏi kỳ thi | Nếu chưa làm bài gợi ý phòng đầu tiên |
| `/learn/me` | Khóa đang học, hoàn thành, lịch sử nộp, ngày học, ghi chú riêng, đánh dấu bài, dự án, ôn tập | Khách đăng nhập xong quay lại đúng trang. Không dùng bảng bookmarked posts |
| `/learn/exams/[id]` | Điều kiện, rubric, thử giao diện trước, bắt đầu, tự lưu đáp án, đánh dấu xem lại, nộp có xác nhận, kết quả theo kỹ năng, phúc khảo | Xử lý đồng hồ server, hết hạn, tab thứ hai, tải lại, phiên mất, chấm chậm và lỗi mạng |
| `/learn/certificates` | Danh sách cá nhân, xem điều kiện còn thiếu, xem PDF, tải xuống, cho phép chia sẻ, hủy chia sẻ | Giải thích vì sao chưa đủ. Không tạo chứng nhận demo có vẻ hợp lệ |
| `/verify/[code]` | Chỉ trường được phép công khai. Tình trạng xác minh rõ và ngày kiểm tra | Mã sai, tắt chia sẻ, thu hồi, bản thay thế, dịch vụ tạm lỗi được phân biệt phù hợp quyền |
| `/admin/academy` | Biên soạn, xem trước vai học viên, duyệt, phát hành phiên bản, chấm dự án, phúc khảo, thu hồi, nhật ký | Kiểm quyền trước khi lấy dữ liệu, không hiển thị dữ liệu riêng không cần thiết |

### UX-03 · Vòng học thực hành

1. Chọn mục tiêu “Làm web”, “Viết code”, “An toàn thông tin” hoặc “Khám phá ngành”. Gợi ý một lộ trình và một bước tiếp theo. Bài đánh giá đầu vào tự nguyện, khoảng 8–12 câu, chỉ dùng gợi ý ôn hoặc học nhanh.
2. Vào phòng. Bên trái là tình huống, kiến thức ngắn, ví dụ, mục tiêu kiểm được và checklist. Bên phải là vùng thao tác. Trên mobile có tab Đề bài / Thực hành / Kết quả, dùng chung một trạng thái.
3. Chọn “Chạy thử” cho phản hồi cục bộ nếu hỗ trợ. “Kiểm tra” hiển thị từng tiêu chí và cách sửa. “Nộp bài” gửi bản chụp bài làm có phiên bản tới hệ thống chấm. Ghi riêng nháp, lượt luyện và kết quả đã xác nhận.
4. Gợi ý mở dần theo 3 cấp. Cho làm lại không mất bài tốt nhất. Hiển thị lý do, vị trí cần xem và liên kết đúng phần lý thuyết. Không chỉ hiện “Sai”. Kết thúc có sản phẩm và một bài biến thể áp dụng sang tình huống khác.
5. Người học chọn ẩn/hiện tiến độ cá nhân trên thiết bị của mình. Điểm kinh nghiệm, chuỗi ngày học, huy hiệu chỉ phục vụ động viên. Không có bảng tin, bình luận cộng đồng, nhắn tin, mời bạn hoặc xếp hạng công khai trong đợt này.
6. Học viên muốn làm Slide từ ghi chú được chọn nội dung, xem trước và mở một bản Studio mới. Không gửi đáp án, dữ liệu thi, mã truy cập, bài nộp người khác hay ghi đè tài liệu cloud. Không bắt mua Slide Pro để học hoặc nhận chứng nhận.

## 4. Các mốc bàn giao có thể chạy độc lập

| Mốc | Phải hoàn thành | Bằng chứng chủ dự án nhận |
|---|---|---|
| M0 | Dọn luồng cũ, cơ chế giữ dữ liệu, 4 mục, callback, tài khoản, smoke test công cụ cũ | Bảng URL trước/sau, ảnh desktop/mobile, danh sách quyền còn cần xử lý live |
| M1 | Trang học và 3 phòng mẫu WEB1-01, JS1-01, SEC1-01 có tương tác, thử sai, gợi ý, sửa, kiểm tra và lưu nháp. Dùng bộ kiểm tra khai báo và chạy giới hạn theo tài liệu kỹ thuật | URL từng bài, thử đúng và sai trên máy. Chưa có hệ thống chấm đáng tin cậy thì chỉ ghi “Luyện tập”, tắt thi cấp chứng nhận |
| M2 | Học viên, quyền, CMS bản nháp/duyệt, rubric, nộp/chấm có thẩm quyền, tiến độ, bài ôn, dữ liệu kiểm thử cách ly | Hai tài khoản riêng, báo cáo chính sách, một bài chấm lại, mất kết nối rồi trở lại, một bản phát hành bị trả về |
| M3 | Xuất bản đủ WEB1, JS1, SEC1 gồm 21 phòng thật kể cả ba phòng M1. Có ba dự án, ba bài thi, kiểm duyệt học liệu, chứng nhận nội bộ, PDF, QR, trang xác minh, thu hồi | Một học viên đi hết một khóa, đối chiếu kết quả, tải PDF, kiểm tra QR từ máy khác và thử thu hồi với dữ liệu test |
| M4 | Ưu tiên sâu về bảo mật. Làm SEC2, SEC3, SEC4 gồm 27 phòng còn lại. Bổ sung các khóa tiên quyết cần thiết trước khi mở từng nhánh | Hồ sơ xử lý sự cố mô phỏng, bản đánh giá quyền, diễn tập phục hồi, hội đồng chấm và báo cáo sai lệch |
| M5 | Mở tiếp các nhánh CNTT còn lại theo điều kiện tiên quyết. Mỗi đợt xuất bản 1–2 khóa đầy đủ. Tích hợp ghi chú với Studio, tối ưu và rà vận hành | Bảng khóa đã mở/đang soạn/chưa làm, báo cáo kiểm định nội dung, hiệu năng, phục hồi và giới hạn |

M0–M1 là bản chạy đầu tiên. Không đợi đủ 37 khóa mới cho xem. Không dựng hàng loạt trang rỗng để đủ số lượng. Nếu hết phiên, ghi rõ mốc gần nhất thực sự chạy được, mã phòng đã qua kiểm tra, các file đang chỉnh và đúng bước kế tiếp vào `docs/ACADEMY_STATUS.md`. Không báo xong cho chức năng chưa có bằng chứng.

## 5. Cách tổ chức mã gợi ý

- `src/lib/navigation.ts` dùng chung cấu hình đường dẫn. `src/components/layout/*` tách thanh điều hướng sản phẩm và menu học. `src/app/(app)/learn/**` cho trải nghiệm, `src/app/verify/[code]` xem công khai tối thiểu, `src/app/(app)/admin/academy/**` quản trị.
- `src/components/academy/*` chia riêng CourseCard, PathMap, RoomPlayer, ExerciseEditor, ResultsPanel, HintPanel, ProgressSummary, ExamPlayer, CertificatePanel. Không gom thành một client component hàng nghìn dòng.
- `src/lib/academy/*` chia schema, prerequisite, scoring, public projection, repository, grading contracts, quyền truy cập. Module chứa đề ẩn, đáp án, logic cấp chứng nhận và khóa dịch vụ chỉ ở server. `src/app/actions/academy/*` xác thực, validate và gọi nghiệp vụ.
- `content/academy/` chỉ chứa học liệu công khai có quyền sử dụng. Không lưu bí mật đề thật vào Git kể cả khi dùng `server-only`. `scripts/` kiểm nội dung, migration cục bộ, học tập và chứng nhận. Tách worker chạy bài khỏi Next.js.
- Có thể chọn tên sát quy ước repo hiện hành. Nếu đổi đường dẫn, giữ một bảng ánh xạ để người kiểm thử mở được từng màn hình.
