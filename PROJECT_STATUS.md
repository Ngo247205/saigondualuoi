# PROJECT_STATUS — saigondualuoi (Đã chuyển hướng sang Academy CNTT)

> **Cập nhật định hướng chính thức (25/12/2026):** Dự án `saigondualuoi` đã chuyển sang nền tảng đào tạo CNTT **saigondualuoi Academy** (`/learn` làm trang chủ mặc định, giữ đúng 4 mục **Học tập · Slide & Word · Nhạc · Game**, tạm dừng toàn bộ luồng mạng xã hội/video/chat cũ mà không xóa dữ liệu DB/Studio/Admin). Xem báo cáo hiện trạng mới nhất tại [`docs/ACADEMY_STATUS.md`](docs/ACADEMY_STATUS.md). Phần bên dưới là lịch sử checkpoint cũ trước khi chuyển hướng.

## Cập nhật luồng tài khoản: email, SMS và OAuth

- Email: bổ sung `/confirm-email` gửi lại thư xác nhận, khôi phục email có resend/đổi email,
  khóa người nhận sau khi gửi và kiểm tra mã; sửa placeholder mật khẩu thành 12 ký tự.
- SMS: tách đăng ký / đăng nhập / khôi phục, server actions xác minh OTP với Supabase,
  gửi lại mã và đổi số; login/recovery không tự tạo tài khoản mới.
- OAuth: Google/GitHub qua server và callback PKCE; WeChat qua điểm kết nối custom provider
  tới broker OAuth/OIDC, chưa có tích hợp WeChat trực tiếp hoặc broker được cấu hình.
- Provider chưa bật bị chặn ở UI và server. .env placeholder không được coi là kết nối thật.
- Kiểm tra đã chạy: typecheck/lint/build PASS; 19 kiểm tra offline với Supabase mock;
  Playwright 390×844 trên login/register/forgot-password/confirm-email: 200, không tràn ngang,
  không pageerror, chuyển tab SMS được, provider thiếu cấu hình hiển thị disabled đúng.
- Chưa có `.env.local`, SMTP, SMS hay OAuth credentials; chưa gửi mã hoặc đăng nhập thật.
  SMS recovery chỉ dùng được số đã gắn/xác minh; UI liên kết số vào tài khoản email chưa có.
- Hướng dẫn và checklist live: `docs/AUTH_PROVIDERS_SETUP.md`.

Cập nhật: 2026-12-10

## Bổ sung: hồ sơ xem thử cục bộ

- Có `/demo/feed` và nút **Vào tài khoản demo** trên `/login` khi chạy development,
  chưa cấu hình Supabase. Hồ sơ mặc định: **Bro Vibe / @bro_vibe**, không cần mật khẩu.
- Tái sử dụng AppShell hiện có; các liên kết trong demo dẫn về `/demo/*`.
- Có bảng tin mẫu, đăng/xóa bài văn bản, thích, bình luận, lưu bài, hồ sơ/chỉnh sửa,
  bạn bè mẫu, thông báo mẫu, chat cục bộ và mở video từ máy.
- Dữ liệu riêng trong localStorage, không dùng Supabase hoặc gửi tin đến người thật.
  Nút Đặt lại khôi phục mẫu. Demo không cấp phiên đăng nhập vào route thật.
- Gate phía server: chỉ development và chưa cấu hình Supabase; production trả 404.
- Kiểm tra sau thay đổi: `npm.cmd run typecheck` và `npm.cmd run lint` đều pass.
- Playwright: đăng bài/thích/bình luận/lưu bài, dữ liệu giữ sau reload, gửi tin thử
  theo từng hội thoại, chỉnh sửa hồ sơ, đường dẫn vào demo từ login, sáng/tối đều pass.
  Tám trang demo ở 390×844 không tràn ngang; không có lỗi JavaScript trong các luồng đã chạy.
- Demo không thay thế việc chạy migration, seed, `check:rls` và kiểm thử Supabase thật.

## 1. Trạng thái tổng quan

**MVP đã triển khai đầy đủ mã nguồn cho phạm vi A–E.** Ứng dụng build thành công và chạy được
giao diện. **Chưa thể xác minh với Supabase thật** vì môi trường bàn giao không có
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` và `SUPABASE_SERVICE_ROLE_KEY`.

Khi thiếu cấu hình, ứng dụng hiển thị `/setup` và các trang auth vẫn mở được, không crash.

## 2. Đã hoàn thành theo phạm vi

### A. Nền tảng, database, đăng nhập — HOÀN THÀNH
- [x] Next.js 15 App Router + TypeScript + Tailwind + component kiểu shadcn/ui.
- [x] Theme sáng/tối, shell desktop (sidebar/center/right rail) và mobile (bottom nav 5 mục).
- [x] Migration đầy đủ 14 bảng + index, FK, unique constraint.
- [x] RLS cho mọi bảng, storage policy cho 4 bucket, realtime publication.
- [x] Auth: đăng ký, đăng nhập, đăng xuất, quên mật khẩu, đặt lại mật khẩu, callback.
- [x] Middleware bảo vệ route; trigger tạo profile khi đăng ký.
- [x] Trang `/setup` + `ConfigNotice` khi chưa có Supabase.

### B. Hồ sơ, bảng tin, bạn bè — HOÀN THÀNH
- [x] Hồ sơ username duy nhất, tên, avatar, cover, bio; chỉ sửa hồ sơ của mình.
- [x] Trang cá nhân, bài viết của người khác, nút nhắn tin/chặn/báo cáo.
- [x] Composer văn bản + tối đa 4 ảnh hoặc 1 video; visibility 3 mức.
- [x] Feed phân trang tải tiếp; like/unlike, bookmark, comment, xóa comment của mình.
- [x] Sửa/xóa bài của mình; trang chi tiết; sao chép liên kết; trang bài đã lưu.
- [x] Tìm người dùng, gửi/hủy/chấp nhận/từ chối lời mời, hủy kết bạn, danh sách bạn bè.
- [x] Chặn/bỏ chặn, chặn tương tác trực tiếp.
- [x] Báo cáo bài viết/tài khoản; trang `/admin/reports` cho admin.
- [x] RLS quyền riêng tư + signed URL media private.

### C. Tin nhắn realtime — HOÀN THÀNH
- [x] Danh sách cuộc trò chuyện + tin gần nhất + số chưa đọc (RPC security definer).
- [x] Chat cá nhân/nhóm, gửi văn bản/ảnh.
- [x] Realtime `messages` + `message_reads`; trạng thái Đã gửi/Đã đọc/Đã xem.
- [x] Tải tin nhắn cũ theo trang; mark read; chống trùng direct conversation.
- [x] Tạo nhóm từ bạn bè; RLS thành viên; storage `chat-media` private.

### D. Video ngắn, thông báo — HOÀN THÀNH
- [x] Video feed snap-scroll, autoplay muted, dừng ngoài màn hình, play/pause.
- [x] Like/comment/share/lưu/tác giả; đăng video + mô tả + visibility.
- [x] Giới hạn 50MB, 90s, MP4/WEBM; kiểm tra magic bytes + MIME + size ở server.
- [x] Sắp xếp theo mới nhất, không giả lập AI.
- [x] Thông báo 4 loại, dedupe, không self-notify, đã đọc/tất cả đã đọc.
- [x] Rate limit database cho post/comment/like/message/friend request/report/conversation.

### E. Kiểm tra, hoàn thiện — HOÀN THÀNH PHẦN CHẠY ĐƯỢC, CÒN PHẦN SUPABASE
- [x] `npm run typecheck` pass.
- [x] `npm run lint` pass (0 error).
- [x] `npm run build` pass.
- [x] Kiểm tra route chạy dev/production không có Supabase (setup/auth).
- [x] Kiểm tra responsive auth/setup bằng Playwright + dark mode + security headers.
- [x] README tiếng Việt, `.env.example`, seed riêng, script `check:rls`.
- [ ] Chạy migration/seed trên Supabase thật.
- [ ] Chạy `npm run check:rls` với 2 tài khoản thật.
- [ ] Kiểm tra realtime/storage/realtime media với dữ liệu thật.
- [ ] Kiểm thử responsive trên UI đã đăng nhập (sidebar, bottom nav, feed, chat, video).

## 3. Kết quả lệnh đã chạy (bằng chứng)

| Lệnh | Kết quả |
|---|---|
| `npm.cmd install` | 412 packages |
| `npm.cmd run typecheck` | Pass, 0 lỗi |
| `npm.cmd run lint` | Pass, 0 lỗi |
| `npm.cmd run build` | Pass, 20 route, middleware 96.4 kB |
| Playwright 1440×900 / 390×844 | `/login`, `/setup` không tràn ngang; dark mode hoạt động |
| HTTP headers | X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy có mặt |

Ghi chú: `npm` bị chặn bởi ExecutionPolicy trong PowerShell của máy; đã dùng `npm.cmd`.
Không có git/docker trong môi trường nên không khởi tạo repo hay Supabase local.

## 4. Việc cần làm để nghiệm thu đầy đủ

1. Tạo Supabase project, điền `.env.local`.
2. Chạy `supabase/migrations/20261210000100_init.sql`.
3. Cấu hình Auth URL + tắt confirm email cho demo.
4. `npm run seed`.
5. `npm run dev`, đăng nhập 2 tài khoản, kiểm tra các luồng.
6. `npm run check:rls` và xác nhận tất cả PASS.
7. Kiểm tra realtime chat bằng 2 cửa sổ, upload avatar/bài/video/chat image.
8. Kiểm tra mobile < 768px và desktop ≥ 1280px.
9. Nếu deploy: đổi Site URL, redirect URL, xóa tài khoản demo, bật confirm email/SMTP.

## 5. Quyết định kỹ thuật / giả định

- Dùng Supabase cloud làm backend; không có Docker nên không chạy local stack.
- Media private dùng signed URL 1 giờ thay vì public bucket để giữ quyền riêng tư.
- Không thêm thư viện UI nặng; chỉ Radix Dialog/Dropdown + component tự viết theo phong cách shadcn.
- Username lưu chữ thường, unique theo `lower(username)`, regex `[a-z0-9_]{3,24}`.
- Quyền riêng tư bài áp dụng cả storage qua tên thư mục là `post_id`.
- Chat media áp dụng thành viên qua thư mục `conversation_id`.
- Thông báo tạo bằng trigger security definer, client không có policy INSERT.
- Báo cáo chỉ admin đọc; chưa có công cụ xử lý trạng thái (MVP).
- Rate limit theo cửa sổ giờ, lưu bảng `rate_limits`, gọi từ trigger.
- Không dùng service role trong runtime app; chỉ `scripts/seed.mjs` và `scripts/check-rls.mjs`.

## 6. Hạn chế đã biết

- Chưa xác minh runtime với Supabase thật (quan trọng nhất).
- Video không transcode/thumbnail; duration chỉ kiểm tra client; signed URL hết hạn 1h.
- Group chat chưa thêm/xóa thành viên, đổi tên, rời nhóm.
- Chưa sửa/xóa tin nhắn; chưa có tệp ngoài ảnh.
- Notification badge không realtime; cập nhật khi điều hướng.
- Chưa có admin xử lý báo cáo, chỉ xem.
- Chưa có E2E/unit test tự động.
- Ảnh/video không nén.

## 7. Ghi chú tiếp tục phiên sau

- Đọc `README.md` mục 5 để cấu hình Supabase.
- Nếu build lại: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`.
- Nếu sửa SQL: chỉnh `supabase/migrations/20261210000100_init.sql`; dự án mới nên chạy lại từ đầu
  thay vì patch rời.
- Khi có credentials, ưu tiên chạy seed + `check:rls` trước khi kiểm tra UI.

## Cập nhật giao diện, đăng nhập, quyền riêng tư và giải trí
- Bỏ thông báo cấu hình kỹ thuật khỏi auth và thay ConfigNotice bằng thông điệp cho khách.
- AuthMethods: email, Google OAuth và SMS OTP; provider khóa mặc định, cần cấu hình thực.
- Thêm migration 002: privacy_settings với RLS owner-only và trigger enforce tin nhắn riêng.
- Bài mới lấy quyền mặc định từ privacy_settings; trang quyền riêng tư báo rõ khi chưa migration.
- Nhạc cục bộ + giai điệu Web Audio; game X/O và lật thẻ; có route thật và demo riêng.
- Điều hướng mới có trên desktop và dải khám phá điện thoại.
- Typecheck/lint pass; Playwright mobile auth/music/games/privacy không tràn ngang,
  X/O thắng đúng, lật thẻ mở được, giai điệu phát/dừng, lưu quyền demo sau reload đều pass.
- Chưa kiểm thử live Google/SMS, migration/RLS mới vì thiếu Supabase; không tuyên bố đã làm.

## Thiết kế mới bám ảnh tham chiếu (10/12/2026)
- Thay AppShell bằng topbar + sidebar màu + menu tài khoản nhiều nhóm, mở bằng avatar.
- Auth dùng ảnh ghép và ảnh nhân vật local; thư viện game 4 trò và thư viện nhạc có bìa,
  tìm kiếm/lưu/yêu thích và thanh player cố định. Asset provenance: public/art/ASSETS.md.
- Điều khoản, privacy và tiêu chuẩn cộng đồng có route riêng; nội dung đánh dấu dự thảo.
- Kiểm tra đồng ý điều khoản ở registerSchema và registerAction (email signup).
- Playwright: 7 route ở 390px không overflow; menu, ngôn ngữ, dark mode pass;
  playback tiến thời gian, pause/next/favorites pass; XO, quick math, catch stars,
  lưu game pass; không có pageerror ở các luồng kiểm tra.
- Các giới hạn Supabase thật, Google/SMS và quyền riêng tư backend vẫn còn như trên.

Kiểm tra cuối lượt thiết kế: typecheck PASS, lint PASS (0 cảnh báo), production build PASS. Kiểm tra schema chấp thuận điều khoản: từ chối false, chấp nhận true. Chưa xác minh auth/SMS/Google/Supabase live vì thiếu cấu hình.

## Ưu tiên mới nhất: saigondualuoi / cài đặt / nhạc liên kết / mua sắm
- Đổi tên hiển thị, metadata, brand/icon và package name thành saigondualuoi.
- Bỏ 2 tệp ảnh raster AI, thay ảnh giao diện bằng ảnh chụp có sẵn lưu local.
- SettingsCenter riêng: sidebar nhóm cài đặt, tìm kiếm, common cards, block list,
  theme, policy/cookie links. Demo block đã kiểm tra chặn gửi tin cục bộ.
- Thay MusicLibrary bằng link search và iframe chính thức, parseMusicLink kiểm tra HTTPS,
  host/path allowlist; không còn synth/AI album, không tải iframe khi mới vào.
- Shop mới: 5 ảnh sản phẩm mẫu, lọc/search/sort/detail và cart localStorage.
  Chưa có giao dịch, đơn hàng hoặc người bán thật. Game mở rộng tạm hoãn, có link Y8.
- Typecheck/lint pass; Playwright 390px 5 trang mới không overflow, cart persistence,
  settings search, blocking và Spotify iframe source pass. Music URL allowlist unit check pass.
- Auth/Supabase và thực thi quyền backend vẫn chưa kiểm thử live vì chưa có credentials.

Build cuối bản saigondualuoi: PASS; lint/typecheck PASS. Chưa kiểm thử live Supabase, SMS/Google hoặc phát đủ bài qua tài khoản nhạc bên thứ ba. Đã xác nhận render iframe và liên kết nguồn, không khẳng định quyền phát toàn bộ nội dung.

## 17/12/2026 — Bảo mật, khôi phục và MOBA (kết quả thực tế)

- Thêm Turnstile vào login/signup/email recovery/phone OTP, captchaToken chuyển đến
  Supabase Auth để xác minh. Production server action yêu cầu CAPTCHA; cần bật provider
  ở Supabase để chống gọi Auth API trực tiếp. Không có site key/SMTP/Supabase trong môi trường.
- Giới hạn thử per-process theo danh tính băm, TTL và giới hạn kích thước; không thay thế
  shared limiter hoặc rate limit của Supabase khi scale nhiều instance.
- Email recovery: thư + nhập mã recovery, cooldown, xác minh type recovery; mật khẩu 12–72;
  signout global thu hồi refresh sessions. Chưa MFA/thiết bị lạ/backup recovery codes.
- Redirect khôi phục dùng SITE_URL cố định và safe path; CSP tối thiểu bổ sung.
- Cấu hình và giới hạn: docs/SECURITY_SETUP.md. Chưa gửi mã, thử CAPTCHA thật hoặc kiểm thử
  Supabase/RLS live; chưa pentest toàn hệ thống và chưa đủ bằng chứng để tuyên bố an toàn.
- Audit phát hiện Zod/PostCSS: cập nhật Zod 4.6.7, resolver/RHF tương thích,
  Next/eslint-config-next 15.5.31 và override PostCSS của Next >=8.5.35.
  Sau cài đặt npm audit báo 0 vulnerabilities. Đây là kết quả database cảnh báo đã biết.
- MOBA riêng Đấu trường Bến Sông: /demo/arena và /arena (yêu cầu auth), ba nhân vật,
  bot, minions, trụ/core, hồi sinh, kỹ năng cooldown, keyboard/touch, pause/restart.
  2D một lane cục bộ, không tương đương đồ họa/tính năng 99% Liên Quân hay online 5v5.
- Theo người dùng: ưu tiên MOBA sau bảo mật; TikTok/video mở rộng để sau, phần video cũ giữ nguyên.
- Người dùng yêu cầu tài chính tiền thật nhưng trả lời chưa có nhà cung cấp/API;
  chưa kết nối ngân hàng/broker, không làm form chuyển tiền/đặt lệnh giả hoặc dùng tiền thật.
- Kiểm tra: production build PASS, auth path/rate gate/CAPTCHA requirement checks PASS,
  password & terms schema sau nâng cấp PASS; game controls/hero/mobile/pause PASS;
  Playwright fake-clock trận 30s có chiến đấu, pause giữ nguyên canvas PASS; feed sau nâng cấp PASS.

## 17/12/2026 — Ưu tiên mới: điều khiển MOBA thực và đồ họa 3D
- Refactor thành src/lib/moba-engine.ts, src/lib/moba-scene.ts và moba-arena.tsx.
- Three.js scene nguyên bản low-poly, bóng, camera theo tướng; joystick/attack/skill bên phải,
  kéo hướng/hủy chiêu, minimap, recall/heal, nâng sát thương bằng vàng trong trận.
- Cấu hình chất lượng low/medium/high, bóng và FPS 30/60; đổi config giữ trận đang chơi.
- Không ảnh AI/tài nguyên game gốc. Vẫn một lane với bot cục bộ, chưa online 5v5/3 lane,
  chưa kho skin/âm thanh/va chạm môi trường hoàn chỉnh hoặc chất lượng đồ họa sản phẩm thương mại.
- Typecheck và lint PASS. Playwright keyboard/joystick movement, drag cast/cooldown,
  đổi quality/resume PASS; CDP mô phỏng cảm ứng 2 ngón di chuyển+đánh, skill touch,
  portrait không overflow PASS. Unit engine manual attack/core protection/cooldown PASS.
- Cần WebGL2/hardware acceleration; có thông báo lỗi nếu không mở được context.

Build cuối bản MOBA 3D PASS; typecheck/lint PASS; npm audit --omit=dev báo 0 vulnerabilities. Tham chiếu controls đã duyệt qua web; không khẳng định bản đồ/đồ họa tương đương Liên Quân. Cần kiểm thử trên thiết bị thật ngoài mô phỏng cảm ứng Chromium.

## CHECKPOINT — Studio tạo slide & Word (lượt người dùng yêu cầu báo cáo)

### Đã triển khai
- src/lib/studio-model.ts: 26 mẫu (18 slides, 8 Word), 9 chủ đề, 8 bảng màu,
  schema Zod giới hạn 30 trang; chặn ký tự XML không hợp lệ, ID trùng, ảnh quá lớn.
- src/lib/studio-layout.ts + components/studio/slide-preview.tsx: một scene dùng cho SVG
  xem trước và PPTX native elements; 7 bố cục và cảnh báo nội dung quá dài.
- DocumentStudio: gallery lọc/search, sửa trang, thêm/duplicate/delete/reorder, upload ảnh,
  đổi layout/font/theme, notes, trình chiếu, autosave localStorage, import/export JSON.
- studio-export.ts: PowerPoint và Word export trên trình duyệt, chữ/native shapes chỉnh sửa được.
- PptxGenJS browser bundle public/vendor dùng loader (không import runtime Node fs trên client).
  scripts/sync-office-vendor.mjs chạy postinstall/prebuild. License MIT đi kèm.
- App menu Tạo slide & Word, route /studio có auth và /demo/studio không cần login khi development.
- Bổ sung studio.css; pptxgenjs 4.0.0, docx 9.19.0 và override image-size >=2.4.0.
  Sau override npm install báo 0 vulnerabilities (chưa audit cuối lượt).

### Kiểm tra đã chạy
- Browser đã tải thành công cả 26 mẫu (18 pptx + 8 docx) vào .playwright-mcp/studio-presets.
- Tệp studio-test.pptx/docx: ZIP/XML hợp lệ; PPTX 5 slide, text tiếng Việt native;
  DOCX đoạn văn chỉnh sửa được. vp.pptx_kiem PASS.
- Test mobile đã đi qua: lọc Word (8 mẫu), search CV, sửa title/body,
  add/duplicate/reorder/delete, theme/font, image upload, xuất Word có ảnh.
- Test mobile dừng ở locator Trình chiếu có 2 nút cùng tên; đây là lỗi selector test,
  chưa có bằng chứng lỗi ứng dụng. Sửa dùng .first() hoặc getByLabel('Trình chiếu').
- Typecheck đã pass trước chỉnh sửa schema/loader mới nhất; lint có lỗi biến `module`
  và đã đổi thành `exporter`, chưa chạy lại lint cuối. Chưa production build cuối.
- Renderer DOCX bundled thất bại vì không có LibreOffice soffice.exe. Không khẳng định
  đã render Word/PowerPoint thực tế. Đã xem SVG/browser screenshots.

### Việc tiếp theo, không làm lại từ đầu
1. Chạy typecheck/lint/build; sửa nếu lỗi.
2. Tiếp tục test trình chiếu (chọn nút đầu), draft persistence/import và image PPTX export.
3. Đọc ZIP/XML của tất cả mẫu và image exports, kiểm notes/images/slide count.
4. Nếu có renderer Office phù hợp thì render để kiểm layout thật; nếu không ghi rõ giới hạn.
5. Cập nhật README mô tả Studio; mở /demo/studio cho người dùng.

### Phạm vi hiện tại
- Công cụ biên tập từ mẫu, chưa có AI viết nội dung; ảnh do khách chọn từ thiết bị.
- Lưu nháp một dự án trên trình duyệt; chưa cloud sync, cộng tác hoặc đọc PPTX/DOCX có sẵn.
- Không thay đổi các phần MOBA, tài chính hay Auth trong lượt Studio.

Cập nhật cuối checkpoint: typecheck PASS và lint PASS (0 lỗi/cảnh báo) sau các chỉnh sửa mới nhất. Production build và các bước kiểm thử còn lại phía trên chưa chạy.


## 23/12/2026 — Hoàn thiện & Nâng cấp saigondualuoi Studio (Tạo slide & Word)

### Đã triển khai
- `src/lib/studio-model.ts`: Mở rộng lên 12 bảng màu, 8 phong cách thiết kế (`minimal`, `split`, `editorial`, `bold`, `modern`, `creative`, `executive`, `visual`), 5 phông chữ, 10 bố cục (`cover`, `toc`, `bullets`, `columns`, `comparison`, `process`, `timeline`, `quote`, `image`, `closing`), danh mục 6 ảnh mẫu cục bộ từ `public/photos/` (nguồn/giấy phép tại `public/photos/SOURCES.md`), schema Zod giữ tương thích ngược với bản nháp cũ và hàm `applyTemplateDesignKeepingContent`.
- `src/lib/studio-layout.ts` & `src/components/studio/slide-preview.tsx`: Dùng chung một mô hình scene cho SVG xem trước và xuất PPTX native; hỗ trợ hình chữ nhật bo góc, viền, căn lề văn bản, phân tích 2 vế So sánh (`parseComparisonSides`), phát hiện tràn khung và `validateProjectScenes`.
- `src/lib/studio-templates.ts`: Mở rộng từ 26 lên **64 mẫu** (44 mẫu PowerPoint + 20 mẫu Word) phủ 10 nhóm chủ đề và 7 phong cách, không dùng số liệu/đánh giá giả hay ảnh AI.
- `src/lib/studio-generator.ts`: Bộ phân tích nội dung tiếng Việt chạy hoàn toàn cục bộ (không cần API AI, không gắn nhãn AI): tách tiêu đề/đoạn văn/bullet/so sánh `---`/quy trình/lộ trình, chọn bố cục đa dạng, tự chia trang không ép chữ nhỏ và không mất nội dung, chế độ đề cương khi chỉ có chủ đề, xử lý xung đột giới hạn số trang và hàm `splitOverflowingSlide` cho trình chỉnh sửa.
- `src/lib/studio-export.ts`: Xuất `.pptx` (chữ native `vi-VN`, hình khối `rect`/`roundRect`/`ellipse`, ảnh tải lên + `/photos/`, speaker notes) và `.docx` (Heading 1/2, danh sách, quy trình đánh số, blockquote, ảnh giữ tỷ lệ, không đưa speaker notes vào nội dung chính), tên tệp an toàn.
- `src/components/studio/studio-quick-create.tsx`, `src/components/studio/document-studio.tsx`, `src/app/studio.css`: Khu Tạo nhanh nổi bật đầu Studio, thư viện 64 mẫu kèm bộ lọc + modal Xem trước từng trang, trình chỉnh sửa đầy đủ với hộp thoại xác nhận khi ghi đè/xóa, nút tự tách slide tràn, đổi phong cách giữ nguyên nội dung, cảnh báo đầy `localStorage`, trình chiếu chuột/phím/vuốt và giao diện responsive desktop/mobile sáng/tối.

### Kết quả kiểm thử thực tế
- Kiểm tra tự động 64 mẫu + bộ phân tích nội dung (`verify-studio.ts`): **PASS** (64/64 mẫu hợp lệ schema, 0 cảnh báo tràn chữ trên toàn bộ 64 mẫu, phủ 10/10 nhóm chủ đề, 7/7 phong cách, 10/10 bố cục; kiểm tra hồi quy không mất dòng cuối trước tiêu đề đánh số PASS).
- Playwright Chromium E2E trên `http://127.0.0.1:3000/demo/studio` (`e2e_studio.py`): **39/39 PASS, 0 lỗi console, 0 pageerror**:
  - Quick Create: rỗng, chỉ có chủ đề → tạo đề cương, nội dung dài vượt giới hạn trang → tăng trang giữ đủ nội dung.
  - Gallery 64 mẫu, lọc chủ đề, modal Xem trước chuyển slide.
  - Editor: thêm/nhân đôi/sắp xếp/xóa có xác nhận, đổi phong cách giữ nguyên 100% nội dung, upload ảnh PNG + chặn tệp sai định dạng, thêm speaker notes.
  - Presentation mode: mở bằng nút `Trình chiếu`, phím mũi tên & `Esc`.
  - Lưu nháp `localStorage`, tải lại trang khôi phục đầy đủ, mô phỏng `QuotaExceededError` hiện banner cảnh báo rõ, xuất và nhập lại JSON.
  - Xuất thật `.pptx` và `.docx` (cả bài tạo từ nội dung có ảnh tải lên và mẫu nhiều ảnh `/photos/`): kiểm ZIP/XML hợp lệ, đúng số slide, chữ tiếng Việt native chỉnh sửa được, có ảnh nhúng trong `ppt/media/` và `word/media/`, speaker notes có trong `ppt/notesSlides/` và **không** xuất hiện trong `word/document.xml`.
  - Mobile `390×844` (Gallery/Quick Create, Editor, Presentation): 0 tràn ngang; Dark mode hoạt động tốt.
- Render kiểm tra trực quan bằng Office thật:
  - **Microsoft PowerPoint (Office16 COM)**: Đã render trực tiếp 12 slide PNG (6 slide bài tạo từ nội dung + 6 slide mẫu nhiều ảnh), kiểm tra bằng mắt: chữ tiếng Việt sắc nét, thẻ quy trình/lộ trình/ảnh/bìa cân đối, không bị tràn khung. Đã phát hiện và sửa 1 lỗi biên tách dòng trước tiêu đề đánh số qua lần kiểm tra này, sau đó chạy lại toàn bộ kiểm thử PASS.
  - **Microsoft Word / LibreOffice**: Máy không có `soffice.exe` và Word COM bị treo khi mở ở chế độ nền (nhiều khả năng chờ hộp thoại đầu tiên của Office), nên **chưa render hình ảnh trực quan từ Word**; `.docx` mới xác minh qua cấu trúc ZIP/XML, nội dung tiếng Việt và media nhúng.
- Kiểm tra mã nguồn & bảo mật: `npm.cmd audit --omit=dev` báo **0 vulnerabilities**; không thêm dependency mới; `typecheck`, `lint` và `next build` production được chạy nghiệm thu cuối lượt.

### Hạn chế còn lại
- Chưa có đồng bộ đám mây, cộng tác nhiều người hoặc nhập tệp `.pptx`/`.docx` có sẵn.
- Chưa render hình ảnh trực quan tệp `.docx` bằng Microsoft Word/LibreOffice.
- Các phần Auth/Supabase/MOBA giữ nguyên ngoài phạm vi lượt này.


## 23/12/2026 (Lượt 2) — Kiểm toán toàn nền tảng, Bảng thiếu sót 5 cột, Gia cố Mạng xã hội & Nâng cấp Văn phòng Studio

### Đã triển khai
- **Tài liệu chuẩn hóa & lộ trình:** Tạo `docs/PROJECT_ROADMAP_AND_QA.md` gồm đánh giá hiện trạng thực tế 8 nhóm A–H, bảng quản lý thiếu sót 5 cột (`CORE-001`..`LEGAL-001`), chuẩn QA 6 nhóm và lộ trình 10 giai đoạn cho mô hình `saigondualuoi — SOCIAL • CREATIVE • CONNECT`.
- **Gia cố nền tảng & Mạng xã hội (`CORE-002`, `FEED-001`, `FEED-002`, `CHAT-001`, `NOTIF-001`):**
  - `src/app/error.tsx` & `src/app/(app)/error.tsx`: bỏ hướng dẫn kỹ thuật/Supabase khỏi trang lỗi khách hàng.
  - `src/app/actions/posts.ts`: xử lý idempotent cho `toggleLikeAction`/`toggleBookmarkAction` (chống lỗi trùng `23505` khi bấm liên tục) và chặn gửi trùng bình luận trong 5 giây ở server.
  - `src/components/posts/post-content.tsx`, `post-card.tsx`, `post-composer.tsx`, `comments-section.tsx`: hiển thị `#hashtag` và liên kết `https://` an toàn (không dùng `dangerouslySetInnerHTML`), khóa double-submit và bắt lỗi mất mạng/ngoại tuyến.
  - `src/components/messages/chat-room.tsx`: thêm tìm kiếm tin nhắn trong hội thoại, chống gửi trùng, bắt lỗi mạng và công khai rõ chưa áp dụng mã hóa đầu cuối (E2EE).
  - `src/app/actions/notifications.ts` & `src/components/notifications/notification-list.tsx`: thêm bộ lọc (`Tất cả`, `Chưa đọc`, `Kết bạn`, `Tương tác`) và xóa thông báo theo chủ sở hữu.
  - `src/components/demo/demo-workspace.tsx`: đồng bộ tìm kiếm & lọc hashtag bảng tin, ghim/sửa/xóa bài có xác nhận, tìm kiếm tin nhắn + ghi chú bảo mật, lọc & xóa thông báo trên `/demo/*`.
- **Nâng cấp Studio văn phòng (`STUDIO-001`):**
  - Thêm bố cục thứ 11 **Bảng dữ liệu (`table`)** trong `studio-model.ts`, `studio-layout.ts`, `slide-preview.tsx`, `studio-generator.ts` (tự nhận diện bảng ngăn bằng `|`) và `studio-export.ts` (xuất bảng native `<a:tbl>` chỉnh sửa được trong PowerPoint và `<w:tbl>` chỉnh sửa được trong Word).
  - Thêm **ẩn/hiện trang** (tự bỏ qua khi trình chiếu và khi xuất PPTX/DOCX), **kéo thả sắp xếp trang**, **Tìm kiếm & Thay thế** toàn tài liệu, **Lịch sử phiên bản cục bộ** (tối đa 8 mốc + khôi phục có xác nhận) và **In / Lưu PDF** với CSS `@media print`.

### Kết quả kiểm thử thực tế
- `verify-studio.ts`: **PASS** (64/64 mẫu hợp lệ, 0 tràn chữ).
- `e2e_platform.py` (Playwright Chromium): **27/27 PASS, 0 lỗi console, 0 pageerror** trên `/demo/feed`, `/demo/messages`, `/demo/notifications`, `/demo/studio` (bao gồm mobile `390×844` 0 tràn ngang, bảng native `<a:tbl>` trong `.pptx` và `<w:tbl>` trong `.docx`, bỏ qua slide ẩn khi trình chiếu & xuất, Tìm & Thay thế, Lịch sử phiên bản).
- Render kiểm chứng **Microsoft PowerPoint (Office16)**: **PASS** — đã render ảnh slide bảng native (`table-verified.pptx`) và kiểm tra trực quan.
- Nghiệm thu cuối lượt: `typecheck` PASS, `lint` PASS, `next build` production PASS.


## 24/12/2026 — Đợt 1: Vá lỗi bảo mật Database/RLS (Migration 003) & Auth

### Đã triển khai
- **`supabase/migrations/20261224000300_security_fixes.sql`** (chạy sau 001 và 002 trên Supabase SQL Editor):
  1. `posts_select`: cho `author_id = auth.uid()` đọc trực tiếp bài của mình để không chặn `INSERT ... RETURNING id`.
  2. Thu hồi quyền `PUBLIC`/`anon` và giới hạn người trong cuộc (`auth.uid()`) cho các hàm phụ trợ `are_friends`, `blocked_between`, `is_admin`, `can_view_post`, `is_conversation_member`, `can_send_message`.
  3. `blocks_select`: chỉ cho `blocker_id = auth.uid()` đọc (không lộ ai đã chặn mình).
  4. Bổ sung policy `DELETE` và `GRANT DELETE` trên `notifications` cho chủ thông báo; cập nhật `deleteNotificationAction` xác nhận số dòng xóa thực tế.
  5. Chuyển sang phân quyền ghi theo từng cột (`column-level GRANT`) trên toàn bộ bảng nghiệp vụ để chặn client tự đặt `created_at`, `updated_at`, `status` báo cáo hoặc `is_admin`; bỏ `updated_at` do client gửi trong `posts.ts`, `friends.ts`, `profile.ts` (để trigger DB tự gán).
  6. Ràng buộc `post_media.storage_path` khớp `post_id` (và `messages.image_path` khớp `conversation_id`), chặn `..` path traversal; đính kèm mẫu câu lệnh `profiles_image_urls` cần điền `<PROJECT_REF>` khi chạy trên project thật.
- **Vá đăng nhập (`src/lib/auth-security.ts`, `src/app/actions/auth.ts`):**
  - Chặn open redirect kiểu `?next=/..//trang-la` (kiểm tra cả chuỗi gốc và `url.pathname` sau chuẩn hóa).
  - Rate limit theo `IP + email` (ưu tiên header `x-nf-client-connection-ip` của Netlify, kèm ngưỡng tổng theo IP) để hạn chế kẻ tấn công khóa tài khoản người khác.
  - Khi bộ đếm đạt 10.000 mục, xóa mục cũ nhất thay vì từ chối toàn bộ người dùng mới.
- **Mở rộng `scripts/check-rls.mjs`:** bổ sung phép thử đăng bài bằng tài khoản thường có `RETURNING id`, thử tự đặt `created_at`, thử `post_media` trỏ sai thư mục, gọi `are_friends` khi chưa đăng nhập và từ người ngoài cuộc, kiểm tra bảng `blocks` từ phía người bị chặn và xóa thông báo thật.
- Đóng gói lại `saigondualuoi-handoff.zip` (gồm cả `netlify.toml` và toàn bộ bản vá Đợt 1).

### Trạng thái kiểm thử Đợt 1
- Unit check `verify-auth-security.ts`: **PASS** (13/13 kiểm tra open redirect, header IP Netlify, eviction 10.000 mục và cô lập IP).
- `typecheck`, `lint`, `next build`: chạy nghiệm thu cuối sau bản vá.
- **Chưa chạy live trên Supabase thật:** migration 003 và `npm run check:rls` cần chạy ngay khi mở project Supabase thử ở Đợt 2.


## 24/12/2026 (Lượt 3) — Đẩy GitHub, Deploy Vercel & Chuyển Upload thẳng lên Supabase Storage (Đợt 2.2)

### Đã triển khai
- **Git & GitHub:** Cài MinGit 2.56.1 + GitHub CLI 2.108.0 (User PATH), đẩy mã nguồn sạch (không chứa `.env.local` hay tệp tạm) lên `https://github.com/Ngo247205/saigondualuoi`, kèm `README.md` chuẩn hóa và `CONTRIBUTING.md`.
- **Vercel Production:** Triển khai thành công tên miền miễn phí **`https://saigondualuoi.vercel.app`** trên tài khoản Vercel `coderngotien07-6475` kèm biến môi trường Supabase công khai (`NEXT_PUBLIC_SITE_URL=https://saigondualuoi.vercel.app`, `AUTH_CAPTCHA_REQUIRED=true`).
- **Upload trực tiếp lên Supabase Storage (Đợt 2.2):**
  - Tạo `src/lib/storage-upload.ts` (kiểm tra magic bytes + dung lượng ở trình duyệt rồi upload thẳng lên `post-media`, `chat-media`, `avatars`, `covers`, có hàm `isSafeStorageObjectPath` chống path traversal và `removeDirectUploads` dọn tệp nếu bước lưu DB lỗi).
  - Nâng cấp `posts.ts` (`createPostShellAction` + `attachPostMediaAction`), `messages.ts` (`imagePath`), `profile.ts` (`avatarPath`/`coverPath`) và 4 giao diện `PostComposer`, `VideoUploadDialog`, `ChatRoom`, `ProfileSettingsForm` để vượt giới hạn body ~4,5 MB của Vercel / ~6 MB của Netlify.
  - Ghi nhận trung thực: vì tệp nhị phân không đi qua Server Action, kiểm tra nội dung tệp phía server không chặn trước khi vào bucket; nếu cần quét mã độc hoặc tách hạn mức ảnh/video riêng trong `post-media`, cần bổ sung worker xử lý sau tải lên ở Đợt 3.


## 24/12/2026 (Lượt 4) — Áp dụng Migration & Khóa Bảo Mật Live trên Supabase (`fdapppgjraedfodwdbws`)

### Đã triển khai & xác minh live
- Kết nối trực tiếp Supabase project **`fdapppgjraedfodwdbws`** (`https://fdapppgjraedfodwdbws.supabase.co`, Postgres 17.12, `eu-west-1`) qua `supabase_mcp` và áp dụng thành công toàn bộ **4 migration**:
  1. `20261210000100_init.sql` (schema 15 bảng, RLS, 4 Storage buckets, 5 bảng Realtime).
  2. `20261210000200_privacy.sql` (`privacy_settings`).
  3. `20261224000300_security_fixes.sql` + ràng buộc `profiles_image_urls` khóa `avatar_url`/`cover_url` về đúng Storage của `fdapppgjraedfodwdbws`.
  4. `20261224000400_revoke_anon_functions.sql` (mới): thu hồi quyền `EXECUTE` mặc định của `PUBLIC`/`anon`/`authenticated` trên 17 hàm trigger/nội bộ và thu hồi `PUBLIC`/`anon` trên 4 RPC hội thoại chỉ dành cho người đã đăng nhập.
- Xác minh thực tế trên database live:
  - **16/16 bảng** thuộc schema `public` đã tồn tại và bật `RLS = true`.
  - **4/4 Storage bucket**: `avatars` (public, 8 MB), `covers` (public, 8 MB), `chat-media` (private, 8 MB), `post-media` (private, 50 MB).
  - **5/5 bảng Realtime** (`conversations`, `conversation_members`, `messages`, `message_reads`, `notifications`) đã nằm trong publication `supabase_realtime`.
  - **Security Advisor (`get_advisors`)**: cảnh báo hàm `SECURITY DEFINER` cho `anon` giảm từ 23 xuống 2 (chỉ còn `username_available` chủ đích cho trang đăng ký và `rls_auto_enable` mặc định của Supabase); `rate_limits` có RLS không mở policy client (mức `INFO`, đúng thiết kế).
  - Kiểm thử bằng client `anon` thật: `username_available` hoạt động bình thường; `are_friends`, `blocked_between`, `get_conversation_overview`, `mark_conversation_read` đều bị từ chối (`permission denied`); `posts`/`messages` không rò rỉ dữ liệu.

### Việc cần hoàn tất trong Supabase Dashboard (MCP không chỉnh được cấu hình Auth)
- **Authentication → URL Configuration**: đặt Site URL và Redirect URLs cho `http://127.0.0.1:3000/**` và `https://saigondualuoi.vercel.app/**`.
- **Authentication → Emails → Templates**: lưu mẫu `Confirm signup` và `Reset Password` trỏ về `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=...`.
- **Turnstile CAPTCHA & SMTP**: muốn mở đăng ký công khai trên `https://saigondualuoi.vercel.app` cần cấu hình Cloudflare Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` trên Vercel + secret trong Supabase Attack Protection) và Custom SMTP (vì email mặc định của Supabase chỉ gửi được cho thành viên dự án, giới hạn ~2 thư/giờ).
- **Chưa kiểm thử live 2 tài khoản thật** (`npm run check:rls`, đăng ký email thật, chat realtime, upload Storage qua trình duyệt) — cần làm ngay sau khi lưu cấu hình Auth URL & Email Templates.


## 24/12/2026 (Lượt 5) — Trải nghiệm Khách trước/Đăng nhập sau, Gói Slide Pro, Lưu Studio Đám Mây & Trung Tâm Quản Trị

### Đã triển khai & áp dụng live trên Supabase (`fdapppgjraedfodwdbws`)
- **Database Migration 005 & 006 (đã chạy live trên `fdapppgjraedfodwdbws`):**
  - `20261224000500_oauth_profile_trigger.sql`: cập nhật `handle_new_user()` hỗ trợ OAuth (GitHub/Google) tự lấy tên hiển thị & username không xung đột.
  - `20261224000600_guest_premium_cloud_admin.sql`:
    - Mở quyền đọc công khai an toàn cho khách (`anon`) chỉ trên bài viết `visibility = 'public'`, media/lượt thích/bình luận của bài công khai và cột hiển thị cơ bản của `profiles` (ẩn hoàn toàn `is_admin`, bài riêng tư/bạn bè, tin nhắn, thông báo, chặn).
    - Tạo 4 bảng mới đều bật RLS: `subscription_plans` (3 gói: `Miễn phí`, `Slide Pro`, `Creator Plus`), `user_subscriptions`, `upgrade_requests`, `studio_documents` (DB-12 kèm trigger `enforce_studio_doc_quota`), `admin_audit_logs` (DB-01), cộng cột `resolved_by`/`resolved_at` trên `reports` và RPC `admin_set_user_admin`.
  - Cấp quyền `is_admin = true` và gói `creator_plus` cho tài khoản chủ dự án `@ngotien` trên Supabase live.
- **Trải nghiệm "Dùng trước — Đăng nhập sau" (Guest-First):**
  - Cập nhật `src/middleware.ts`, `src/app/page.tsx`, `src/app/(app)/layout.tsx`, `AppShell`, `SocialHeader`, `FeedPage`, `VideosPage`, `StudioPage`, `Posts/[id]`, `Profile/[username]`, `Music`, `Games`, `Shop`, `Arena`: khách truy cập `https://saigondualuoi.vercel.app` vào thẳng Bảng tin, xem Thước phim công khai, mở ngay **Studio tạo Slide & Word** và xem bảng giá **Slide Pro** không cần đăng nhập trước; các thao tác tương tác hoặc vùng riêng tư (`/messages`, `/notifications`, `/friends`, `/saved`, `/settings`, `/admin`) mới yêu cầu đăng nhập.
- **Hệ thống gói Slide Pro & Lưu trữ Studio đám mây:**
  - `src/app/(app)/pricing/page.tsx` & `PricingClient`: trang bảng giá chi tiết (`Miễn phí` 0đ, `Slide Pro` 79.000đ/tháng, `Creator Plus` 149.000đ/tháng, chọn chu kỳ tháng/năm, bảng so sánh tính năng, gửi yêu cầu nâng hạng lưu vào `upgrade_requests` minh bạch — chưa thu thẻ tự động).
  - `DocumentStudio` + `src/lib/studio-plans.ts` + `src/app/actions/subscriptions.ts`: phân hạng 40 mẫu Miễn phí & 24 mẫu độc quyền Slide Pro (xem trước tự do, khóa chọn mẫu Pro với người chưa nâng hạng), thêm nút **Lưu đám mây** và hộp thoại **Tài liệu đám mây** đồng bộ Supabase theo hạn mức gói.
- **Trung tâm quản trị `/admin`:**
  - `src/app/(app)/admin/page.tsx`, `AdminDashboard`, `src/app/actions/admin.ts`: chỉ mở cho tài khoản `is_admin = true` (`notFound()` với tài khoản thường); gồm thống kê KPI, duyệt/từ chối yêu cầu nâng hạng tự kích hoạt gói, quản lý người dùng & chuyển gói nhanh, chỉnh giá/hạn mức gói `subscription_plans` trực tiếp, xử lý báo cáo vi phạm và nhật ký kiểm tra `admin_audit_logs`.
- **Auth & OAuth:**
  - Kết nối thật **GitHub OAuth** (`saigondualuoi`) trên Supabase, cấu hình **URL Configuration** & **Minimum password length = 12**; ẩn các nút OAuth/SMS chưa kết nối khỏi giao diện đăng nhập; cải thiện dịch lỗi chờ gửi lại email xác thực.
- **Chuyển động màu sắc, Hiệu ứng Slide cánh bướm 3D & Trung tâm Hỗ trợ trực tiếp (Lượt 6):**
  - `src/app/motion.css` + `AppShell` (`data-section`) + `Button` (`btn-luminous`): hiệu ứng chuyển sắc mượt theo từng mục lục (Bảng tin, Thước phim, Studio, Slide Pro, Tin nhắn, Thông báo, Mua sắm, Âm nhạc, Game, Quản trị), ánh sáng quét trên nút bấm và gạch chân chuyển sắc khi chọn mục.
  - `src/components/studio/butterfly-slide-stage.tsx`: sân khấu **Cánh bướm 3D** có vòm hào quang chuyển màu theo từng slide, cánh phụ 3D hai bên (bấm chuyển mượt), chuyển cảnh **Cánh bướm 3D / Lướt lụa**, dải thu nhỏ phát sáng bên dưới — tích hợp tại **Showcase `/pricing`**, **Xem trước mẫu Studio**, **Trình chiếu toàn màn hình** và khung chỉnh sửa Studio.
  - `supabase/migrations/20261224000700_support_tickets.sql` (đã áp dụng live trên `fdapppgjraedfodwdbws`, tổng 22 bảng bật RLS) + `src/app/actions/support.ts` + `src/components/support/support-widget.tsx` + tab **Hỗ trợ** trong `/admin`: nút nổi **Hỗ trợ ngay** góc phải dưới cho cả khách lẫn thành viên gửi yêu cầu trực tiếp vào database, xem FAQ, gửi email nhanh và nhận phản hồi từ quản trị viên.
- **Gia cố bảo mật tiền vận hành & Kiểm thử Red-Team RLS trực tiếp (Lượt 7):**
  - `supabase/migrations/20261224000800_security_hardening_mfa_storage.sql` (đã áp dụng live trên `fdapppgjraedfodwdbws`):
    - **Admin 2FA bắt buộc cả Database & App (`#2`):** `public.is_admin()` yêu cầu JWT **`aal = 'aal2'`**; bổ sung màn hình `AdminMfaGate` (TOTP QR + mã 6 số) trên `/admin` và `/admin/reports`, đồng thời chặn toàn bộ Server Action quản trị nếu phiên chưa đạt `aal2`. Gỡ hoàn toàn email cá nhân admin khỏi mã nguồn công khai (`support-widget.tsx`).
    - **Siết Storage & xóa EXIF/GPS ảnh (`#4`):** Đặt `allowed_mime_types` và `file_size_limit` trực tiếp trên 4 bucket (`avatars` 5MB, `covers` 8MB, `chat-media` 8MB, `post-media` 50MB), siết `chat_media_member_insert` bằng `can_send_message()`, và viết lại `src/lib/storage-upload.ts` nén qua `<canvas>` để xóa sạch EXIF/tọa độ GPS trước khi tải lên.
    - **Siết Hỗ trợ khách & Rate limit DB (`#5`, `#8`):** Gắn `<Captcha />` + kiểm tra Turnstile phía server trong `support.ts`, bổ sung trigger `rate_limit_support_tickets` & `rate_limit_upgrade_requests` trong Postgres.
    - **Khóa thật 24 mẫu Slide Pro ở máy chủ (`#11`):** Tách `src/lib/studio-pro.server.ts` (`server-only`) + `getProTemplateProjectAction`; khách & tài khoản Miễn phí chỉ nhận thẻ bìa xem trước, nội dung chi tiết 24 mẫu Pro không đưa vào client JS bundle.
    - **Kiểm thử Red-Team RLS live (`#3`):** Chạy 21 phép thử tấn công trong transaction rollback trực tiếp trên `fdapppgjraedfodwdbws` (phát hiện & vá ngay lỗi `anon` đọc được cột `profiles.is_admin`, sau đó xác nhận **21/21 PASS** + 4/4 bucket MIME/size PASS).
  - **Hạng mục cần chủ dự án tự thao tác ngoài mã nguồn:** Bật Cloudflare Turnstile (sitekey + secret trên Vercel & Supabase + đổi `AUTH_CAPTCHA_REQUIRED=true`), bật 2FA trên các tài khoản GitHub/Vercel/Supabase/Gmail và quét QR TOTP lần đầu tại `/admin`, gắn Custom SMTP (Resend/Gmail), sao lưu định kỳ DB & Storage (gói Supabase Free không auto-backup và pause sau 7 ngày không hoạt động), nâng cấp Vercel Pro trước khi bán thương mại Slide Pro, và tư vấn luật sư (NĐ 147/2024, Luật 91/2025, chuyển dữ liệu `eu-west-1`).
- **Phòng Producer · Hợp âm FL Studio & Tách Vocal (`/producer` — Lượt 8):**
  - `src/lib/producer-music.ts`, `src/components/producer/producer-studio.tsx`, `src/app/(app)/producer/page.tsx`:
    - **Chordify + FL Studio MIDI:** Dò BPM & hợp âm tự động (Chromagram DSP cục bộ từ file âm thanh/video cục bộ), 6 mẫu vòng hợp âm Producer, lưới ô nhịp phát sáng, **FL Studio Piano Roll** (chuẩn quãng 8 C5 + phím đàn tương tác + Web Audio Synth), xuất tệp **Standard MIDI (`.mid`)** kéo thả thẳng vào FL Studio Piano Roll + Chord Sheet `.txt`.
    - **Tách Vocal / Beat & Trích âm thanh Video cục bộ:** Tách 2 track Beat (giữ Sub-bass `< 150 Hz`) & Vocal (dải giọng 180 Hz–4.8 kHz) ngay trong trình duyệt, thanh trượt trộn trực tiếp + Pitch/Speed + dạng sóng, xuất `.wav` 16-bit PCM thật kéo vào FL Studio; có nút mở nhanh `vocalremover.org/vi/` cho nhu cầu tách AI ngoài.
    - **An toàn bản quyền:** Không nhúng `y2mate` / tải lậu YouTube để tránh vi phạm bản quyền & mã độc; hỗ trợ trích xuất âm thanh `.wav` từ file video `.mp4`/`.webm` hợp pháp trên máy người dùng.
- **Nâng cấp Cực Quang Âm Nhạc 60fps & Kết nối FL Studio nâng cao (Lượt 9):**
  - `src/components/producer/aurora-visualizer.tsx`, `src/app/motion.css`, `src/components/music-library.tsx`, `src/components/producer/producer-studio.tsx`:
    - Tách tông màu riêng cho `/music` và `/producer` (**Cực Quang Lam Ngọc – Thiên Thanh – San Hô Hoàng Hôn – Ánh Trăng**), sóng cực quang 60fps phản ứng trực tiếp theo Web Audio `AnalyserNode` + đổi sắc đồng cảm theo từng hợp âm + vòng gợn sóng trên ô nhịp đang phát.
    - Bổ sung xuất **FL Studio 21+ Piano Roll Script (`.pyscript`)**, **Nối Web MIDI Live** (qua `loopMIDI` → FL Studio) và hướng dẫn 3 cách đưa vào FL Studio ngay trong UI.
    - Kiểm thử live trên `https://saigondualuoi.vercel.app/music` và `/producer` qua Chrome: **PASS, 0 lỗi console ứng dụng**.
- **Nâng cấp toàn trang Kính Cực Quang, Đàn Piano 3D Bay Bổng & Trình phát Tham Chiếu (`/producer` — Lượt 10):**
  - `src/app/motion.css`, `src/components/producer/producer-studio.tsx`:
    - Đồng bộ toàn bộ các khung phía dưới trên `/producer` sang nền kính mờ Cực Quang (`.aurora-glass-panel`) tự chuyển sắc theo màu hợp âm (`--p-c1`, `--p-c2`, `--p-c3`) và gỡ bỏ các nút tím còn sót lại trong trang Producer.
    - Nâng cấp khu FL Studio Piano Roll & Bàn phím thành sân khấu `.aurora-piano-stage` bay bổng: tia quét nhịp trực tiếp (`.fl-playhead-beam`), bàn phím Piano 3D phím trắng/đen xếp lớp chân thực, cột sáng cực quang dâng lên từ phím đang phát (`.piano-key-beam`), hiệu ứng nốt `♪`/`✦` bay lên khi chạm phím (`.piano-spark-orb`), và chế độ **Đánh phím máy tính `A–K` (`A W S E D F T G Y H U J K`)** giống FL Studio.
    - Bổ sung **Gõ nhịp BPM (Tap Tempo)**, **Trình phát tham chiếu hợp pháp** (nhúng chính chủ YouTube / Spotify / SoundCloud ngay cạnh Piano Roll để nghe bắt hợp âm) và **Nạp từ URL tệp trực tiếp hợp pháp** (`.mp3`/`.wav`/`.mp4`/`.webm`) trong Tab Tách Vocal / Beat; giữ rõ ranh giới bản quyền (không làm công cụ rip MP3 từ YouTube/Spotify).
    - Kiểm tra chất lượng: `npm.cmd run typecheck` PASS, `npm.cmd run lint` PASS (0 lỗi, 0 cảnh báo), `npm.cmd run build` PASS (30/30 route).

## 25/12/2026 — Kiểm thử cục bộ tách giọng trong Producer

- UVR MDX-Net Voc_FT chạy mặc định trong Web Worker qua ONNX Runtime Web. Trình duyệt ưu tiên WebGPU và có thể chuyển sang CPU. HTDemucs và bộ lọc Mid-Side vẫn có thể chọn riêng. Có hai đường sóng đồng bộ, tua chung, chuyển mức âm lượng mượt và xuất WAV 32-bit float hoặc 16-bit PCM.
- Chrome trên máy phát triển, mẫu thử 6 giây gồm giọng nói và nhạc đệm với giọng gốc để đối chiếu. SI-SDR của HTDemucs đạt 3,14 dB, UVR một lượt 5,73 dB và UVR hai lượt 5,71 dB. UVR một lượt mất khoảng 14 giây trên WebGPU khi mô hình đã lưu. Chưa có kết quả đối chiếu với dịch vụ khác hay bộ dữ liệu giọng hát.
- Đã kiểm tra tải mô hình, bộ nhớ đệm, hủy, nghe riêng, tua, đổi tốc độ, hiển thị ở chiều rộng 390 px và xuất hai định dạng WAV. Tệp mono 48 kHz 18 giây sau giải mã trên Chrome cho hai phần dài bằng nhau, mỗi phần 793.799 mẫu ở 44,1 kHz (lệch một mẫu so với thời lượng danh nghĩa).
- TypeScript và ESLint đạt trên bản kiểm thử trước khi phát hành.

## 25/12/2026 — Bảo mật tài khoản và xác minh hai bước

- Đã cập nhật hai điểm vào giao diện tại /security và Cài đặt → Mật khẩu và bảo mật. Có trạng thái đăng nhập từ máy chủ, thông tin liên hệ đã che, xác minh TOTP, ứng dụng dự phòng, gỡ ứng dụng kèm xác minh và thu hồi phiên theo phạm vi.
- Đăng xuất tại menu chỉ áp dụng cho phiên hiện tại. Người dùng có thể thu hồi các phiên khác hoặc tất cả tại trang Bảo mật. Luồng đặt mật khẩu kiểm tra sự kiện recovery hoặc OTP trong 10 phút và AAL2 nếu đã bật TOTP. Phiếu hỗ trợ qua Server Action bị từ chối nếu yêu cầu CAPTCHA nhưng thiếu khóa máy chủ.
- Kết quả cục bộ đạt 35 kiểm tra Auth/CAPTCHA, áp dụng 001–009 trong PostgreSQL PGlite, kiểm tra RLS trên dữ liệu mô phỏng, typecheck, lint và bản build Next.js riêng (31/31). Chrome với Auth giả lập đã kiểm tra đăng nhập, hủy QR, mã sai và đúng, kiểm tra lại khi đăng nhập, gỡ TOTP, đăng xuất phiên khác và toàn bộ, màn hình rộng 390 px và máy tính.
- Migration 009 cần được triển khai riêng sau khi cập nhật web. Trước khi có hàm account_mfa_ready, trang tạm khóa chức năng thêm ứng dụng TOTP mới. Xem [hướng dẫn kiểm tra và phát hành](docs/SECURITY_SETUP.md).

## 25/12/2026 (Đợt mới nhất — Tổng hợp hiện trạng đối chiếu live & hoàn thiện lõi)

> **Bảng đối chiếu hiện trạng mới nhất** (thay thế các mốc cũ 40/64 mẫu hoặc "chưa kết nối Supabase" ở phần đầu tài liệu):
> - **Supabase live (`fdapppgjraedfodwdbws`, Postgres 17.12, `eu-west-1`):** đã áp dụng đầy đủ migration `001–010`; 22/22 bảng `public` bật RLS; 23 policy `account_requires_mfa` (22 bảng + `storage.objects`); 4 bucket Storage có giới hạn MIME & dung lượng; `get_advisors(security)` = 0 ERROR.
> - **Studio:** 100 mẫu (56 Free / 44 Pro khóa server-only), 505 trang PowerPoint, lưu đám mây `studio_documents` có cột `revision` chống ghi đè đa tab + hộp thoại chọn tải bản mới nhất hoặc lưu đè, và siết RLS `studio_documents_select` chỉ chủ sở hữu đọc được.
> - **Chat & Nhóm (Migration `010` live + UI):** sửa tin nhắn trong 15 phút (`edit_message`), thu hồi tin nhắn + xóa ảnh Storage (`recall_message`), chống gửi trùng (`client_message_id`), chặn tạo chat 1-1 mới theo `privacy_settings.messages_from`, tìm kiếm toàn bộ lịch sử hội thoại trên máy chủ, quản lý nhóm đầy đủ (đổi tên, thêm bạn bè, xóa thành viên, chuyển trưởng nhóm, rời nhóm có bảo vệ trưởng nhóm cuối cùng, thành viên mới chỉ đọc tin từ thời điểm vào nhóm, đồng bộ Realtime `UPDATE`/`DELETE`).
> - **Video & Upload:** `VideoFeed` điều phối 1 video hoạt động duy nhất, tự tạm dừng khi rời viewport / đổi tab / `prefers-reduced-motion` / `Save-Data`, hỗ trợ phím `ArrowUp`/`ArrowDown`; `VideoUploadDialog` đọc `privacy_settings.default_visibility`, kiểm tra codec/kích thước trước khi upload và hiển thị tiến độ theo bước.
> - **Quản trị (`/admin`):** duyệt yêu cầu nâng hạng nguyên tử qua RPC `admin_review_upgrade_request` (`FOR UPDATE` + cập nhật gói + ghi `admin_audit_logs`), thêm RPC `cleanup_old_rate_limits`, duy trì bắt buộc `is_admin` + `aal2`.
> - **Kết quả kiểm tra đã chạy:**
>   - **PASS live (Supabase `fdapppgjraedfodwdbws`, transaction rollback, 0 dữ liệu rác):** migration `009` + `010`, kiểm thử RLS/MFA 2 tài khoản (`AAL1`/`AAL2`), inbox privacy, group RPCs, edit/recall, `client_message_id` dedupe, Studio `revision` + chặn admin đọc `studio_documents`, atomic `admin_review_upgrade_request`, `get_advisors(security)`.
>   - **PASS mock/offline:** `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run check:studio` (100 mẫu / 44 Pro / 505 trang), `npm.cmd run check:security` (35 auth checks + PGlite 001–010), `npm.cmd run build` (31/31 route).
> - **Còn chặn cần chủ dự án tự thao tác (không tự nhập secret/mật khẩu/OTP):** cấu hình Custom SMTP (Resend/Gmail/Postmark), Cloudflare Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` + `AUTH_CAPTCHA_REQUIRED=true` trên Vercel & Supabase), bật Leaked Password Protection trong Supabase Auth, và kiểm thử E2E bằng tài khoản thật (đăng ký email, quên mật khẩu, TOTP trên `/security`, 2 trình duyệt chat/RLS live).

## 25/12/2026 (Chuyển hướng chính thức sang Nền tảng Học CNTT saigondualuoi Academy — M0 & M1)

- Thực hiện lệnh chuyển hướng chính thức theo `docs/ANTIGRAVITY_ACADEMY.md` và bộ đặc tả `docs/academy/01..05` + `rooms.plan.json`.
- **M0 hoàn tất cục bộ:** thu gọn điều hướng về đúng 4 mục (**Học tập · Slide & Word · Nhạc · Game**), đặt `/learn` làm trang chủ mặc định và đích sau đăng nhập/2FA, chuyển hướng `307 /learn` (và `410` cho non-GET) mọi route mạng xã hội/Shop cũ, chặn Server Actions xã hội cũ mà không xóa dữ liệu/bucket/migration `010`, giữ nguyên Studio (100 mẫu / 44 Pro), Nhạc/Producer, Game/Arena, Bảo mật tài khoản (`/security`) và Admin (`/admin`).
- **M1 hoàn tất cục bộ:** xây dựng trang `/learn`, `/learn/catalog` (tìm có/không dấu + từ đồng nghĩa), `/learn/paths/[slug]`, `/learn/courses/[slug]`, `/learn/rooms/[slug]`, `/learn/practice`, `/learn/me`, `/learn/certificates`, `/verify/[code]`, `/admin/academy` và 3 phòng thực hành tương tác thật **`WEB1-01`**, **`JS1-01`**, **`SEC1-01`** dùng parser HTML an toàn (không chèn HTML thô), bộ diễn giải JS tập con giới hạn bước (không `eval`) và trình mô phỏng trạng thái phòng thủ hư cấu.
- **Kiểm tra đã chạy (PASS offline/local):** `typecheck`, `lint` (0 lỗi/0 cảnh báo), `check:studio`, `check:academy-content` (5/5), `check:academy` (10/10), `check:security` (35 auth checks + PGlite 001–010), `build` (37/37 route). Xem báo cáo chi tiết và lộ trình M2–M5 tại [docs/ACADEMY_STATUS.md](docs/ACADEMY_STATUS.md).
