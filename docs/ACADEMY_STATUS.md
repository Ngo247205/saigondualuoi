# ACADEMY_STATUS — saigondualuoi Academy

**Đợt & mốc kiểm tra:** M0 (Dọn luồng xã hội cũ & 4 mục chính) + M1 Nâng cấp toàn diện (**17 lộ trình CNTT hiện đại** gồm **khóa PRO PREMIUM An ninh Mạng Không dây lấy cảm hứng từ `martin-olivier/airgorah`**, **52 khóa học** theo chuẩn **Cơ bản → Nâng cao → PRO**, **57 phòng thực hành** gồm **6 phòng M1 tương tác thật**: `WEB1-01`, `JS1-01`, `SEC1-01`, `VAPT1-01`, `AI1-01`, **`WIFI1-01` PRO** + **bộ 5 mẫu chứng chỉ vector SVG** + **nền mạch công nghệ Cyber Cyan/Blue/Indigo căn đối xứng**).  
**Cơ sở mã:** nhánh `main` (đồng bộ GitHub `Ngo247205/saigondualuoi` & auto-deploy Vercel `https://saigondualuoi.vercel.app`; không chạy migration mới lên production).  
**Cập nhật:** 25/12/2026

---

## 1. Chức năng chạy được cùng URL & cách bấm thử

- **Live (Vercel):** `https://saigondualuoi.vercel.app/learn` · `https://saigondualuoi.vercel.app/register`
- **Local:** `http://127.0.0.1:3000/learn` · `http://127.0.0.1:3000/register`

1. **Trang chủ Học tập (`/` → `/learn`) & Màn hình Đăng ký (`/register`):**
   - Thanh điều hướng đúng **4 mục chính** căn giữa đối xứng (lưới 3 cột `1fr auto 1fr` trên desktop): **Học tập** (`/learn`) · **Slide & Word** (`/studio`) · **Nhạc** (`/music`) · **Game** (`/games`); logo thương hiệu cập nhật **saigondualuoi · IT ACADEMY · TECH LAB** tông **Cyber Cyan → Electric Blue → Indigo**.
   - Nền công nghệ (lưới blueprint + mạch điện SVG cố định, thẻ kính mờ `academy-glass-panel`, đường nối dữ liệu chuyển động và khung terminal hero đối xứng 50/50) hoạt động mượt cả sáng & tối.
   - Bố cục hoàn toàn cân đối giữa màn hình (gỡ cột trái lệch, căn giữa thanh điều hướng phụ, 4 thẻ số liệu đều nhau, 5 thẻ phòng lab cùng 1 hàng trên màn lớn, các hàng thẻ lộ trình 16 nhánh tự căn giữa đối xứng không bị cắt dấu `...`).
   - Trưng bày sẵn **5 phòng lab mở thử ngay** (`WEB1-01`, `JS1-01`, `SEC1-01`, `VAPT1-01`, `AI1-01`) ngay trên `/register`, `/learn` và `/learn/practice`, và mở xem trước bộ **4 mẫu chứng chỉ vector SVG** cho cả khách chưa đăng nhập tại `/learn/certificates`.
2. **Danh mục & Tìm kiếm (`/learn/catalog`):**
   - Tìm có/không dấu tiếng Việt & từ đồng nghĩa chuẩn ranh giới từ (`test io`, `train model`, `bao mat`, `JavaScript`, `WEB1-01`, `VAPT1-01`, `AI1-01`), lọc theo **16 lộ trình**, cấp độ (**Cơ bản / Nâng cao / PRO**) và *Chỉ bài đã mở*, đồng bộ URL + nút *Xóa lọc*.
3. **Lộ trình & Khóa học (`/learn/paths/[slug]`, `/learn/courses/[slug]`):**
   - **16 lộ trình · 49 khóa học · 54 phòng đặc tả**, bao gồm 4 lộ trình CNTT hiện đại mới mở rộng:
     - **13 · AI & Huấn luyện Model (`AI1 → AI2 → AI3`):** Data pipeline & chống Data Leakage → Fine-tuning/LoRA → LLMOps & Evaluation PRO.
     - **14 · Kiểm thử Lỗ hổng & Bug Report chuẩn Test IO / OWASP (`VAPT1 → VAPT2 → VAPT3`):** Scope & IDOR Triage → OWASP Top 10/API Verification → Secure Retest & Báo cáo chuyên sâu PRO.
     - **15 · Phát triển Di động Đa nền tảng (`MOB1 → MOB2 → MOB3`):** UI & Navigation → State/Offline/API → Hiệu năng & Phát hành Store PRO.
     - **16 · Kỹ thuật Dữ liệu & System Design PRO (`DE1 → DE2 → DE3`):** ETL/SQL → Streaming/Caching/Queue → Thiết kế hệ thống chịu tải cao PRO.
     - **17 · An ninh Mạng Không dây & Kiểm định Wi-Fi PRO PREMIUM (`WIFI1 → WIFI2 → WIFI3`):** Lấy cảm hứng từ kiến trúc công cụ mở `martin-olivier/airgorah` (Rust + GTK4 + tách quyền Polkit) — kiểm định thụ động 802.11, phòng thủ `802.11w PMF` chống Deauth, bảo vệ 4-Way Handshake/PMKID bằng `WPA3-SAE / 802.1X`, phát hiện Rogue AP / Evil Twin trên WIDS.
   - Mỗi khóa hiển thị bộ chip **kỹ năng cốt lõi kiểu roadmap.sh**, điều kiện tiên quyết, dự án & quy chế thi; khóa chưa phát hành hiển thị trung thực trạng thái kế hoạch.
4. **Sáu phòng thực hành M1 tương tác thật (`/learn/rooms/[slug]`):**
   - **`/learn/rooms/web1-01`:** Soạn HTML + parser cây phần tử an toàn + xem trước React AST (không `dangerouslySetInnerHTML`, chặn `<script>`/`on*`/`javascript:`), kiểm ngữ nghĩa `<main>`, `<h1>`, `<p>`, `<a href="#...">`, thử Tab/Enter nhảy focus, 3 cấp gợi ý & lưu nháp cục bộ.
   - **`/learn/rooms/js1-01`:** Soạn JavaScript chạy bằng **bộ diễn giải tập con an toàn giới hạn 4.000 bước (không `eval`, không `Function`, không `vm`)**, 6 ca công khai + 7 ca chống hardcode + 1 ca tự viết + giải thích.
   - **`/learn/rooms/sec1-01`:** Mô phỏng đổi xác thực 2 bước (`D1`, `D2`, `D3`, `R1`) không thu mật khẩu/OTP thật; bẫy hỗ trợ giả, nhánh thử lỗi F2, chặn gỡ F1 sớm, chấp nhận cả 2 thứ tự dọn dẹp sau khi thử F2 thành công.
   - **`/learn/rooms/vapt1-01` (MỚI — Kiểm thử lỗ hổng chuẩn Test IO / OWASP):** Nhật ký HTTP hoàn toàn giả lập (`hocvien.internal.example`) gồm 3 mẫu (In-Scope hợp lệ, In-Scope IDOR `sub_102`, Out-of-Scope `/admin/billing/export`). Chấm 5 tiêu chí: tuân thủ Scope (chặn kiểm thử ngoài phạm vi & quét gây tải), phân loại OWASP A01 (IDOR/BOLA), đánh giá mức Cao (High), chọn bản vá server + Postgres RLS (từ chối vá giả ẩn UI/Base64) và báo cáo tái hiện chuẩn Test IO.
   - **`/learn/rooms/ai1-01` (MỚI — Huấn luyện Model AI không rò rỉ):** Trình mô phỏng pipeline ML tất định trên 2.000 mẫu lệch lớp (90/10) kèm **biểu đồ SVG Train Loss vs Validation Loss thời gian thực**. Học viên điều chỉnh tỷ lệ chia `Train/Val/Test`, thứ tự chuẩn hóa (`fit_all_before_split` vs `fit_train_only`), `Learning Rate`, `Epochs` và chỉ số đánh giá (`Accuracy` vs `Precision/Recall/F1`); hệ thống tự phát hiện & trực quan hóa **Data Leakage**, **Overfitting**, **Underfitting**, **Divergence** và bẫy **Accuracy**.
   - **`/learn/rooms/wifi1-01` (MỚI · PRO PREMIUM — An ninh Mạng Không dây kiểu Airgorah):** Giao diện mô phỏng cửa sổ desktop GTK4 tối lấy cảm hứng từ `martin-olivier/airgorah` (Rust + GTK4 + Polkit) hoàn toàn an toàn trong sandbox (5 AP giả lập dùng MAC nội bộ `02:xx`). Học viên thực hành chọn kiến trúc tách quyền Polkit (chặn rủi ro chạy GUI bằng `root`), lọc băng tần 2.4/5 GHz, kiểm tra Client kết nối & bề mặt lộ EAPOL 4-Way Handshake/PMKID, khoanh đúng 3 AP rủi ro IN-SCOPE (cảnh báo đỏ nếu chạm AP hàng xóm `NEIGHBOR-CAFE-5G`), bật lá chắn **IEEE 802.11w PMF** chống Deauth, nâng cấp **WPA3-SAE / 802.1X EAP-TLS + tắt WEP/WPS + tách VLAN IoT**, với đồng hồ chỉ số phòng thủ trực tiếp (`28% → 100%`).
5. **Bộ 5 mẫu chứng chỉ Vector SVG (`/learn/certificates` & `/learn`):**
   - Thiết kế mới **5 phiên bản chứng chỉ hoàn thành nội bộ saigondualuoi** chuẩn tỷ lệ A4 ngang (`1120×792` SVG vector sắc nét, hỗ trợ đầy đủ dấu tiếng Việt, mở xem trước cho cả khách):
     1. **Cơ bản (Foundation)** — Emerald Circuit
     2. **Nâng cao (Advanced)** — Cobalt Architect
     3. **Chuyên sâu (PRO Mastery)** — Obsidian Gold
     4. **Bảo mật & AI (Cyber × AI)** — Cyber Neon Shield
     5. **An ninh Không dây (Wi-Fi PRO)** — Cyber Radar Gold
   - Hỗ trợ nhập tên tiếng Việt xem thử trực tiếp; mọi mẫu xem trước đều đóng dấu trung thực **“MẪU XEM TRƯỚC · CHƯA CẤP CHÍNH THỨC”** và ghi rõ đây là chứng nhận hoàn thành nội bộ saigondualuoi (cấp chính thức kèm mã xác minh `/verify/[code]` ở mốc M3).
6. **Các công cụ & lớp bảo vệ được bảo toàn:**
   - `/studio` (100 mẫu / 44 Pro), `/pricing`, `/music`, `/producer`, `/games`, `/arena`, `/security`, `/privacy`, `/settings/profile`, `/admin`, `/admin/academy` (`is_admin` + `aal2`), `/verify/[code]` (`noindex`, `force-dynamic`).
   - Toàn bộ route mạng xã hội cũ (`/feed`, `/videos`, `/friends`, `/messages/*`, `/notifications`, `/posts/*`, `/saved`, `/profile/*`, `/shop`, `/demo/feed`) chuyển `307 /learn` trên `GET/HEAD` và `410 Gone` trên non-GET; Server Actions xã hội đã khóa ở server.

---

## 2. Kết quả kiểm thử (7/7 lệnh tự động PASS — 0 lỗi, 0 cảnh báo)

| Bộ kiểm tra | Môi trường | Kết quả | Chi tiết xác minh |
|---|---|---|---|
| `npm.cmd run typecheck` | Offline | **PASS** | `tsc --noEmit` 0 lỗi |
| `npm.cmd run lint` | Offline | **PASS** | `eslint .` 0 lỗi, 0 cảnh báo |
| `npm.cmd run check:studio` | Offline | **PASS** | 100 mẫu, 44 Pro, 505 trang PPTX (không hỏng Studio) |
| `npm.cmd run check:academy-content` | Offline | **PASS (5/5)** | 17 lộ trình, 52 khóa có kỹ năng chi tiết, `Cơ bản/Nâng cao/PRO`, 57 phòng giữ đủ 48 phòng gốc + 9 phòng mới & 36 phòng SEC, đồ thị tiên quyết không vòng lặp, 6 phòng M1 đủ 100 điểm/3 gợi ý/nguồn, tìm kiếm không dấu + `airgorah` + `wpa3` + `test io` + `train model` chuẩn |
| `npm.cmd run check:academy` | Offline | **PASS (16/16)** | M0 nav 4 mục & chặn route xã hội + toàn bộ ca biên/bẫy cho `WEB1-01`, `JS1-01`, `SEC1-01`, `VAPT1-01`, `AI1-01` và `WIFI1-01` PRO |
| `npm.cmd run check:security` | Offline / PGlite | **PASS** | 35/35 kiểm tra Auth/OTP/OAuth/Recovery/CAPTCHA + 10/10 migration `001–010` + chính sách MFA/RLS/Storage |
| `npm.cmd run build` | Production build | **PASS** | 37/37 route biên dịch sạch; `/learn` First Load JS 141 kB |
| Trình duyệt UAT (`L01, L03, L04, L08, L09`) | Browser live | **NOT RUN (tự động)** | `DevToolsActivePort` tắt trên máy; đã mở local `http://127.0.0.1:3000/learn` & deploy live để nghiệm thu trực tiếp |

---

## 3. Thống kê phòng thực hành (Trung thực — Không tạo bài rỗng)

| Khóa | Đã mở thử (M1) | Mới có đặc tả kế hoạch | Tổng đặc tả |
|---|---:|---:|---:|
| **WEB1** | **1** (`WEB1-01`) | 5 (`WEB1-02..06`) | 6 |
| **JS1** | **1** (`JS1-01`) | 5 (`JS1-02..06`) | 6 |
| **SEC1** | **1** (`SEC1-01`) | 8 (`SEC1-02..09`) | 9 |
| **VAPT1** | **1** (`VAPT1-01`) | 2 (`VAPT1-02..03`) | 3 |
| **AI1** | **1** (`AI1-01`) | 2 (`AI1-02..03`) | 3 |
| **SEC2 · SEC3 · SEC4** | 0 | 27 (`SEC2..4`) | 27 |
| **41 khóa còn lại (16 lộ trình)** | 0 | Khung lộ trình + kỹ năng chi tiết (M3–M5) | 0 phòng chi tiết |
| **Tổng cộng** | **5** | **49** | **54** |

---

## 4. Phần chưa làm & bước tiếp theo (M2 → M5)

- **Chưa chạy live DB mới:** Bản SQL khóa quyền bảng xã hội cũ (`docs/academy/SOCIAL_DECOMMISSION_PLAN.md`) chưa áp lên Supabase production; giữ nguyên migration `001–010`.
- **M2 tiếp theo:** Thiết kế & kiểm thử PGlite migration `011_academy_core.sql` (tiến độ đám mây, ghi danh, nháp có `revision`, nộp bài idempotent, chấm điểm & phân quyền học viên/tác giả/người chấm/admin AAL2 + `account_requires_mfa`), cùng Server Actions `src/app/actions/academy/*`.
- **M3 → M5:** Hoàn thiện 18 phòng còn lại của WEB1/JS1/SEC1, dự án cuối khóa, kỳ thi, cấp chứng nhận PDF/QR xác minh chính thức, 27 phòng SEC2–SEC4 và các phòng thực hành sâu cho VAPT/AI/Mobile/Data PRO.
