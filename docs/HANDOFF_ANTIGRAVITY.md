# Bàn giao cho Google Antigravity — saigondualuoi

> **Đã thay đổi định hướng. Đọc [bản giao việc Học tập](ANTIGRAVITY_ACADEMY.md) trước.**
> Bản bên dưới chỉ lưu hiện trạng lịch sử và các kiểm tra còn hữu ích. Dừng các nhiệm vụ phát triển
> mạng xã hội, video ngắn, chat, Shop, thanh toán, ngân hàng và chứng khoán. Bỏ thứ tự triển khai cũ
> ở mục 10. Điều hướng mới gồm Học tập, Slide & Word, Nhạc và Game. Bảo toàn dữ liệu cũ.

Workspace: `D:\DU AN MXH`. Đây là yêu cầu tiếp nối mã nguồn hiện có, không dựng lại ứng dụng.
Tài liệu được lập từ việc kiểm tra source và chạy hai bộ kiểm tra cục bộ ở lượt bàn giao này.
Không có thao tác triển khai cloud, gửi email/SMS hoặc chạy giao dịch tiền thật trong lượt này.

## 1. Đọc hiện trạng trước khi sửa

Đọc `CONTRIBUTING.md`, `package.json`, phần cập nhật mới nhất trong `PROJECT_STATUS.md`,
`docs/SECURITY_SETUP.md`, `docs/AUTH_PROVIDERS_SETUP.md` và `docs/PROJECT_ROADMAP_AND_QA.md`.
Đối chiếu lại với source: các tài liệu đang chứa cả checkpoint cũ lẫn mô tả mới, có chỗ mâu thuẫn.
Ví dụ: thông tin “chưa có Supabase”, “chưa có cloud Studio”, “64 mẫu”, “chưa có admin” không còn
phản ánh đầy đủ mã nguồn hiện tại. Không xóa lịch sử, nhưng cần thêm bảng trạng thái hiện hành rõ ràng.

Đã có trong source, cần giữ và hoàn thiện:

- Next.js 15 App Router, React/TypeScript, Supabase; thương hiệu saigondualuoi.
- Feed, hồ sơ, bạn bè, chặn, chat, video dọc, thông báo, khu cài đặt và quyền riêng tư.
- Auth email, gửi lại xác nhận, recovery email/SMS, OAuth allowlist, callback SSR.
- TOTP cho tài khoản, trang `/verify-2fa`, kiểm tra claims và thu hồi phiên.
- Migration 001–009 trong `supabase/migrations`; 009 bổ sung chốt MFA ở database/RPC/Storage.
- Upload trực tiếp Supabase Storage, nén ảnh và loại metadata trên trình duyệt.
- Studio tạo từ chủ đề + nội dung, 100 mẫu: 56 Free/44 Pro theo kiểm tra hiện hành;
  xuất PPTX/DOCX, lưu cloud, version cục bộ, gallery và hiệu ứng trình chiếu.
- Trang giá, yêu cầu nâng gói thủ công, quyền mẫu Pro phía server.
- Admin xử lý trạng thái báo cáo, quản lý gói/quyền, audit log; hỗ trợ qua support ticket.
- Shop hiện vẫn là sản phẩm/giá minh họa và giỏ localStorage.
- Game đơn giản và MOBA Three.js thử nghiệm; chưa là game online hoàn chỉnh.
- Music có liên kết/nhúng nhà cung cấp; Producer có xử lý file do người dùng cung cấp.

Bằng chứng vừa chạy trên workspace:

- `npm.cmd run check:studio`: PASS, 100 designs/44 Pro, 505 trang PowerPoint trong bộ mẫu.
- `npm.cmd run check:security`: PASS, 35 kiểm tra Auth/CAPTCHA offline;
  migration 001–009 và kiểm tra chính sách MFA chạy trên PostgreSQL PGlite mô phỏng.
- Những kết quả này không chứng minh email/SMS/OAuth thật hay Supabase production hoạt động.
- Chưa chạy lại typecheck/lint/build hoặc thử nghiệm trình duyệt trong lượt lập tài liệu này.

## 2. Ưu tiên P0 — Làm đăng ký và quên mật khẩu hoạt động thật

### AUTH-01: Xác minh đúng Supabase và trạng thái migration

File: `src/lib/env.ts`, `src/lib/supabase/*`, `supabase/migrations/*`, `src/middleware.ts`.

1. Đọc `.env.local` tại máy nhưng không in giá trị secret hoặc đưa vào báo cáo.
   Kiểm tra URL/key, project mục tiêu và origin local/production đang dùng.
2. Xem migration history, schema, policies và functions trên dự án được kết nối.
   Source có 009 không đồng nghĩa 009 đã được áp dụng live.
3. Tài liệu cũ báo 001–008 đã live; phần cập nhật MFA ghi 009 còn cần triển khai riêng.
   Phải xác minh thực tế trước khi đánh dấu hoàn tất, không chạy lại bootstrap 001–003.
4. Triển khai web có trang challenge trước khi áp dụng 009, theo hướng dẫn bảo mật hiện hành.
   Kiểm tra người có/không có TOTP và tài khoản admin, tránh khóa nhầm người dùng.
5. Không seed hoặc reset database đang có dữ liệu thật. Không xóa user, bucket hoặc policy
   ngoài migration đã review. Sao lưu và ghi rõ phương án phục hồi trước thay đổi live.

Nghiệm thu: schema/migrations được ghi nhận có bằng chứng; tài khoản thường không tự nâng quyền;
user bật TOTP nhưng phiên AAL1 không đọc/ghi dữ liệu bảo vệ qua App, RPC hay Storage.

### AUTH-02: Hoàn tất SMTP gửi email

File: `src/app/actions/auth.ts`, `src/app/auth/callback/route.ts`, `src/components/auth/*`.

1. Kiểm tra Supabase Emails/SMTP hiện tại, quyền gửi tới email test và hạn mức thực tế.
2. Nếu dùng SMTP riêng, để chủ dự án nhập credential tại dashboard; không yêu cầu gửi
   mật khẩu Gmail/App Password/API secret/OTP vào chat hoặc commit vào repo.
3. Cấu hình sender hợp lệ, SMTP host/port/TLS, domain xác minh nếu dịch vụ yêu cầu.
   Tắt tracking viết lại link xác thực nếu nhà cung cấp hỗ trợ tùy chọn đó.
4. Cấu hình Site URL và redirect allowlist riêng cho local và website thật. Không trộn
   `localhost` với `127.0.0.1` giữa luồng cookie/PKCE; không ghi đè origin production bằng local.
5. Kiểm tra signup confirmation, resend confirmation và recovery template tương thích callback.
   Email recovery có thể dùng link hoặc mã do Supabase phát; không tự tạo OTP trong client.
6. Chạy thật: đăng ký → nhận thư → xác nhận → đăng nhập → đăng xuất → quên mật khẩu →
   nhận thư → đổi mật khẩu → mật khẩu cũ sai, mật khẩu mới đúng. Kiểm cả Spam và Auth logs.
7. Kiểm tra token sai/hết hạn/dùng lại, resend, mất mạng, email không tồn tại và rate limit;
   thông báo không tiết lộ danh sách tài khoản.
8. Chủ dự án tự nhập mật khẩu và mã khôi phục khi cần; không ghi lại chúng trong artifact.

Nghiệm thu: có bằng chứng email nhận thực tế và kết quả các bước; không chỉ toast “đã gửi”.
Nếu chỉ dùng dịch vụ mail mặc định giới hạn người nhận, phải ghi rõ giới hạn đó.

### AUTH-03: Turnstile và hạn mức production

1. Cấu hình hostname local/live, site key công khai, secret tương ứng trong Supabase.
2. Support ticket có xác minh Turnstile ở server riêng: kiểm tra server secret đúng môi trường.
   Không nhầm secret này với public site key hoặc chỉ cấu hình ở frontend.
3. Production phải bật bảo vệ ở Supabase và app; không chữa lỗi bằng tắt CAPTCHA công khai.
4. Kiểm tra token thiếu/sai/hết hạn/dùng lại, lỗi tải script và các endpoint gửi mã/support.
5. Map rate limit trong `auth-security.ts` chỉ là lớp per-process. Bổ sung shared limiter
   hoặc cơ chế hosting tương đương và cấu hình hạn mức tại Supabase; không coi cooldown UI là bảo vệ.

Nghiệm thu: request trực tiếp tới server và Supabase không vượt được cơ chế xác minh đã bật;
người dùng bình thường vẫn đăng ký/khôi phục được trên hostname thật.

### AUTH-04: TOTP, phiên và các nhà cung cấp

1. Đã có TOTP: hoàn thiện kiểm thử live enroll/verify/challenge/cancel/remove, không viết lại.
2. Test mật khẩu/recovery/SMS không bỏ qua TOTP; recovery quá hạn không đổi mật khẩu được.
3. Test đăng xuất phiên hiện tại, phiên khác, tất cả trên hai trình duyệt. Không tuyên bố
   mọi access token bị thu hồi tức thời nếu thực tế còn hiệu lực tới expiry.
4. Xác minh GitHub đã bật thật theo tài liệu mới; Google/SMS/WeChat theo config thực tế,
   không khẳng định tất cả đều chưa có hoặc đã kết nối.
5. SMS còn phụ thuộc dịch vụ gửi mã. Cần luồng gắn/đổi số đã xác minh cho tài khoản email;
   một số mới nhập không được khôi phục tài khoản email bất kỳ.
6. WeChat hiện là điểm nối custom OAuth/OIDC qua broker, chưa là tích hợp trực tiếp.
   Cần broker/AppID/domain được duyệt và kiểm thử trước khi mở nút.
7. Mất thiết bị TOTP: thiết kế quy trình phục hồi riêng, không cho support tự bỏ MFA
   chỉ dựa vào tên/email. Xác định rõ có/không có mã dự phòng dùng một lần.

## 3. Ưu tiên P0 — Kiểm thử hai tài khoản và quyền riêng tư thật

File: `scripts/check-rls.mjs`, `src/lib/session-security.ts`, migrations, actions và UI liên quan.

1. Dùng hai tài khoản test thuộc môi trường phù hợp; giữ dữ liệu thật an toàn.
2. Lập ma trận guest/A/B/admin AAL1/admin AAL2 cho profile, post, private media, chat,
   block list, support ticket, subscription và studio_documents.
3. Kiểm ba mức bài viết bằng truy cập trực tiếp ID/URL, tìm kiếm, video feed và signed URL;
   kiểm tra chuyển quyền một bài đã có media và thời hạn URL cũ.
4. Kiểm người không phải thành viên không đọc/ghi chat hoặc upload vào folder hội thoại;
   user không đọc/sửa/xóa Studio và ticket của người khác.
5. Đối chiếu giá trị quyền mặc định từ privacy_settings tới composer thật; kiểm các lựa chọn
   everyone/friends/none của inbox trên cả cuộc trò chuyện cũ và mới.
6. Các mục riêng tư chưa có backend phải ghi đúng trạng thái; không dùng switch localStorage
   rồi tuyên bố dữ liệu toàn hệ thống đã được bảo vệ.
7. Bổ sung kiểm soát hiển thị thông tin cá nhân, tìm qua email/SĐT, gắn thẻ và nội dung công khai
   nếu đưa chúng vào UI; mỗi mục phải có chính sách server/DB và test tương ứng.
8. Bổ sung yêu cầu tải dữ liệu/xóa tài khoản, phiên chờ, retention và xử lý media liên quan;
   không thực hiện xóa tài khoản thật trong quá trình kiểm thử nếu chưa được chỉ định.

Nghiệm thu: lưu bảng test với dữ liệu đã che; phân biệt test PGlite/mock, Supabase live và browser E2E.
RLS test cũ PASS không thay cho kiểm tra đầy đủ đường đi browser/realtime/private Storage.

## 4. Ưu tiên P1 — Upload, video dọc và vận hành dữ liệu

### MEDIA-01: Hoàn thiện direct upload đã có

File: `src/lib/storage-upload.ts`, `src/lib/media.ts`, actions posts/messages/profile.

- Không xây lại đường direct upload. Kiểm tra upload lớn trên hosting thật, mất mạng,
  retry/cancel, cập nhật tiến độ và trường hợp upload xong nhưng lưu DB thất bại.
- Kiểm tra server/Storage không chỉ tin MIME, phần mở rộng hay validation của trình duyệt.
  Xác minh quyền sở hữu object trước khi gắn vào post/chat/profile.
- Re-encode ảnh client loại metadata không ngăn được request upload trực tiếp ngoài UI;
  nếu cần cam kết loại metadata cho mọi file, bổ sung xử lý phía server/worker.
- Hạn mức dung lượng theo user, file mồ côi, cleanup có dry-run và retention; không xóa
  object đang được tham chiếu. Dọn rate_limits định kỳ và theo dõi chi phí/bộ nhớ.

### VIDEO-01: Phần còn thiếu so với trải nghiệm video ngắn hoàn chỉnh

- Hiện có feed dọc và upload; direct upload đã có trong source. Chưa được coi là đủ
  transcode, thumbnail và pipeline kiểm tra thời lượng phía server chỉ vì tải lên thành công.
- Xây trạng thái processing/ready/failed, worker kiểm container/codec/thời lượng/metadata,
  thumbnail và nhiều chất lượng/HLS khi phù hợp hạ tầng. Có retry idempotent, giới hạn tài nguyên.
- Duy trì visibility/RLS giữa file gốc và file dẫn xuất; không công khai private video.
- Lazy load/preload hợp lý, dừng video ngoài viewport, chỉ một video phát, signed URL refresh,
  caption, reduced motion và chế độ tiết kiệm dữ liệu. Kiểm thiết bị yếu và mạng chậm.

Nghiệm thu: file hợp lệ lớn tải được, file lỗi bị từ chối/không được phát công khai,
feed không tải toàn bộ video gốc cùng lúc, thumbnail/transcode không làm lộ private media.

## 5. Ưu tiên P1 — Tin nhắn, mạng xã hội và thông báo

File: `src/app/actions/messages.ts`, `src/components/messages/*`, actions friends/posts/notifications,
RPC/RLS tương ứng trong migrations.

- Chat còn thiếu API/UI quản trị nhóm: đổi tên, thêm/xóa thành viên, rời nhóm, chuyển quyền
  owner; quy tắc owner cuối cùng và lịch sử trước khi tham gia phải được quyết định rõ.
- Bổ sung sửa/thu hồi tin nhắn với edited_at/recalled_at, quyền server/DB, thời gian cho phép,
  Realtime đồng bộ; người rời/bị xóa khỏi nhóm không nhận hoặc tải tin mới.
- Chống trùng tin bằng client_message_id + unique constraint/idempotency, không chỉ khóa nút;
  test reconnect, gửi lặp, tải trang cũ và sự kiện Realtime tới sai thứ tự.
- Tìm kiếm tin nhắn hiện có: kiểm tra có tìm hết lịch sử hay chỉ các trang đã tải; nếu cần,
  thêm tìm kiếm server được giới hạn theo membership và phân trang.
- Bổ sung tùy chọn tắt từng loại thông báo, badge Realtime, xử lý nhiều thiết bị và block.
- Đánh giá nhu cầu thùng rác bài viết, bình luận lồng nhau, theo dõi và nhóm cộng đồng;
  làm từng feature có migration/test, không mở hàng loạt nút không có backend.
- Gọi thoại/video chưa hoàn chỉnh: tách thành hạng mục sau, cần signaling/TURN, quyền thiết bị,
  chặn cuộc gọi và giới hạn chi phí. Không quảng cáo E2EE nếu chưa triển khai và đánh giá đúng.

## 6. Ưu tiên P1 — Studio và quyền Pro

File: `src/lib/studio-*`, `src/components/studio/*`, `src/app/actions/subscriptions.ts`.

1. Giữ 100 mẫu hiện tại, không giảm về 64. Đồng bộ số mẫu ở gallery, bảng giá, config và docs.
   Khi thêm mẫu phải khác bố cục có ý nghĩa, có bản xem trước và test xuất đầy đủ.
2. Tạo nhanh: input topic/content → preview → sửa → tải PPTX/DOCX; test tiếng Việt,
   nội dung dài, bảng nhiều dòng, bullet, ảnh ngang/dọc, khoảng trắng, slide ẩn và notes.
   Không mất nội dung hoặc giảm chữ quá nhỏ để che lỗi tràn.
3. Xác minh render DOCX bằng Word/LibreOffice thật; ZIP/XML hợp lệ chưa chứng minh bố cục đẹp.
   Kiểm cả PPTX với native text/table/image, không biến toàn slide thành ảnh chụp.
4. Cloud save đã có. Hiện update trong subscriptions.ts cần đánh giá xung đột nhiều tab;
   bổ sung revision/optimistic concurrency, báo conflict và khôi phục phiên bản khi cần.
   Test quota đồng thời, offline, mở tài liệu của tài khoản khác, đổi user trên cùng máy.
5. Nhập PPTX/DOCX có sẵn và cộng tác realtime chưa được coi là đã hỗ trợ từ JSON import.
   Xây riêng theo giới hạn định dạng, dung lượng, chống ZIP bomb, nguồn ảnh/link ngoài,
   font không có và mapping sang mô hình Studio; cho preview trước khi ghi đè.
6. Pro đã khóa ở server: kiểm bundle/RSC/server actions không lộ toàn nội dung mẫu khóa,
   entitlement hết hạn/đổi gói thực sự có hiệu lực; client không tự sửa giá hay quyền.
7. Admin duyệt nâng gói hiện có nhiều bước cập nhật request/subscription/audit riêng.
   Đánh giá chuyển thành RPC/transaction, cập nhật có điều kiện pending và idempotency để
   không có trạng thái “đã duyệt nhưng chưa có gói”, hoặc audit thất bại mà vẫn báo thành công.

Nghiệm thu: bộ file Office mẫu mở/sửa được; nội dung giữ đủ; save conflict không ghi đè âm thầm;
user Free/khách không lấy được nội dung Pro qua API hoặc dữ liệu trang.

## 7. Ưu tiên P2 — Admin, hỗ trợ và phát hành ổn định

- Đã có admin/support/audit, không mô tả là chưa tồn tại. Mở rộng theo khoảng trống thực tế:
  quyền tối thiểu, xử lý nội dung vi phạm, lý do/quy trình khóa tài khoản, khiếu nại và phục hồi.
- Kiểm mọi action quản trị và đọc dữ liệu quản trị yêu cầu is_admin + AAL2 tại server và DB.
  Không cấp quyền đọc toàn bộ tin nhắn/tài liệu cá nhân mặc định cho admin nếu không cần thiết.
- Audit phải ghi thành công cùng thay đổi hoặc báo lỗi rõ; không để user tự sửa lịch sử.
- Ticket support là luồng hỗ trợ, không phải chatbot AI; kiểm guest ticket, spam, người nhận
  phản hồi, quyền riêng tư và giới hạn đính kèm nếu bổ sung.
- Bổ sung kiểm tra sức khỏe, log lỗi đã che dữ liệu, cảnh báo tác vụ lỗi, backup DB/Storage
  và diễn tập restore. Xác minh gói hosting/giới hạn hiện hành trước các quyết định vận hành.
- Chính sách/điều khoản đang cần đơn vị vận hành và quy trình thực tế; giao người có chuyên môn
  rà soát pháp lý hiện hành, không tuyên bố đủ điều kiện dựa vào các trang dự thảo.

## 8. Ưu tiên P2/P3 — Shop, thanh toán và game

### SHOP-01: Shop vẫn là demo

File: `src/components/shop.tsx`. Hiện chưa có catalog người bán, tồn kho, đơn hàng hay checkout thật.

- Giai đoạn đầu: products/variants/seller/cart/orders/order_items/address/shipping,
  trạng thái đơn, phân quyền người mua/người bán/admin, tìm kiếm/phân trang.
- Server tính tổng giá/giảm giá/phí; đặt và hoàn hàng bằng transaction, chống oversell,
  không tin giá hoặc tình trạng paid do client gửi.
- Chưa có nhà cung cấp giao dịch tiền thật đã chốt: chuẩn bị adapter + sandbox theo tài liệu
  chính thức khi được chọn. Đừng tạo API ngân hàng giả hoặc nút báo “thanh toán thành công”.
- Khi có provider: xác minh webhook theo SDK/cơ chế chính thức, đối chiếu số tiền/đơn,
  chống replay, idempotency, đối soát và hoàn tiền. Chưa mở nhận tiền thật nếu chưa có xác nhận.
- Chứng khoán/ngân hàng: dự án chưa có nhà cung cấp/API; tách hạng mục riêng. Không tự xây
  ví giữ tiền, đặt lệnh chứng khoán hoặc giao dịch production khi chưa đủ thông tin và phạm vi.

### GAME-01: Ưu tiên sau khi Auth và core ổn

- Giữ game HTML5 nhẹ chơi ngay; hoàn thiện điều khiển cảm ứng/keyboard, pause/restart,
  âm lượng, fullscreen, lưu điểm và bảng xếp hạng có validation nếu thêm backend.
- MOBA hiện là thử nghiệm: còn thiếu multiplayer, server có thẩm quyền, đồng bộ mạng,
  matchmaking, reconnect, kiểm tra hành vi, tối ưu máy yếu và bộ asset hoàn chỉnh.
- Chia milestone chơi được trước: tutorial → một trận với bot → hai người thử nghiệm →
  multiplayer. Nhân vật, giao diện, bản đồ và asset có nhận diện riêng, không sao chép asset
  hoặc hứa “99% Liên Quân” khi chưa có bằng chứng.
- Nếu nhúng game bên ngoài, chỉ dùng nguồn có quyền cho phép và sandbox/allowlist phù hợp.

## 9. Music/Producer và chatbot: phạm vi giữ rõ

- Chatbot tạm bỏ qua theo yêu cầu chủ dự án. Không tự thêm provider/model/key hay luồng chat mới.
- Music dùng official link/embed Spotify/YouTube/SoundCloud. Không tải/rip nhạc từ các dịch vụ.
- Producer chỉ xử lý chất liệu người dùng tải lên hoặc cấp quyền từ thư viện, giữ khoảng lặng,
  không tái tạo đoạn thiếu. Xác minh accuracy/timing của kết quả phân tích/tách file, lỗi WebGPU,
  fallback, hủy tác vụ, cache/model download và áp lực RAM; không cam kết tương đương dịch vụ khác
  từ một mẫu thử ngắn. Kiểm tra license model/WASM và thông báo tải dữ liệu rõ ràng.
- Không thêm hoặc mở rộng tính năng sáng tác nhạc bằng mã, preset sinh giai điệu, synth tạo bài,
  MIDI/FL script tạo nhạc mới. Nhạc mới/âm thanh tạo mới chỉ dùng Sound khi được yêu cầu;
  chưa có Sound thì để trống phần cần tạo, không thay bằng code hoặc provider khác.
- Không tạo ảnh AI. Dùng ảnh người dùng cung cấp hoặc ảnh có quyền sử dụng, có nguồn;
  không lấy ảnh cá nhân từ Facebook một cách mặc định.

## 10. Thứ tự thực hiện và bàn giao bắt buộc

1. Xác minh baseline/source/live migration và chuẩn hóa bảng hiện trạng.
2. Hoàn tất email + Turnstile + MFA live, đưa chủ dự án vào đăng ký/khôi phục thật.
3. E2E hai tài khoản + privacy + upload, sửa các lỗi chặn sử dụng.
4. Hoàn thiện chat, pipeline video và Studio cloud/export theo từng đợt.
5. Vận hành/admin, sau đó Shop/provider sandbox; game và tính năng dài hạn làm sau.

Không tự deploy, bật thu tiền, nâng gói dịch vụ hay thay quyền live ngoài phạm vi đã được duyệt.
Không tự tắt MFA/RLS/CAPTCHA để vượt qua test. Không mở rộng điều khoản chấp thuận cũ sang
nhà cung cấp hoặc hành động mới. Nếu thiếu credential, hoàn thành phần độc lập và nêu đúng
trường cần chủ dự án tự nhập, không giả lập kết quả live.

Mỗi đợt bàn giao phải có:

- Bảng `ID | hiện trạng đã xác minh | việc đã sửa | file/migration | bằng chứng | việc còn chặn`.
- Migration mới nối tiếp, không sửa/xóa migration đã live; kế hoạch rollout/restore tương ứng.
- Chạy `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run check:studio`,
  `npm.cmd run check:security`, `npm.cmd run build` khi thay đổi ảnh hưởng. Không chạy dev/build
  cùng thư mục `.next` đồng thời. Test RLS live dùng tài khoản test và giới hạn dữ liệu rõ.
- UI desktop/tablet/mobile, keyboard, light/dark, reduced motion, loading/empty/error/network retry.
- Kiểm Office thật khi sửa export; không chỉ kiểm file ZIP và tự tuyên bố bố cục hoàn chỉnh.
- Ghi rõ những kiểm tra chưa chạy; không chuyển PASS mock thành PASS production.
- Cập nhật `PROJECT_STATUS.md`, roadmap và `.env.example` chỉ với placeholder.
- Cuối cùng chạy dự án để chủ dự án xem, cung cấp URL và kịch bản nghiệm thu ngắn.
