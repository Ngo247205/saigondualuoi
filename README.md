# saigondualuoi — SOCIAL • CREATIVE • PRODUCER • CONNECT

**Web Production (Vercel):** https://saigondualuoi.vercel.app  
**Mã nguồn (GitHub):** https://github.com/Ngo247205/saigondualuoi

**saigondualuoi** là nền tảng web tiếng Việt đa năng theo mô hình **Mạng xã hội + Studio PowerPoint/Word + Phòng Producer FL Studio & Tách Vocal + Giải trí**, xây dựng trên **Next.js 15 App Router**, **React 19**, **TypeScript**, **Tailwind CSS** và **Supabase** (PostgreSQL 17 + RLS + Auth + Storage + Realtime).

> **Trạng thái live (24/12/2026):** Đã triển khai chạy thật trên **https://saigondualuoi.vercel.app**, kết nối live Supabase (`22/22` bảng bật RLS, `8` bản migration `001` → `008`, `4` Storage bucket khóa MIME/dung lượng, `5` bảng Realtime), bật đăng nhập **Email + GitHub OAuth**, vượt qua **21/21 phép thử tấn công Red-Team RLS**, **19/19 Auth checks**, `typecheck`, `lint` (0 lỗi/0 cảnh báo), `next build` (30 route) và kiểm tra rò rỉ bundle (`email_leaks=0`, `studio_templates_chunk_leaks=0`). Xem chi tiết nhật ký tại [PROJECT_STATUS.md](PROJECT_STATUS.md).

---

**Bản cập nhật ngày 25/12/2026** bổ sung [tách giọng UVR](https://saigondualuoi.vercel.app/producer), [Bảo mật tài khoản](docs/SECURITY_SETUP.md) và quản lý phiên. Để thành viên đăng ký xác minh hai bước, cần áp dụng migration 009 trên Supabase sau khi phát hành web. Xem [nhật ký kiểm tra](PROJECT_STATUS.md).

## 1. Kiến trúc & Công nghệ

| Lớp | Công nghệ & Thư viện chính | Vai trò |
|---|---|---|
| **Framework** | Next.js 15.5.31 (App Router, Server Actions, Middleware), React 19.3, TypeScript 5.7 | Render SSR/RSC 30 route, bảo vệ phân quyền server-side. |
| **Giao diện & Chuyển động** | Tailwind CSS 3.4, Radix Dialog/Dropdown, `lucide-react`, `sonner`, `next-themes` (Sáng/Tối), [`motion.css`](src/app/motion.css) | Chuyển sắc hào quang theo từng mục lục, **Sân khấu Slide Cánh bướm 3D**, **Sóng Cực Quang Âm Nhạc 60fps** (`AnalyserNode`). |
| **Database & Bảo mật** | Supabase PostgreSQL 17 (`22` bảng bật RLS + column-level `GRANT` + rate limit trigger + **Admin 2FA AAL2**), Auth, Storage, Realtime | Phân quyền dữ liệu chặt chẽ, khóa tài khoản quản trị bằng TOTP 2FA cả ở DB lẫn App. |
| **Xác thực dữ liệu** | React Hook Form 7.93 + Zod 4.6 | Kiểm tra schema đầu vào ở cả client và server. |
| **Studio PowerPoint & Word** | `pptxgenjs` 4.0 (browser bundle tại `public/vendor/`) + `docx` 9.19 | Xuất tệp `.pptx` & `.docx` chỉnh sửa native (chữ tiếng Việt, hình khối, bảng, ảnh, speaker notes). |
| **Producer & Âm thanh** | Web Audio API (`AnalyserNode`, Chromagram DSP, Mid-Side + Sub-bass Vocal Splitter), Standard MIDI Format 1 (`.mid`), FL Studio 21+ `.pyscript`, Web MIDI API, 16-bit PCM `.wav` | Dò BPM & hợp âm kiểu Chordify, Piano Roll FL Studio, xuất `.mid`/`.pyscript`/Web MIDI Live và tách Vocal/Beat `.wav` hoàn toàn trên trình duyệt. |
| **Đồ họa 3D** | Three.js 0.187 | Đấu trường 3D (`/arena`) và khu mini-game (`/games`). |

---

## 2. Tính năng nổi bật hiện đang hoạt động

### A. Trải nghiệm “Khách dùng trước — Đăng nhập sau” (Guest-First)
- Truy cập **https://saigondualuoi.vercel.app** vào thẳng **Bảng tin công khai** (`/feed`), mở ngay **Thước phim** (`/videos`), **Studio Slide & Word** (`/studio`), **Phòng Producer FL Studio** (`/producer`), **Gói Slide Pro** (`/pricing`), **Âm nhạc** (`/music`), **Game** (`/games`) mà không ép đăng nhập trước.
- Khi cần đăng bài, tương tác, nhắn tin, lưu tài liệu đám mây hoặc vào vùng riêng tư (`/messages`, `/notifications`, `/friends`, `/saved`, `/settings`, `/admin`), hệ thống mới mời đăng nhập và quay lại đúng trang đang xem.

### B. Studio Tạo PowerPoint & Word + Gói **Slide Pro** (`/studio`, `/pricing`)
- **Tạo nhanh từ nội dung sẵn có:** Phân tích tiêu đề, đoạn văn, gạch đầu dòng, so sánh (`---`), quy trình, lộ trình và bảng (`|`) hoàn toàn cục bộ (không cần API AI, không tự bịa số liệu, không cắt mất nội dung).
- **64 mẫu thiết kế sẵn** (**44 PowerPoint** + **20 Word**, 10 chủ đề, 7 phong cách, 12 bảng màu, 8 kiểu thiết kế, 11 bố cục gồm bảng native `<a:tbl>` / `<w:tbl>`):
  - **40 mẫu Miễn phí** mở tự do cho cả khách và tài khoản miễn phí.
  - **24 mẫu Slide Pro độc quyền** được **khóa thật phía máy chủ** ([`src/lib/studio-pro.server.ts`](src/lib/studio-pro.server.ts), `server-only` + `getProTemplateProjectAction`) — không rò rỉ nội dung mẫu Pro vào JS bundle trình duyệt.
- **Sân khấu Slide Cánh bướm 3D** ([`butterfly-slide-stage.tsx`](src/components/studio/butterfly-slide-stage.tsx)): vòm hào quang đổi sắc theo từng slide, 2 cánh phụ 3D hai bên, chế độ Cánh bướm 3D / Lướt lụa ở cả `/pricing`, modal Xem trước và Trình chiếu toàn màn hình.
- **Lưu trữ đám mây (`studio_documents`):** Đồng bộ tài liệu Studio trên Supabase theo hạn mức gói có trigger chặn ở database (`Miễn phí`: 3 bài · `Slide Pro`: 50 bài · `Creator Plus`: 1.000 bài), kèm tự lưu `localStorage`, xuất/nhập JSON, Lịch sử phiên bản, Tìm & Thay thế, In/PDF.

### C. Phòng Producer FL Studio & Không gian Âm nhạc Cực Quang (`/producer`, `/music`)
- **Không gian kính Cực Quang đồng bộ toàn trang** ([`aurora-visualizer.tsx`](src/components/producer/aurora-visualizer.tsx), [`motion.css`](src/app/motion.css)): tông màu riêng biệt (Lam Ngọc – Thiên Thanh – San Hô Hoàng Hôn – Ánh Trăng), sóng cực quang 60fps phản ứng trực tiếp theo Web Audio `AnalyserNode`, toàn bộ khung công cụ phía dưới đều dùng nền kính mờ Cực Quang tự đổi sắc theo cao độ hợp âm đang chọn.
- **Chordify, Đàn Piano 3D Cực Quang & FL Studio Piano Roll (`/producer` — Tab 1):**
  - Tải nhạc/video cục bộ (`.mp3`, `.wav`, `.m4a`, `.ogg`, `.mp4`, `.webm`) để dò BPM & vòng hợp âm tự động, **Gõ nhịp BPM (Tap Tempo)**, hoặc chọn từ **6 mẫu Producer** (V-Pop Ballad, Lo-Fi Chillhop, Vinahouse/EDM, Future Bass, R&B Neo-Soul, Dark Trap).
  - **Trình phát tham chiếu hợp pháp** ngay cạnh Piano Roll: dán link **YouTube / Spotify / SoundCloud** để nghe tham chiếu chính chủ trong lúc bắt nhịp & vẽ hợp âm (không rip/tải lậu để bảo vệ bản quyền & an toàn nền tảng).
  - **FL Studio Piano Roll & Đàn Piano 3D phát sáng:** tia quét nhịp trực tiếp (live playhead beam), phím trắng/đen xếp lớp chân thực có tia sáng cực quang dâng lên từ phím, hạt nốt `♪`/`✦` bay bổng và chế độ **Đánh phím máy tính `A–K` như FL Studio**.
  - **3 đường tích hợp thẳng vào FL Studio:**
    1. **Xuất MIDI (`.mid`)** kéo thả vào Channel Rack / Piano Roll (kèm BPM + track Bass Root).
    2. **Xuất FL Studio 21+ Piano Roll Script (`.pyscript`)** vẽ nốt trực tiếp 1 chạm.
    3. **Nối Web MIDI Live** (qua cổng MIDI ảo `loopMIDI`) bắn nốt trực tiếp sang FL Studio.
- **Tách Vocal / Beat từ Video `.mp4` & Nhạc `.mp3/.wav` (`/producer` — Tab 2):**
  - **UVR** là lựa chọn mặc định. Mô hình [UVR-MDX-NET-Voc_FT](https://huggingface.co/aaatmy/uvr-mdx-net-onnx) của Anjok07 và aufr33 thuộc [Ultimate Vocal Remover](https://github.com/Anjok07/ultimatevocalremovergui) dùng kiến trúc MDX-Net của KUIELab. Trình duyệt tải khoảng 67 MB trọng số, ưu tiên WebGPU và chuyển sang WebAssembly trên CPU khi cần. Bật **Khử nhiễu hai lượt** để thử trung bình hai lần dự đoán với cực tính đảo ngược. Tùy bản phối, lượt thứ hai có thể làm mất chi tiết nhỏ.
  - **HTDemucs** dùng [mô hình HTDemucs](https://huggingface.co/timcsy/demucs-web-onnx) qua `demucs-web` và ONNX Runtime Web trên CPU, tải khoảng 180 MB. Cả hai mô hình đều xử lý trên máy trong Web Worker, kiểm tra SHA-256 và lưu vào Cache Storage nếu có đủ chỗ.
  - **Tách nhanh** dùng bộ lọc Mid-Side trên stereo, dễ lẫn nhạc cụ ở giữa. Có thể đổi phương pháp rồi tách lại cùng tệp. Hỗ trợ video MP4/WebM và nhạc MP3/WAV/M4A/OGG tùy trình duyệt. Mặc định nghe riêng Vocal. Hai dạng sóng có chung vị trí phát. Thanh trượt chỉ áp dụng cho nghe thử. Xuất WAV 44,1 kHz dạng 32-bit float để phối tiếp hoặc 16-bit PCM để tương thích với nhiều trình phát.
  - Khi cài đặt và trước khi build, `node scripts/sync-demucs.mjs` chép các tệp chạy vào `public/vendor/demucs/`. Nếu đã cài phụ thuộc với `--ignore-scripts`, chạy lệnh này trước khi mở trang. Dùng HTTPS hoặc localhost để hỗ trợ Web Crypto.
  - Có liên kết mở nhanh `vocalremover.org/vi/` cho tách AI ngoài; **không** nhúng `y2mate` hoặc công cụ rip MP3 từ YouTube/Spotify để giữ đúng pháp lý bản quyền và tránh rủi ro mã độc.

### D. Mạng xã hội, Chat Realtime & Thước phim (`/feed`, `/videos`, `/messages`, `/notifications`, `/friends`, `/profile/[username]`)
- **Bảng tin & Hồ sơ:** Đăng bài chữ/tối đa 4 ảnh/1 video (upload trực tiếp lên Supabase Storage + tự động **xóa sạch EXIF & tọa độ GPS ảnh** qua `<canvas>` trước khi gửi), sửa/xóa, đổi quyền riêng tư (`public` / `friends` / `private`), thích/lưu idempotent, bình luận chống spam 5 giây, `#hashtag`, kết bạn, chặn/bỏ chặn đồng bộ RLS.
- **Tin nhắn Realtime:** Chat 1-1 & nhóm, gửi ảnh riêng tư (`chat-media` + signed URL 1 giờ), tìm kiếm tin nhắn, trạng thái Đã gửi/Đã xem realtime (công khai rõ chưa bật E2EE).
- **Video ngắn:** Cuộn dọc snap-scroll, tự phát/dừng theo khung nhìn, tải MP4/WEBM ≤ 50 MB.

### E. Hỗ trợ 1 chạm & Trung tâm Quản trị (`/admin` — bắt buộc 2FA)
- **Nút nổi “Hỗ trợ ngay”** trên mọi trang ([`support-widget.tsx`](src/components/support/support-widget.tsx)): khách & thành viên gửi yêu cầu trực tiếp vào `support_tickets` (có CAPTCHA & rate limit DB), xem FAQ và nhận phản hồi từ quản trị viên.
- **Trung tâm quản trị `/admin`** ([`admin-dashboard.tsx`](src/components/admin/admin-dashboard.tsx), [`admin-mfa-gate.tsx`](src/components/admin/admin-mfa-gate.tsx)):
  - Ẩn hoàn toàn với tài khoản thường (`404`); tài khoản admin **bắt buộc xác minh 2 bước TOTP (`aal2`)** ở cả Next.js lẫn hàm `public.is_admin()` trong PostgreSQL.
  - Quản lý KPI tổng quan, duyệt yêu cầu nâng hạng Slide Pro (tự kích hoạt gói), hộp thư **Hỗ trợ khách hàng**, quản lý người dùng & đổi gói nhanh, chỉnh giá/hạn mức gói trực tiếp, xử lý báo cáo vi phạm và nhật ký kiểm tra bất biến `admin_audit_logs`.

---

## 3. Cài đặt & Chạy cho thành viên mới

### Yêu cầu
- **Node.js 20.9+** (đã kiểm thử với Node 24) và **npm** (trên Windows PowerShell dùng `npm.cmd` nếu gặp ExecutionPolicy).

### Chạy cục bộ kết nối Supabase
1. Clone dự án và cài gói:
   ```powershell
   git clone https://github.com/Ngo247205/saigondualuoi.git
   cd saigondualuoi
   npm.cmd install
   ```
2. Tạo `.env.local` từ `.env.example` (không commit `.env.local`):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000
   NEXT_PUBLIC_GITHUB_AUTH_ENABLED=true
   AUTH_CAPTCHA_REQUIRED=false
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=
   ```
3. Nếu khởi tạo project Supabase mới, chạy lần lượt **9 migration** trong [`supabase/migrations/`](supabase/migrations):
   1. `20261210000100_init.sql` — schema cốt lõi, RLS, Storage buckets, Realtime
   2. `20261210000200_privacy.sql` — cài đặt quyền riêng tư (`privacy_settings`)
   3. `20261224000300_security_fixes.sql` — vá RLS, column-level GRANT, ràng buộc `storage_path`
   4. `20261224000400_revoke_anon_functions.sql` — thu hồi quyền `EXECUTE` thừa trên hàm `SECURITY DEFINER`
   5. `20261224000500_oauth_profile_trigger.sql` — `handle_new_user()` hỗ trợ OAuth (GitHub/Google)
   6. `20261224000600_guest_premium_cloud_admin.sql` — đọc công khai cho khách, `subscription_plans`, `user_subscriptions`, `upgrade_requests`, `studio_documents`, `admin_audit_logs`
   7. `20261224000700_support_tickets.sql` — bảng hỗ trợ khách & thành viên
   8. `20261224000800_security_hardening_mfa_storage.sql` — ép `aal2` trong `is_admin()`, khóa cột `profiles.is_admin` khỏi `anon`, khóa MIME/size trên 4 bucket và rate limit trigger cho support/upgrade
   9. `20261225000900_account_mfa.sql` — áp dụng xác minh hai bước cho thành viên đã liên kết TOTP trên 22 bảng, Storage và các hàm truy cập dữ liệu. Với hệ thống đang chạy, xem [thứ tự phát hành](docs/SECURITY_SETUP.md) trước khi chạy.
4. Khởi động máy chủ phát triển:
   ```powershell
   npm.cmd run dev
   ```

---

## 4. Lệnh kiểm tra chất lượng

```powershell
npm.cmd run typecheck             # TypeScript (tsc --noEmit)
npm.cmd run lint                  # ESLint (0 lỗi, 0 cảnh báo)
npm.cmd run build                 # Production build và đồng bộ thư viện trình duyệt
npm.cmd run check:security        # 35 kiểm tra Auth, CAPTCHA và kiểm thử SQL cục bộ
npm.cmd run check:rls             # Kiểm thử RLS trên project thử (KHÔNG chạy seed trên prod)
```

---

## 5. Việc cần hoàn tất trước khi mở công khai / thu phí thương mại
1. **Bật Cloudflare Turnstile:** Điền `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, đổi `AUTH_CAPTCHA_REQUIRED=true` trên Vercel và bật Turnstile trong **Supabase → Auth → Attack Protection**.
2. **Bật 2FA đầy đủ:** Quét mã QR TOTP tại `/admin` cho tài khoản `@ngotien`, đồng thời bật 2FA cho GitHub, Vercel, Supabase và Gmail.
3. **Custom SMTP (Resend / Gmail App Password):** Để email xác nhận & quên mật khẩu hiển thị tên người gửi **`saigondualuoi`** bằng tiếng Việt và gửi được tới mọi email ngoài thành viên project.
4. **Sao lưu & Nâng cấp hạ tầng khi thương mại hóa:** Gói Supabase Free không auto-backup và tạm dừng sau 7 ngày không hoạt động (cần xuất backup định kỳ hoặc lên Pro); gói Vercel Hobby chỉ cho phi thương mại (lên Vercel Pro trước khi bán Slide Pro).
5. **Pháp lý Việt Nam:** Tham vấn luật sư trước khi mở công khai rộng rãi về Nghị định 147/2024, Luật 91/2025 (xác thực SĐT, người dưới 16 tuổi, đồng ý xử lý dữ liệu và chuyển dữ liệu ra nước ngoài tại vùng `eu-west-1`).

---

## 6. Tài liệu liên quan
- [PROJECT_STATUS.md](PROJECT_STATUS.md) — Nhật ký chi tiết từng đợt triển khai & bằng chứng kiểm thử.
- [CONTRIBUTING.md](CONTRIBUTING.md) — Quy trình làm việc nhóm, quy tắc git & checklist PR.
- [docs/PROJECT_ROADMAP_AND_QA.md](docs/PROJECT_ROADMAP_AND_QA.md) — Bảng quản lý thiếu sót 5 cột & lộ trình 10 giai đoạn.
- [docs/AUTH_PROVIDERS_SETUP.md](docs/AUTH_PROVIDERS_SETUP.md) & [docs/SECURITY_SETUP.md](docs/SECURITY_SETUP.md) — Hướng dẫn cấu hình Auth & bảo mật.
