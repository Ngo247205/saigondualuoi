# Hướng dẫn đóng góp & tiếp nối dự án saigondualuoi

Tài liệu này giúp các thành viên sau khi clone repo nắm ngay **hiện trạng live**, **quy trình làm việc**, **tiêu chuẩn bảo mật** và **các hạng mục cần triển khai tiếp**.

- **Production:** https://saigondualuoi.vercel.app
- **GitHub:** https://github.com/Ngo247205/saigondualuoi

---

## 1. Nguyên tắc bắt buộc
- **Không tạo nút bấm giả / tính năng trang trí:** Chức năng chưa hỗ trợ phải ghi rõ trạng thái thực tế.
- **Không rò rỉ dữ liệu nhạy cảm:** Không commit `.env.local`, `SUPABASE_SERVICE_ROLE_KEY`, App Password SMTP, Turnstile Secret hay email cá nhân của quản trị viên vào mã nguồn công khai.
- **Không chạy `npm run seed` trên Supabase production:** Chỉ chạy seed trên project thử tách biệt.
- **Không chạy `next dev` và `next build` song song** trong cùng thư mục `.next`.
- **Mọi thay đổi quyền quản trị / trả phí phải khóa ở cả Database (RLS/Trigger) và Server Action:**
  - Mọi route/action quản trị bắt buộc kiểm tra `is_admin` + `aal2` (2FA).
  - Các mẫu Slide Pro luôn đi qua `src/lib/studio-pro.server.ts` (`server-only`), không import `studio-templates.ts` trong Client Component.

---

## 2. Hiện trạng đã hoàn thành (24/12/2026)
- **8 migration (`001` → `008`)** đã áp dụng live trên Supabase (`22/22` bảng bật RLS, `4` Storage bucket khóa MIME/dung lượng, `5` bảng Realtime), vượt qua **21/21 phép thử tấn công Red-Team RLS**.
- **Trải nghiệm Khách dùng trước — Đăng nhập sau** trên `/feed`, `/videos`, `/studio`, `/producer`, `/pricing`, `/music`, `/games`, `/shop`.
- **Upload trực tiếp lên Supabase Storage** kèm tự động xóa EXIF & GPS ảnh trên trình duyệt (`src/lib/storage-upload.ts`).
- **Studio Slide & Word (64 mẫu)** với 24 mẫu Slide Pro khóa phía server, lưu đám mây `studio_documents`, và **Sân khấu Slide Cánh bướm 3D**.
- **Phòng Producer FL Studio (`/producer`) & Âm nhạc Cực Quang (`/music`)**: dò hợp âm kiểu Chordify, Piano Roll FL Studio, xuất `.mid` / FL Studio 21+ `.pyscript` / Web MIDI Live, tách Vocal/Beat `.wav` cục bộ và sóng cực quang 60fps.
- **Hỗ trợ 1 chạm (`support_tickets`)** & **Trung tâm quản trị (`/admin`)** bắt buộc 2FA TOTP (`aal2`).

---

## 3. Hạng mục ưu tiên tiếp theo

### Nhóm A — Vận hành & Chống bot trước khi mời người ngoài
1. Cấu hình **Cloudflare Turnstile** (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `AUTH_CAPTCHA_REQUIRED=true` trên Vercel + Supabase Attack Protection).
2. Hoàn tất **Custom SMTP** (Resend hoặc Gmail App Password) để gửi email xác nhận / khôi phục mang thương hiệu `saigondualuoi` tới mọi địa chỉ email.
3. Tạo tài khoản thử thứ 2 và kiểm thử E2E thực tế 2 trình duyệt (kết bạn, chat realtime, chặn, gửi ảnh, yêu cầu Slide Pro, duyệt tại `/admin` với 2FA).
4. Thiết lập quy trình sao lưu định kỳ Database & Storage (gói Supabase Free không auto-backup).

### Nhóm B — Mở rộng tính năng (Đợt 3 — mỗi mục = 1 migration + test RLS)
Xem chi tiết tại [docs/PROJECT_ROADMAP_AND_QA.md](docs/PROJECT_ROADMAP_AND_QA.md):
- Quản lý nhóm chat (`DB-04`), sửa/thu hồi tin nhắn realtime (`DB-05`), xóa bài có khôi phục (`DB-06`).
- Trả lời bình luận lồng nhau (`DB-07`), đa cảm xúc (`DB-08`), theo dõi (`DB-09`), tắt từng loại thông báo (`DB-10`).
- Dọn định kỳ bảng `rate_limits` (`DB-03`) và hạn mức dung lượng Storage theo người dùng (`DB-02`).

### Nhóm C — Thương mại hóa & Pháp lý
- Nâng cấp **Vercel Pro** trước khi thu phí thương mại Slide Pro.
- Xác minh webhook chữ ký số (PayOS/VietQR/Stripe) và đối chiếu giá từ bảng `subscription_plans` khi nối cổng thanh toán.
- Rà soát pháp lý Việt Nam (Nghị định 147/2024, Luật 91/2025, xác thực SĐT, người dưới 16 tuổi, chuyển dữ liệu `eu-west-1`).

---

## 4. Quy trình Git & Checklist trước khi mở Pull Request

1. Tạo nhánh từ `main`: `feat/<ten>`, `fix/<ten>`, hoặc `docs/<ten>`.
2. Chạy đủ bộ kiểm tra và đảm bảo PASS (0 lỗi):
   ```powershell
   npm.cmd run typecheck
   npm.cmd run lint
   node scripts/check-auth-flows.cjs
   npm.cmd run build
   ```
3. Kiểm tra không có tệp nhạy cảm trong `git status` trước khi commit.
4. Cập nhật kết quả kiểm thử thực tế vào `PROJECT_STATUS.md`.
