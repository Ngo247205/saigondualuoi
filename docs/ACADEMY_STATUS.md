# ACADEMY_STATUS — saigondualuoi Academy

**Đợt & mốc kiểm tra:** M0 (Dọn luồng cũ & 4 mục chính) + M1 (Giao diện Học tập & 3 phòng mẫu tương tác `WEB1-01`, `JS1-01`, `SEC1-01`)  
**Cơ sở mã:** nhánh `main` từ commit `bcba8e1` + các thay đổi cục bộ chưa commit (chưa deploy Vercel, chưa chạy migration mới lên production).  
**Cập nhật:** 25/12/2026

---

## 1. Chức năng chạy được cùng URL & cách bấm thử

Máy chủ local: **http://127.0.0.1:3000**

1. **Trang chủ Học tập (`/` → `/learn`):**
   - Thanh điều hướng đúng 4 mục theo thứ tự: **Học tập** (`/learn`) · **Slide & Word** (`/studio`) · **Nhạc** (`/music`) · **Game** (`/games`).
   - Nút vào thẳng 3 phòng M1 từ Hero hoặc lưới **3 phòng thực hành mở thử ngay**, lọc mục tiêu (`Làm web / Viết code / An toàn thông tin / Khám phá ngành`), chọn nhịp học `15/30/60 phút`, thẻ **Tiếp tục học** khi đã có nháp cục bộ.
2. **Danh mục & Tìm kiếm (`/learn/catalog`):**
   - Tìm có/không dấu & từ đồng nghĩa (`bao mat`, `an toan`, `JavaScript`, `WEB1-01`), lọc theo 12 lộ trình, cấp độ và *Chỉ bài đã mở*, đồng bộ URL + nút *Xóa lọc*.
3. **Lộ trình & Khóa học (`/learn/paths/[slug]`, `/learn/courses/[slug]`):**
   - Xem 12 lộ trình, 37 khóa dự kiến, 48 đặc tả phòng, điều kiện tiên quyết, dự án & quy chế thi; khóa chưa phát hành hiển thị trung thực trạng thái kế hoạch (không mở ghi danh giả).
4. **Ba phòng thực hành M1 tương tác thật (`/learn/rooms/web1-01`, `/learn/rooms/js1-01`, `/learn/rooms/sec1-01`):**
   - **`/learn/rooms/web1-01`:** Trình soạn HTML + parser cây phần tử giới hạn kích thước/độ sâu + xem trước an toàn dựng từ AST React (không `dangerouslySetInnerHTML`, chặn `<script>`/`on*`/`javascript:`), kiểm tra ngữ nghĩa `<main>`, `<h1>`, `<p>`, `<a href="#...">` (nhận ID khác ví dụ, bỏ qua comment, bắt trùng ID & giả tiêu đề), thử Tab/Enter nhảy focus, 3 cấp gợi ý, tự kiểm tra và lưu nháp theo tài khoản/khách.
   - **`/learn/rooms/js1-01`:** Trình soạn JavaScript chạy bằng **bộ diễn giải tập con an toàn giới hạn 4.000 bước (không `eval`, không `Function`, không `vm`)**, chạy đủ 6 ca công khai + 7 ca bổ sung chống hardcode + 1 ca tự viết + giải thích, cảnh báo khi chỉ dùng `console.log` mà quên `return`, gắn nhãn cảnh báo kết quả cũ khi mã thay đổi.
   - **`/learn/rooms/sec1-01`:** Trình mô phỏng trạng thái hư cấu (`D1`, `D2`, `D3`, `R1`) không thu mật khẩu/OTP thật; có nút chọn bước + nút bàn phím Lên/Xuống/Xóa, bẫy người tự xưng hỗ trợ, nhánh thử lỗi xác minh F2 (giữ nguyên F1), chặn gỡ F1 sớm trước khi đăng nhập thử F2, chấp nhận cả 2 thứ tự gỡ F1 ↔ đăng xuất D2 sau khi thử F2 thành công, và biến thể mất máy D2.
5. **Trang hỗ trợ học tập & công cụ cũ được bảo toàn:**
   - `/learn/practice`, `/learn/me`, `/learn/certificates`, `/verify/[code]` (`noindex`, `force-dynamic`, phân biệt dịch vụ chưa kết nối vs mã không xác minh được), `/admin/academy` (bắt buộc `is_admin` + `aal2`).
   - `/studio`, `/pricing`, `/music`, `/producer`, `/games`, `/arena`, `/security`, `/privacy`, `/settings/profile`, `/admin` hoạt động bình thường.
   - Các URL mạng xã hội cũ (`/feed`, `/videos`, `/friends`, `/messages/*`, `/notifications`, `/posts/*`, `/saved`, `/profile/*`, `/shop`, `/demo/feed`) tự chuyển `307 /learn` (xóa query/ID) trên `GET/HEAD` và trả `410 Gone` trên non-GET; Server Actions xã hội đã chặn ở server.

---

## 2. Bảng kiểm thử theo mã `05_NGHIEM_THU.md`

| ID | Thao tác | Kỳ vọng | Thực tế | Môi trường | Trạng thái | Bằng chứng |
|---|---|---|---|---|---|---|
| **N01** | Mở `/` và điều hướng 4 mục | Vào `/learn`, đúng 4 mục theo thứ tự, không có sidebar xã hội | Đã triển khai `PRIMARY_NAV`, `AppShell`, `SocialHeader`, `page.tsx` | Offline contract + Next build | **PASS** (offline) / **NOT RUN** (browser live) | `check:academy` PASS; `build` 37/37 route |
| **N02** | Truy cập URL cũ (`/feed`, `/messages/id`, `/demo/feed`…) | `307 /learn` bỏ ID/query, non-GET trả `410`, không tải dữ liệu cũ | `middleware.ts` + 10 page redirect + `safeAuthPath` chặn | Offline contract | **PASS** (offline) | `check:academy` + `check:auth-flows` PASS |
| **N03** | Đăng nhập / 2FA / callback với đích `/learn/rooms/web1-01` và fallback | Về đúng đích hợp lệ, không fallback `/feed` | Đã đổi toàn bộ fallback sang `/learn` | Offline mocked Auth | **PASS** (offline) | `check:security` (35/35 auth checks PASS) |
| **N04** | Khôi phục mật khẩu & cửa sổ recovery + TOTP | Giữ nguyên bảo vệ recovery & AAL2 | Không phá luồng `/reset-password` | Offline mocked Auth | **PASS** (offline) | `check:security` PASS |
| **N05** | Kiểm bảng quyền action/RPC/Storage xã hội cũ | Chặn ở Server Actions + lập kế hoạch khóa DB hoàn tác được | 4 file action xã hội trả lỗi tạm ngừng; bản SQL khóa DB ở `SOCIAL_DECOMMISSION_PLAN.md` (chưa áp live) | Offline + Audit | **PASS** (app layer) / **BLOCKED** (DB lock chờ duyệt áp live) | `docs/academy/SOCIAL_DECOMMISSION_PLAN.md` |
| **N06** | Bỏ truy vấn xã hội trên layout & không kéo bundle nặng vào `/learn` | Không gọi unread chat/notifications; `/learn` nhẹ | Đã gỡ khỏi `src/app/(app)/layout.tsx`; `/learn` First Load JS 134 kB | Next build analysis | **PASS** | Output `next build` |
| **N07** | Giữ nguyên Studio 100 mẫu / 44 Pro / cloud revision | Không hỏng kiểm tra Studio & migration 010 | 100 mẫu, 44 Pro, 505 trang PPTX đạt | Offline | **PASS** | `check:studio` PASS; `check:security` PGlite 001–010 PASS |
| **N08** | Nhạc, Producer, Game, Arena giữ đúng nhóm cha | Active state đúng nhóm cha (`Nhạc`, `Game`) | `getActivePrimaryNav` ánh xạ `/producer`→`music`, `/arena`→`games` | Offline contract + build | **PASS** (offline) / **NOT RUN** (browser) | `check:academy` + `build` PASS |
| **N09** | Chạy app khi thiếu cấu hình Supabase | `/learn` mở được bài công khai, giải thích rõ giới hạn, không tạo phiên giả | `AppLayout` & `LearnDashboard` tách luồng công khai khỏi cần DB | Source + Build | **PASS** (code/build) / **NOT RUN** (dev tách env) | `src/app/(app)/layout.tsx`, `learn-dashboard.tsx` |
| **L02** | Tìm `bao mat`, `JavaScript`, `WEB1-01`, từ khóa rỗng | Hỗ trợ không dấu/đồng nghĩa, mã phòng chính xác | Đã vá lỗi mở rộng đồng nghĩa khi nhập đúng mã phòng | Offline unit test | **PASS** | `check:academy-content` (5/5 PASS) |
| **L05** | WEB1-01 starter sai, ID khác đúng, comment/thiếu đích/trùng ID/giả heading/`<script>` bị chặn | Đúng từng ca biên & thông báo chi tiết | Đạt 100% ca kiểm thử tự động | Offline unit test | **PASS** | `check:academy` PASS |
| **L06** | JS1-01 ca thường, biên, sai kiểu, `console.log`, hardcode, `eval`, đệ quy vô hạn | Đạt ca chuẩn, chặn cú pháp nguy hiểm & lặp vô hạn | Đạt 100% ca kiểm thử tự động | Offline unit test | **PASS** | `check:academy` PASS |
| **L07** | SEC1-01 thử nhánh lỗi F2, chặn gỡ F1 sớm, bẫy hỗ trợ giả, chấp nhận 2 thứ tự cuối | Chặn mất quyền, bảo toàn F1 khi lỗi, đạt cả 2 thứ tự đúng | Đạt 100% ca kiểm thử tự động | Offline unit test | **PASS** | `check:academy` PASS |
| **L01, L03, L04, L08, L09** | Thử trực tiếp trên trình duyệt desktop/tablet/mobile 360–1440px, sáng/tối, bàn phím | Không tràn, không che nút, lưu/nhập nháp đúng chủ | Chưa chạy Chrome DevTools tự động vì `DevToolsActivePort` tắt trên máy | Trình duyệt local | **NOT RUN** (chờ bạn mở UAT trên `http://127.0.0.1:3000/learn`) | Máy chủ local đang chạy sẵn |

---

## 3. Thống kê phòng thực hành theo từng khóa (Trung thực — Không tạo bài rỗng)

| Khóa | Đã mở thử (M1) | Đang kiểm duyệt | Mới có đặc tả kế hoạch | Tổng đặc tả |
|---|---:|---:|---:|---:|
| **WEB1** | **1** (`WEB1-01`) | 0 | 5 (`WEB1-02..06`) | 6 |
| **JS1** | **1** (`JS1-01`) | 0 | 5 (`JS1-02..06`) | 6 |
| **SEC1** | **1** (`SEC1-01`) | 0 | 8 (`SEC1-02..09`) | 9 |
| **SEC2** | 0 | 0 | 9 (`SEC2-01..09`) | 9 |
| **SEC3** | 0 | 0 | 9 (`SEC3-01..09`) | 9 |
| **SEC4** | 0 | 0 | 9 (`SEC4-01..09`) | 9 |
| **31 khóa còn lại (12 lộ trình)** | 0 | 0 | Kế hoạch khung chương trình (M5) | 0 phòng chi tiết |
| **Tổng cộng** | **3** | **0** | **45** | **48** |

---

## 4. File đã tạo / sửa, quyền & hướng phục hồi

- **Điều hướng & M0:** `src/lib/navigation.ts`, `src/app/academy.css`, `src/middleware.ts`, `src/lib/auth-security.ts`, `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/(app)/layout.tsx`, `src/app/(auth)/layout.tsx`, `src/components/layout/app-shell.tsx`, `src/components/layout/social-header.tsx`, `src/app/actions/auth.ts`, `src/app/auth/callback/route.ts`, `src/app/(auth)/verify-2fa/page.tsx`, `src/components/auth/auth-methods.tsx`, `src/components/auth/phone-code-form.tsx`, `src/app/not-found.tsx`, `src/app/(app)/error.tsx`, `src/components/config-notice.tsx`, `src/app/demo/[[...section]]/page.tsx`, `src/app/(app)/privacy/page.tsx`, `src/components/privacy-settings.tsx`, `src/components/settings-center.tsx`, `src/components/support/support-widget.tsx`.
- **Dừng an toàn luồng xã hội cũ:** 10 page redirect (`feed`, `videos`, `friends`, `messages`, `messages/[id]`, `notifications`, `posts/[id]`, `saved`, `profile/[username]`, `shop`), 4 file Server Actions đã khóa mutation (`posts.ts`, `friends.ts`, `messages.ts`, `notifications.ts`), báo cáo & SQL khóa DB hoàn tác được tại `docs/academy/SOCIAL_DECOMMISSION_PLAN.md`.
- **Hệ thống Học tập & 3 phòng M1:** `src/lib/academy/types.ts`, `src/lib/academy/curriculum.ts`, `src/lib/academy/m1-rooms.ts`, `src/lib/academy/evaluators/html-evaluator.ts`, `src/lib/academy/evaluators/js-evaluator.ts`, `src/lib/academy/evaluators/sec-simulator.ts`, `src/components/academy/*` (6 component tách riêng), `src/app/(app)/learn/**` (7 route), `src/app/verify/[code]/page.tsx`, `src/app/(app)/admin/academy/page.tsx`.
- **Kiểm thử:** `package.json`, `scripts/check-auth-flows.cjs`, `scripts/check-academy-content.cjs`, `scripts/check-academy.cjs`.
- **Migration:** Giữ nguyên toàn bộ `001–010` (không xóa `010`, không chạy migration mới lên production trong M0–M1).

---

## 5. Rủi ro, phần chưa làm & bước tiếp theo

- **Chưa làm / còn phụ thuộc:**
  - Chưa áp dụng bản SQL khóa quyền trực tiếp Data API cho các bảng xã hội cũ lên Supabase live (đang giữ dạng dự thảo hoàn tác được để không ảnh hưởng kiểm thử và chờ bạn duyệt).
  - Chưa chạy kiểm thử trình duyệt thực tế (`L01, L03, L04, L08, L09`) bằng Chrome tự động do remote debugging trên máy đang tắt.
  - Chưa triển khai bảng DB học tập, đồng bộ tiến độ đám mây, phân quyền giảng viên/người chấm và hệ thống nộp/chấm chính thức (thuộc **M2**).
  - Chưa triển khai 18 phòng còn lại của WEB1/JS1/SEC1, 3 dự án, 3 kỳ thi và chứng nhận PDF/QR (thuộc **M3**), 27 phòng SEC2–SEC4 (**M4**) và mở rộng các lộ trình CNTT còn lại (**M5**).
- **Bước tiếp theo (M2):**
  1. Thiết kế & kiểm thử cục bộ (PGlite) migration `011_academy_core.sql` gồm bảng học liệu có phiên bản, ghi danh, nháp có `revision`, bài nộp idempotent, sự kiện chấm điểm, phân quyền học viên / tác giả / người chấm / admin AAL2 và chính sách `account_requires_mfa` trên mọi bảng học mới.
  2. Xây Server Actions `src/app/actions/academy/*` (ghi danh, lưu nháp có kiểm xung đột, nộp bài, chấm tự động phía server cho bộ tiêu chí công bố, lưu ghi chú đám mây) + `scripts/check-academy-db.mjs` kiểm ma trận quyền 2 tài khoản A/B, người chấm và admin AAL1/AAL2.
