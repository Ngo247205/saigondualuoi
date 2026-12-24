# Hướng dẫn đóng góp & tiếp nối dự án saigondualuoi

Tài liệu này giúp các thành viên mới sau khi clone repo có thể nắm nhanh **quy trình làm việc**, **tiêu chuẩn chất lượng**, và **thứ tự ưu tiên các việc cần làm tiếp**.

---

## 1. Nguyên tắc làm việc chung
- **Không tạo nút bấm trang trí / giả chức năng:** Tính năng nào chưa cấu hình hoặc chưa hỗ trợ phải ghi rõ trạng thái thực tế.
- **Không dùng dữ liệu demo giả dạng dữ liệu thật:** Route `/demo/*` chỉ dành cho `development` khi chưa có Supabase.
- **Không commit bí mật:** Không bao giờ commit `.env.local`, `SUPABASE_SERVICE_ROLE_KEY`, mật khẩu SMTP, App Password hay token.
- **Không chạy `npm run seed` trên project Supabase thật (production):** Seed tạo các tài khoản `@vibe.demo` (gồm cả `quantri`) với mật khẩu công khai — chỉ dùng cho project thử riêng.
- **Không chạy `next dev` và `next build` song song** trong cùng thư mục `.next`.

---

## 2. Thứ tự ưu tiên triển khai tiếp (từ 24/12/2026)

### Đợt 2 — Nối Supabase thật & hoàn thiện Upload (Ưu tiên số 1)
1. **Chạy đủ 3 migration** (`001` → `002` → `003`) trên project Supabase thử, bật Auth URL/Email Templates và xác nhận `npm run check:rls` đạt **TẤT CẢ PASS**.
2. **Kiểm thử tay 2 tài khoản thật** (cửa sổ thường + ẩn danh): đăng ký, xác nhận email, quên mật khẩu, đăng bài chữ/ảnh, đổi quyền riêng tư sang `Chỉ mình tôi`, thích/bình luận/lưu, kết bạn, nhắn tin realtime, sửa hồ sơ, lưu quyền riêng tư 2 lần liên tiếp, xóa thông báo, chặn người kia.
3. **Chuyển upload ảnh/video sang tải thẳng từ trình duyệt lên Supabase Storage** (`post-media`, `chat-media`, `avatars`, `covers`) để không bị vướng giới hạn ~6 MB mỗi request của Netlify Functions; server action chỉ xác thực & lưu đường dẫn.

### Đợt 3 — Bổ sung Database & Tính năng (mỗi mục = 1 migration + test quyền)
Theo dõi chi tiết trong [docs/PROJECT_ROADMAP_AND_QA.md](docs/PROJECT_ROADMAP_AND_QA.md):
- `DB-01`: Xử lý báo cáo cho admin + bảng `admin_audit_log`
- `DB-02`: Hạn mức dung lượng upload & dọn tệp mồ côi
- `DB-03`: Dọn bản ghi cũ trong `rate_limits`
- `DB-04`: Quản lý nhóm chat (rời nhóm, thêm/xóa thành viên, đổi tên)
- `DB-05`: Sửa & thu hồi tin nhắn đồng bộ realtime
- `DB-06`: Xóa bài có khôi phục (`posts.deleted_at`)
- `DB-07` → `DB-12`: Trả lời bình luận, đa cảm xúc, theo dõi (`follows`), tắt từng loại thông báo, tối ưu `mark_conversation_read`, lưu tài liệu Studio lên đám mây.

### Đợt 4 — Pháp lý & Vận hành (trước khi mở công khai)
- Rà soát với luật sư về Nghị định 147/2024 và Luật Bảo vệ dữ liệu cá nhân (xác thực SĐT, lưu nhật ký đăng nhập tối thiểu 2 năm, độ tuổi <16, ghi nhận đồng ý `consent_records`, luồng xóa tài khoản + xóa Storage).
- Thay văn bản dự thảo tại `/policies/*`, bật MFA cho tài khoản quản trị Supabase/Netlify/GitHub, diễn tập sao lưu & khôi phục DB.

---

## 3. Quy trình nhánh Git & Checklist trước khi mở Pull Request

1. Tạo nhánh riêng từ `main` theo quy ước:
   - `feat/<ten-tinh-nang>` (ví dụ: `feat/direct-storage-upload`)
   - `fix/<mo-ta-loi>` (ví dụ: `fix/chat-read-cursor`)
   - `docs/<noi-dung>`
2. Trước khi push/mở PR, **bắt buộc** chạy và đảm bảo PASS:
   ```powershell
   npm.cmd run typecheck
   npm.cmd run lint
   node scripts/check-auth-flows.cjs
   npm.cmd run build
   ```
3. Nếu thay đổi SQL/RLS/Server Actions:
   - Thêm migration mới theo định dạng `YYYYMMDDHHMMSS_ten_migration.sql` trong `supabase/migrations/`.
   - Bổ sung phép thử tương ứng vào `scripts/check-rls.mjs` và chạy `npm.cmd run check:rls` trên project Supabase thử.
4. Cập nhật ngắn gọn trạng thái thực tế vào `PROJECT_STATUS.md` (ghi rõ đã kiểm thử gì, chưa kiểm thử gì).
