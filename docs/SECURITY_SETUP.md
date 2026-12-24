# Bảo mật và khôi phục truy cập — 17/12/2026

## Đã triển khai

- CAPTCHA Turnstile trên login/signup/recovery/phone OTP. Token gửi đến Supabase Auth
  để dịch vụ đó xác minh, không tự coi token do client gửi là xác minh thành công.
- Production server actions yêu cầu site key và token; bắt buộc bật CAPTCHA ở Supabase
  vì client có thể gọi trực tiếp Auth API mà không qua Next.js.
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

## Chưa hoàn tất

Chưa có credentials Supabase/Turnstile/SMTP nên chưa gửi thư/mã thật hoặc kiểm thử live RLS.
Chưa có MFA, recovery backup codes, cảnh báo thiết bị, audit log bảo mật tập trung.
Không tuyên bố ứng dụng đủ điều kiện xử lý giao dịch tiền thật.

## Nguồn kỹ thuật

- https://supabase.com/docs/guides/auth/auth-captcha
- https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail
- https://supabase.com/docs/reference/javascript/auth-signout
