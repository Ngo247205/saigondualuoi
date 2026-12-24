# Đăng ký, đăng nhập và khôi phục tài khoản

## Trạng thái của mã nguồn

- Email/mật khẩu: đăng ký, đăng nhập, gửi lại email xác nhận ở `/confirm-email`.
- Khôi phục email: liên kết đặt lại mật khẩu hoặc mã số recovery do Supabase cấp.
- Điện thoại: đăng ký bằng OTP, đăng nhập OTP và xác minh OTP để đặt mật khẩu mới.
  Chỉ luồng đăng ký cho phép tạo người dùng; đăng nhập/khôi phục đặt `shouldCreateUser: false`.
- Google/GitHub: bắt đầu OAuth ở server, PKCE/cookie SSR qua Supabase, về `/auth/callback`.
- WeChat: đã có điểm kết nối **custom provider thông qua broker OAuth/OIDC tương thích**.
  Chưa có tích hợp trực tiếp WeChat Open Platform. Không coi nút hiển thị là đã hoạt động.
- Nhà cung cấp chưa cấu hình luôn hiển thị “Chưa kết nối”; demo không giả lập gửi mã thành công.

Chưa có `.env.local` hoặc thông tin nhà cung cấp trong workspace khi triển khai thay đổi này.
Chưa thử thư/SMS/OAuth thật. Không cần service-role key để đăng ký/đăng nhập trên web.

## 1. Kết nối Supabase

Sao chép `.env.example` thành `.env.local`, điền URL và anon/public key.
Điền `NEXT_PUBLIC_SITE_URL` đúng origin mở trong trình duyệt (cả scheme/host/port).
Ví dụ dùng `http://127.0.0.1:3000` thì không chuyển sang `localhost` giữa luồng xác thực:
cookie PKCE thuộc origin ban đầu.

Chạy các migration theo thứ tự trong `supabase/migrations` và cấu hình Auth URL:

- Site URL: cùng giá trị `NEXT_PUBLIC_SITE_URL`.
- Redirect URLs: `<origin>/auth/callback` và các callback có query của ứng dụng.
  Trong local có thể allow `<origin>/auth/callback**`; production dùng allowlist hẹp.
- Bật email confirmation khi dùng thật. Cấu hình SMTP của đơn vị gửi email và domain gửi.
  Kiểm tra sender, SPF/DKIM theo nhà cung cấp. Chế độ email mặc định Supabase có hạn chế;
  không suy ra có thể gửi cho mọi người dùng chỉ vì form hiển thị thành công.

Khởi động lại Next.js sau mỗi lần đổi biến `NEXT_PUBLIC_*`.

## 2. Email xác nhận và khôi phục

`/register` yêu cầu tên, username, email, mật khẩu tối thiểu 12 ký tự, nhập lại và điều khoản.
Email được trim/lowercase; placeholder .env.example không được coi là cấu hình hợp lệ.
Trong Supabase Auth Email Templates:

- Confirm signup: dùng link xác nhận chính thức, hoặc URL
  `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup`.
- Reset Password: dùng link khôi phục chính thức có redirect về callback, hoặc URL
  `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery`.
- Nếu muốn nhập mã số trên web, thêm `{{ .Token }}` vào template Reset Password.
  Form chấp nhận 6–10 số; cấu hình TTL/độ dài thực tế do Supabase quyết định.
- Không dùng token signup cho recovery. Không lưu OTP/mật khẩu trong localStorage hay log.

Trang `/forgot-password` khóa email đích sau khi gửi, có gửi lại (60 giây), đổi email,
CAPTCHA mới sau từng yêu cầu. Token recovery đúng mới thiết lập phiên để đổi mật khẩu.
Sau đổi mật khẩu, ứng dụng yêu cầu signOut global rồi về đăng nhập;
JWT đã cấp có thể còn hiệu lực tới khi hết hạn.

## 3. SMS

Bật Phone Auth trong Supabase, kết nối dịch vụ SMS được Supabase hỗ trợ và cấu hình
SMS template/rate limits/OTP expiry. Đặt `NEXT_PUBLIC_PHONE_AUTH_ENABLED=true` sau khi sẵn sàng.
Số Việt Nam dạng `0912345678` được chuẩn hóa thành `+84912345678`; số quốc tế dùng E.164.

- `/register` > Điện thoại: tên hiển thị + đồng ý điều khoản + SMS OTP.
- `/login` > Điện thoại: chỉ tài khoản đã đăng ký; nhận và xác minh OTP.
- `/forgot-password` > Điện thoại: chỉ số đã được gắn và xác minh trong Supabase Auth.
  Xác minh SMS đúng rồi mới vào `/reset-password`. Không có API tra email → số điện thoại.
- Tài khoản chỉ có email không thể khôi phục bằng một số mới nhập. Giao diện liên kết
  số điện thoại vào tài khoản email chưa nằm trong thay đổi này; không sửa DB thủ công
  để bỏ qua bước xác minh số điện thoại.

Các yêu cầu SMS/verify qua server action và Supabase trực tiếp xác minh mã. Hạn mức
server theo IP + số đã băm; cooldown client chỉ hỗ trợ UX. Bắt buộc cấu hình hạn mức tại
Supabase vì người dùng có thể gọi Auth API trực tiếp. Mã hết hạn/dùng lại phải bị từ chối.

## 4. Google và GitHub

Tạo OAuth app riêng cho từng nhà cung cấp. Client secret lưu trong Supabase Auth Providers,
không đặt vào `NEXT_PUBLIC_*`. Callback tại nhà cung cấp là URL do Supabase hiển thị:
`https://<project-ref>.supabase.co/auth/v1/callback`, khác callback của Next.js.

- Google: bật trong Supabase; đặt `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`.
- GitHub: tạo OAuth App, nhập Client ID/Secret trong Supabase; đặt
  `NEXT_PUBLIC_GITHUB_AUTH_ENABLED=true`.

App không xin quyền repo hoặc quyền không cần thiết. Provider nằm trong allowlist ở server;
không nhận URL/ID provider tùy ý từ trình duyệt. Đường dẫn `next` được lọc chống redirect ra ngoài.
Tài khoản OAuth mới có profile nhờ trigger migration. Tài khoản chỉ dùng OAuth nên khôi phục
quyền truy cập tại nhà cung cấp nếu chưa thiết lập email/điện thoại và mật khẩu riêng.

## 5. WeChat qua broker

WeChat dùng quy ước tham số riêng (appid/secret/openid); không chỉ đặt tên provider là
`wechat` rồi coi là provider có sẵn của Supabase. Cần chọn và cấu hình broker hỗ trợ WeChat,
phát ra OAuth2/OIDC tương thích (bao gồm subject ổn định, state/nonce/PKCE theo cấu hình).
Không tự dựng cầu nối bằng email giả hoặc phát token quản trị cho trình duyệt.

Trong Supabase tạo Custom Provider tới broker đó, ví dụ `custom:wechat`.
Callback, issuer/discovery, Client ID/Secret theo broker; bật `email_optional` nếu danh tính
không cung cấp email, không giả mạo email đã xác nhận. Không tự động ghép tài khoản theo tên.
Sau kiểm thử đầy đủ mới cấu hình:

```dotenv
NEXT_PUBLIC_WECHAT_AUTH_ENABLED=true
NEXT_PUBLIC_WECHAT_OAUTH_PROVIDER=custom:wechat
```

Chưa chọn broker, chưa có WeChat AppID/Secret hoặc chưa được duyệt domain thì giữ tắt.
Không thể kiểm tra đăng nhập WeChat thật trên bản local hiện tại.

## 6. CAPTCHA và kiểm tra trước phát hành

Cấu hình widget Turnstile đúng hostname và public site key trong env. Secret và lựa chọn
Turnstile nằm trong Supabase Auth > CAPTCHA. Production server yêu cầu token; Supabase
phải bật CAPTCHA để kiểm tra token thật. Local nếu chủ động tắt CAPTCHA, để
`AUTH_CAPTCHA_REQUIRED=false`; không tắt CAPTCHA để chạy production.

`node scripts/check-auth-flows.cjs` kiểm tra điều hướng, phân biệt login/signup/recovery,
OTP sai/hết hạn, provider allowlist và thiếu CAPTCHA bằng Supabase mock, **không gửi thư/SMS**.
Sau khi có cấu hình thật, cần kiểm tra: đăng ký/xác nhận, gửi lại thư, password sai,
recovery link + recovery code, code dùng lại/hết hạn, SMS tài khoản chưa có/đã có,
OAuth hủy/từ chối/sai state, chuyển trang `next`, cookie cùng origin, RLS hai tài khoản.
Kiểm tra provider disabled ở cả UI và server. Dùng shared limiter/WAF khi chạy nhiều instance.

Nguồn: [Supabase phone](https://supabase.com/docs/guides/auth/phone-login),
[GitHub OAuth](https://supabase.com/docs/guides/auth/social-sign-in/auth-github),
[custom OAuth/OIDC](https://supabase.com/docs/guides/auth/custom-oauth-providers),
[email passwords](https://supabase.com/docs/guides/auth/passwords).
