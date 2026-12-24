# saigondualuoi — SOCIAL • CREATIVE • CONNECT

**saigondualuoi** là nền tảng mạng xã hội tiếng Việt kết hợp **Bảng tin**, **Tin nhắn Realtime**, **Video ngắn**, và **Studio tạo PowerPoint (.pptx) & Word (.docx)**, xây dựng trên **Next.js 15 App Router**, **TypeScript**, **Tailwind CSS** và **Supabase** (PostgreSQL + RLS, Auth, Storage, Realtime).

> **Trạng thái hiện tại (24/12/2026):** Toàn bộ mã nguồn, 3 bản migration bảo mật (`001` → `003`), luồng Auth đa phương thức và Studio 64 mẫu đã vượt qua `typecheck`, `lint`, `next build` và kiểm thử tự động. **Bản kết nối Supabase thật đang ở bước chạy SQL migration & kiểm thử tài khoản trực tiếp (Đợt 2)** — xem chi tiết tại [PROJECT_STATUS.md](PROJECT_STATUS.md) và [docs/PROJECT_ROADMAP_AND_QA.md](docs/PROJECT_ROADMAP_AND_QA.md).

---

## 1. Kiến trúc & Công nghệ

| Thành phần | Công nghệ / Ghi chú |
|---|---|
| Framework | Next.js 15.5 (App Router), React 19, TypeScript |
| Giao diện | Tailwind CSS 3, Radix Dialog/Dropdown, `lucide-react`, `sonner`, `next-themes` (Sáng/Tối) |
| Backend & Bảo mật | Supabase PostgreSQL (RLS + column-level GRANT + rate limit trigger), Auth, Storage, Realtime |
| Xác thực dữ liệu | React Hook Form + Zod 4 |
| Studio Office | `pptxgenjs` (browser bundle tại `public/vendor/` đồng bộ qua `scripts/sync-office-vendor.mjs`) + `docx` |
| Triển khai | Sẵn sàng cấu hình Netlify ([netlify.toml](netlify.toml), Node 20+) |

---

## 2. Chức năng đã có trong mã nguồn

### Mạng xã hội cốt lõi
- **Tài khoản & Bảo mật:** Đăng ký/đăng nhập/quên mật khẩu qua email (mật khẩu 12–72 ký tự, gửi lại email xác nhận tại `/confirm-email`), khung tích hợp SMS OTP, Google/GitHub OAuth, WeChat broker (tắt mặc định nếu chưa cấu hình), Turnstile CAPTCHA, rate limit theo `IP + danh tính`, chặn open redirect (`safeAuthPath`). Chi tiết: [docs/AUTH_PROVIDERS_SETUP.md](docs/AUTH_PROVIDERS_SETUP.md), [docs/SECURITY_SETUP.md](docs/SECURITY_SETUP.md).
- **Bảng tin (`/feed`, `/posts/[id]`, `/saved`):** Đăng văn bản, tối đa 4 ảnh hoặc 1 video; sửa nội dung & quyền riêng tư (`public` / `friends` / `private`); xóa có xác nhận; thích/lưu bài (idempotent); bình luận (chống trùng 5 giây + khóa double-submit); hiển thị `#hashtag` và liên kết `https://` an toàn; báo cáo vi phạm.
- **Hồ sơ, Bạn bè & Quyền riêng tư (`/profile/[username]`, `/friends`, `/privacy`, `/security`):** Quản lý hồ sơ, gửi/chấp nhận/hủy kết bạn, chặn/bỏ chặn đồng bộ RLS, cài đặt mặc định quyền bài mới và giới hạn người gửi tin riêng (`privacy_settings`).
- **Tin nhắn Realtime (`/messages`, `/messages/[id]`):** Chat 1-1 và nhóm, gửi văn bản & ảnh riêng tư (`chat-media` + signed URL 1 giờ), trạng thái Đã gửi/Đã đọc, tải tin cũ theo trang, tìm kiếm tin nhắn trong hội thoại, công khai rõ chưa có E2EE.
- **Thông báo (`/notifications`):** Lời mời/chấp nhận kết bạn, thích, bình luận; chống trùng ở DB; lọc theo loại (`Tất cả`, `Chưa đọc`, `Kết bạn`, `Tương tác`), đánh dấu đã đọc và xóa thông báo.
- **Video ngắn (`/videos`):** Feed dọc snap-scroll, tự phát tắt tiếng, dừng ngoài khung nhìn, upload MP4/WEBM ≤ 50 MB / 90 giây (kiểm tra magic bytes).

### Studio tạo PowerPoint & Word (`/studio` và `/demo/studio`)
- **Tạo nhanh từ nội dung có sẵn:** Dán chủ đề + nhiều đoạn/tiêu đề/bullet/so sánh (`---`)/bảng (`|`) → tự phân tích, chọn bố cục và chia trang cục bộ (không cần API AI, không gắn nhãn AI, không tự bịa số liệu).
- **64 mẫu thiết kế** (**44 PowerPoint** + **20 Word**) phủ **10 nhóm chủ đề** và **7 phong cách**, có cửa sổ **Xem trước** từng trang trước khi chọn.
- **11 bố cục** (`cover`, `toc`, `bullets`, `columns`, `comparison`, `process`, `timeline`, `table`, `quote`, `image`, `closing`), **8 phong cách kiến trúc**, **12 bảng màu**, **5 phông chữ**.
- **Trình biên tập & Xuất tệp thật:** Kéo thả sắp xếp trang, ẩn/hiện trang, đổi phong cách giữ nguyên nội dung, tự tách slide tràn chữ, Tìm & Thay thế, Lịch sử phiên bản cục bộ (8 mốc), In / Lưu PDF, trình chiếu toàn màn hình, tự lưu `localStorage`, xuất/nhập JSON, xuất **`.pptx` native** (chữ tiếng Việt, hình khối, bảng `<a:tbl>`, ảnh, speaker notes) và **`.docx` native** (Heading, danh sách, bảng `<w:tbl>`, ảnh, không chèn speaker notes).

### Khu giải trí & xem thử phụ trợ
- **Âm nhạc (`/music`):** Tìm kiếm & nhúng iframe chính thức Spotify/YouTube/SoundCloud theo allowlist host (không tải trước khi bấm).
- **Game & MOBA 3D (`/games`, `/arena`):** 4 game cục bộ + đấu trường MOBA 1 đường low-poly chạy Three.js/WebGL2 với bot.
- **Mua sắm (`/shop`):** Danh mục 5 sản phẩm mẫu + giỏ hàng `localStorage` (chưa phải TMĐT có thanh toán thật).

---

## 3. Cài đặt & Chạy nhanh cho thành viên mới

### Yêu cầu môi trường
- **Node.js 20.9+** (đã kiểm tra với Node 24) và **npm**.
- Trên Windows PowerShell, nếu `npm` bị chặn ExecutionPolicy, dùng `npm.cmd`.

### Cách 1 — Xem nhanh giao diện cục bộ (chưa cần Supabase)
```powershell
npm.cmd install
npm.cmd run dev
```
Mở:
- Studio: `http://127.0.0.1:3000/demo/studio`
- Bảng tin demo: `http://127.0.0.1:3000/demo/feed`

> Lưu ý: Route `/demo/*` chỉ mở ở `development` khi chưa cấu hình Supabase; môi trường `production` tự trả `404`.

### Cách 2 — Kết nối Supabase thật (khuyên dùng cho Đợt 2 trở đi)

1. **Tạo dự án Supabase** tại https://supabase.com/dashboard và lấy **Project URL** cùng **Publishable key** (`sb_publishable_...`, hoặc legacy `anon` key) trong **Project Settings → API Keys**.
2. **Tạo `.env.local`** từ `.env.example`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Điền giá trị tương ứng (khi kiểm thử local chưa bật Turnstile, đặt `AUTH_CAPTCHA_REQUIRED=false`):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000
   AUTH_CAPTCHA_REQUIRED=false
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=
   ```
   > Chỉ thêm `SUPABASE_SERVICE_ROLE_KEY=sb_secret_...` ở máy local khi cần chạy `npm run seed` / `npm run check:rls` trên **project thử**. **Tuyệt đối không commit `.env.local` và không đưa secret key lên Netlify/client.**

3. **Chạy 3 bản migration theo đúng thứ tự** trong **Supabase → SQL Editor**:
   1. [`supabase/migrations/20261210000100_init.sql`](supabase/migrations/20261210000100_init.sql) — bảng, trigger, RLS, Storage buckets, Realtime
   2. [`supabase/migrations/20261210000200_privacy.sql`](supabase/migrations/20261210000200_privacy.sql) — `privacy_settings` & chặn tin riêng theo cấu hình
   3. [`supabase/migrations/20261224000300_security_fixes.sql`](supabase/migrations/20261224000300_security_fixes.sql) — sửa `posts_select`, thu hồi quyền hàm phụ trợ, `blocks_select`, `notifications_delete`, column-level GRANT và ràng buộc `storage_path`

4. **Cấu hình Auth URL & Email Templates** trong **Supabase → Authentication**:
   - **Site URL:** `http://127.0.0.1:3000`
   - **Redirect URLs:** `http://127.0.0.1:3000/**` (luôn truy cập nhất quán cùng `127.0.0.1`, không trộn với `localhost`)
   - **Email Templates:** cập nhật Confirm signup (`{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup`) và Reset Password (`{{ .Token }}` + `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery`).

5. **Khởi động & kiểm thử:**
   ```powershell
   npm.cmd run dev
   # (Trên project thử có SUPABASE_SERVICE_ROLE_KEY):
   npm.cmd run seed
   npm.cmd run check:rls
   ```

---

## 4. Các lệnh kiểm tra chất lượng

```powershell
npm.cmd run typecheck             # Kiểm tra TypeScript (tsc --noEmit)
npm.cmd run lint                  # Kiểm tra ESLint
npm.cmd run build                 # Build production (tự đồng bộ public/vendor)
node scripts/check-auth-flows.cjs # 19 kiểm tra luồng Auth offline
npm.cmd run check:rls             # Kiểm tra RLS 2 tài khoản thật (cần Supabase + seed)
```

---

## 5. Cấu trúc thư mục

```text
.
├── docs/
│   ├── PROJECT_ROADMAP_AND_QA.md   # Kiểm toán 8 nhóm A–H, bảng thiếu sót 5 cột, chuẩn QA & lộ trình 10 giai đoạn
│   ├── AUTH_PROVIDERS_SETUP.md     # Cấu hình Email, SMS, Google, GitHub, WeChat broker & CAPTCHA
│   └── SECURITY_SETUP.md           # Hướng dẫn bảo mật, CAPTCHA, rate limit & khôi phục
├── public/
│   ├── photos/                     # 6 ảnh Unsplash cục bộ có giấy phép (SOURCES.md), không dùng ảnh AI
│   ├── art/                        # Vector minh họa game (ASSETS.md)
│   └── vendor/                     # Browser bundle PptxGenJS + giấy phép MIT
├── scripts/
│   ├── sync-office-vendor.mjs      # Tự đồng bộ PptxGenJS browser bundle khi install/build
│   ├── seed.mjs                    # Dữ liệu mẫu local (KHÔNG chạy trên production)
│   ├── check-rls.mjs               # Kiểm thử RLS nhiều tài khoản trên Supabase thật
│   └── check-auth-flows.cjs        # Kiểm thử offline các luồng Auth/OTP/OAuth/CAPTCHA
├── src/
│   ├── app/                        # Next.js App Router: (auth), (app), actions/, auth/callback, demo/, policies/
│   ├── components/                 # UI components: studio/, posts/, messages/, videos/, notifications/, friends/, profile/, auth/, layout/
│   └── lib/                        # supabase/, studio-*, auth-security.ts, media.ts, queries.ts, validation.ts
├── supabase/migrations/            # 001_init.sql, 002_privacy.sql, 20261224000300_security_fixes.sql
├── CONTRIBUTING.md                 # Quy trình làm việc nhóm, phân công ưu tiên & checklist PR
├── PROJECT_STATUS.md               # Nhật ký chi tiết trạng thái & kết quả kiểm thử từng đợt
└── netlify.toml                    # Cấu hình build Next.js 15 trên Netlify (Node 20)
```

---

## 6. Tài liệu cần đọc tiếp trước khi code
1. **[CONTRIBUTING.md](CONTRIBUTING.md)** — Quy tắc nhánh, checklist trước khi đẩy code và thứ tự ưu tiên việc cần làm tiếp.
2. **[docs/PROJECT_ROADMAP_AND_QA.md](docs/PROJECT_ROADMAP_AND_QA.md)** — Bảng quản lý thiếu sót 5 cột (`CORE-001` → `LEGAL-001`) và chuẩn QA 6 nhóm.
3. **[PROJECT_STATUS.md](PROJECT_STATUS.md)** — Nhật ký chi tiết phần nào đã kiểm thử thực tế, phần nào chưa chạy live.

---

## 7. Hạn chế đã biết & Lưu ý trước khi mở công khai
- **Upload trên Vercel / Netlify:** Đã chuyển toàn bộ ảnh/video bài viết, video ngắn, ảnh chat và avatar/ảnh bìa sang **tải thẳng từ trình duyệt lên Supabase Storage** (`src/lib/storage-upload.ts`), server action chỉ xác thực đường dẫn & lưu DB (không bị chặn bởi giới hạn ~4,5–6 MB của serverless function). Lưu ý: kiểm tra magic bytes thực hiện ở trình duyệt trước khi upload + Supabase Storage kiểm soát MIME/dung lượng bucket; nếu cần quét nội dung tệp phía server sẽ bổ sung bước xử lý sau tải lên ở Đợt 3.
- **Tin nhắn:** Đã bảo vệ bằng RLS và signed URL nhưng **chưa có mã hóa đầu cuối (E2EE)**; giao diện đã công khai rõ điều này.
- **Studio:** Lưu nháp cục bộ trình duyệt + JSON; chưa có lưu trữ đám mây đa thiết bị, cộng tác realtime hoặc nhập tệp `.pptx`/`.docx` có sẵn.
- **Pháp lý Việt Nam:** Các trang `/policies/*` hiện là bản dự thảo; trước khi mở công khai cần rà soát pháp lý (Nghị định 147/2024, Luật Bảo vệ dữ liệu cá nhân, xác thực số điện thoại, lưu nhật ký đăng nhập và quy định người dưới 16 tuổi).
