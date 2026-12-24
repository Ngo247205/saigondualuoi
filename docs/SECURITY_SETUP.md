# Bảo mật và khôi phục truy cập · 25/12/2026

## Trạng thái triển khai

Mã nguồn mới có trang `/security` và màn hình `/verify-2fa`. Bản cập nhật đã được kiểm tra cục bộ với dịch vụ Auth giả lập và PostgreSQL trong bộ nhớ. Việc phát hành lên Vercel không tự áp dụng migration 009 trên Supabase. Trạng thái ngày 24/12 trong README chỉ mô tả phiên bản trước đó.

## Dành cho người dùng

1. Mở ảnh đại diện, chọn **Cài đặt và quyền riêng tư → Mật khẩu và bảo mật**. Trang này cũng nằm trong Cài đặt và tại `/security`.
2. Kiểm tra tài khoản đã liên kết, email hoặc số điện thoại đã che, lần đăng nhập gần nhất theo giờ Việt Nam và mức xác minh của phiên đang dùng. Thời điểm này do dịch vụ tài khoản cung cấp. Trang không xác định vị trí hay tên của các thiết bị khác.
3. Chọn **Bật xác minh hai bước**. Dùng ứng dụng tương thích TOTP quét mã QR hoặc nhập khóa bằng tay trên thiết bị riêng. Nhập sáu chữ số để xác nhận. Khi hủy, trang chỉ yêu cầu xóa mục chưa xác minh vừa tạo. Không gửi mã hoặc ảnh QR cho nhân viên hỗ trợ.
4. Nên thêm ứng dụng dự phòng trên thiết bị thứ hai ngay khi còn đăng nhập được. Nếu mất điện thoại, dùng ứng dụng dự phòng để đăng nhập, gỡ thiết bị bị mất và thu hồi các phiên khác. Giữ một thiết bị dự phòng chỉ do bạn kiểm soát.
5. Khi gỡ ứng dụng, nhập mã mới của thiết bị được chỉ định trong hộp thoại. Nếu chỉ còn một ứng dụng, gỡ ứng dụng đó sẽ tắt yêu cầu TOTP cho thành viên. Màn hình không cho quản trị viên gỡ ứng dụng cuối cùng. Quyền quản trị vẫn bắt buộc AAL2 tại máy chủ và trong PostgreSQL.
6. Khi nghi ngờ bị truy cập trái phép, bảo vệ email hoặc nhà cung cấp đăng nhập trước. Chọn **Yêu cầu đặt lại mật khẩu**, xác minh trong email hoặc qua SMS nếu được hỗ trợ, rồi nhập mật khẩu mới. Đặt lại mật khẩu không thay thế bước TOTP. Nếu không thể xác minh, đăng xuất khỏi màn hình xác minh và dùng Hỗ trợ ngay. Chưa có mã dự phòng dùng một lần hoặc cơ chế tự gỡ MFA khi mất hết thiết bị.

## Cơ chế kiểm tra truy cập

- Middleware dùng `getUser()` để đọc các TOTP đã xác minh và `getClaims()` để kiểm tra mức xác minh của chính tài khoản trong phiên. Nếu thiếu AAL2, trang đọc chuyển tới `/verify-2fa`. Yêu cầu ghi bị từ chối. Màn hình xác minh gọi trực tiếp Supabase Auth. Sau xác minh, chỉ chuyển về đường dẫn nội bộ đã kiểm tra. Xem [hướng dẫn MFA của Supabase](https://supabase.com/docs/guides/auth/auth-mfa/totp).
- Migration [009](../supabase/migrations/20261225000900_account_mfa.sql) bổ sung chính sách RLS hạn chế trên 22 bảng ứng dụng và `storage.objects`. Hàm `account_mfa_ready()` kiểm tra đúng người gọi, không nhận mã người dùng từ trình duyệt. Các hàm chat có quyền của chủ sở hữu và các hàm kiểm tra quan hệ cũng kiểm tra điều kiện này. Tài khoản chưa đăng ký TOTP vẫn dùng được AAL1. Mục TOTP chưa xác minh không khóa tài khoản. Chính sách dành cho khách giữ nguyên.
- Đường dẫn đặt mật khẩu và Server Action kiểm tra `sub`, `aal` và [lịch sử phương thức xác minh trong JWT](https://supabase.com/docs/guides/auth/jwt-fields). Ứng dụng chấp nhận sự kiện `recovery` hoặc `otp` có thời điểm trong vòng 10 phút. Một lần đăng nhập OTP mới cũng có thể đáp ứng điều kiện này. Làm mới phiên không gia hạn mốc xác minh. Đây là kiểm tra của ứng dụng. Cần cấu hình chính sách đổi mật khẩu của Supabase Auth riêng vì trình duyệt có thể gọi API Auth trực tiếp.
- [Đăng xuất](https://supabase.com/docs/reference/javascript/auth-signout) từ menu dùng `local`. **Đăng xuất các phiên khác** dùng `others`. **Đăng xuất tất cả** và đổi mật khẩu thành công dùng `global`. Token truy cập đã cấp có thể còn hiệu lực đến khi hết hạn. Việc thu hồi không xóa tệp đã tải hay URL ký sẵn còn hạn.
- TOTP hoạt động trong Supabase Auth. Mã QR và khóa chỉ được hiển thị trong lúc liên kết. Ứng dụng không ghi khóa hay mã vào nhật ký hoặc localStorage. Không chụp màn hình liên kết trong các kiểm thử thật.

## Thứ tự phát hành cho người vận hành

1. Kiểm tra bản sao lưu, thử trên dự án Supabase riêng. Xác nhận Supabase Auth cho phép đăng ký và xác minh TOTP. Duy trì ít nhất một phương thức dự phòng cho quản trị viên.
2. Cập nhật ứng dụng có màn hình xác minh trước khi siết RLS. Chạy migration 009 sau 001–008 bằng vai trò triển khai có quyền tạo chính sách Storage và đọc `auth.mfa_factors` trong hàm bảo vệ. Không cấp quyền đọc bảng này cho trình duyệt. Nếu thiếu RPC kiểm tra, giao diện sẽ tạm khóa việc thêm ứng dụng.
3. Đăng nhập thử bằng mật khẩu và OAuth trên hai trình duyệt. Xác minh một tài khoản có TOTP và một tài khoản chưa bật. Kiểm tra quay lại tin nhắn sau khi nhập mã, hủy liên kết, thêm ứng dụng dự phòng, đăng xuất riêng từng phạm vi, khôi phục mật khẩu, phân quyền quản trị và tài liệu riêng.
4. Kiểm tra lại các thiết bị và phiên đang mở sau khi bật TOTP. Với tài khoản quản trị, luôn giữ nguyên điều kiện AAL2 trong migration 008. Không hạ điều kiện này để xử lý sự cố.
5. Sau khi đạt các kiểm tra trên môi trường thử, triển khai cùng thứ tự trên môi trường thật. Không chạy seed hoặc kịch bản tạo tài khoản thử trên môi trường thật.

## Kiểm tra cục bộ

```powershell
npm.cmd run check:security
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

`check:security` chạy kiểm tra Auth giả lập và áp dụng các migration vào PostgreSQL trong bộ nhớ bằng PGlite. Không dùng khóa dịch vụ hay kết nối Supabase thật. Cấu trúc Auth và Storage được mô phỏng. Bài kiểm tra không thay thế việc xác nhận cấu hình dịch vụ, quyền chủ sở hữu bảng, SMTP hoặc CAPTCHA thật. Dừng máy chủ dev hoặc dùng thư mục build riêng trước khi build.

## Kiểm soát bổ sung

- CAPTCHA Turnstile trên login/signup/recovery/phone OTP. Token gửi đến Supabase Auth
  để dịch vụ đó xác minh, không tự coi token do client gửi là xác minh thành công.
- Khi `AUTH_CAPTCHA_REQUIRED=true`, Server Action yêu cầu site key và token. Với phiếu hỗ trợ, máy chủ cũng yêu cầu `TURNSTILE_SECRET_KEY` và kết quả Siteverify hợp lệ. Thiếu cấu hình thì không lưu phiếu qua Server Action. Đường ghi trực tiếp vào bảng hỗ trợ vẫn phụ thuộc RLS và giới hạn ở DB. Không coi đây là bảo vệ CAPTCHA cho mọi kênh truy cập.
- Giới hạn thử theo danh tính đã băm: login 10 lần/10 phút, signup/recovery/OTP 5 lần/10 phút,
  password update 5 lần/10 phút; Map TTL giới hạn 10000 danh tính.
  Đây chỉ là lớp per-process. Khi scale cần shared limiter/WAF và giới hạn của Supabase Auth.
- Dùng SITE_URL cấu hình cố định để tạo redirect; từ chối đường dẫn //, backslash, control chars.
- Mật khẩu mới tối thiểu 12, tối đa 72 ký tự. Server và client dùng cùng schema.
- Khôi phục qua email có link hoặc mã recovery. Verify dùng type recovery; mã do Supabase cấp,
  không lưu mã/secret trong localStorage. Form có cooldown và CAPTCHA mới sau mỗi lượt.
- Đăng xuất mọi phiên refresh qua Supabase scope global. Access token đã cấp vẫn còn hiệu lực
  đến expiry; đây không phải danh sách thiết bị hoặc thu hồi JWT tức thì.
- CSP tối thiểu object-src none, base-uri self, frame-ancestors none cùng các header hiện có.
  Chưa có CSP script-src bằng nonce và chưa thực hiện pentest toàn hệ thống.

## Cấu hình trước khi dùng thật

1. Cấu hình Supabase URL/anon key và SITE_URL HTTPS hợp lệ. Không dùng Host header để tạo link.
2. Tạo Cloudflare Turnstile widget đúng hostname. NEXT_PUBLIC_TURNSTILE_SITE_KEY là public key.
   Cấu hình secret tương ứng **trong Supabase Auth > CAPTCHA**, chọn Turnstile và bật bảo vệ.
   Không thêm secret vào NEXT_PUBLIC_* hoặc commit secret.
3. Bật rate limits Auth trong Supabase, cấu hình SMTP và URL redirect cho /auth/callback.
4. Nếu muốn mã số trong thư recovery, sửa template Reset Password để có `{{ .Token }}`,
   ngoài liên kết mặc định. Tôn trọng số chữ số và TTL do Supabase cấu hình (UI nhận 6–10 số).
   Không đổi template xác nhận đăng ký thành recovery. Thiết lập thời hạn ngắn phù hợp.
5. SMS cần bật Phone Auth và dịch vụ gửi SMS; các cuộc gọi OTP chuyển captchaToken tới Supabase.
6. Kiểm thử trên project thật: CAPTCHA thiếu/sai/hết hạn/bị dùng lại phải bị từ chối; thư không
   tiết lộ email có tồn tại hay không; mã sai/hết hạn/dùng lại bị từ chối; đổi mật khẩu và
   signout global đúng hành vi. Ghi nhận các giới hạn rate ở dashboard.

## Giới hạn

Chưa có cảnh báo thiết bị lạ, danh sách đầy đủ từng phiên hoặc nhật ký sự kiện bảo mật tập trung. Chưa kiểm thử tích hợp TOTP, khôi phục và chính sách mới trên dự án Supabase thật.

## Nguồn kỹ thuật

- https://supabase.com/docs/guides/auth/auth-captcha
- https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail
- https://supabase.com/docs/reference/javascript/auth-signout
