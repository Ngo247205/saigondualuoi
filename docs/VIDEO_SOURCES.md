# VIDEO_SOURCES — Khảo sát nguồn kỹ thuật, giấy phép và quyết định Engine Video Studio

**Dự án:** `saigondualuoi` (nhánh `feat/video-academy-night`, xuất phát từ `0f6fb12`)
**Ngày kiểm tra trực tiếp:** 26/12/2026
**Nguyên tắc bản quyền & bảo mật:** Không sao chép mã nguồn AGPL, không sao chép UI/nhãn hiệu/template thương mại, không chạy script cài đặt từ bài đăng bên ngoài, không tải nhạc từ YouTube/Spotify/TikTok, không bật `COOP/COEP` toàn ứng dụng (bảo vệ OAuth), không đưa runtime Python/GPU vào Next.js trên Vercel.

---

## 1. Bảng khảo sát các nguồn tham khảo

| # | Nguồn & URL | Ngày xem | Tag / SHA / Phiên bản | Đường dẫn LICENSE | Giấy phép (Mã & Tài sản) | Chức năng áp dụng | Phần tự viết hoàn toàn | Lý do loại / Lưu ý pháp lý |
|---|---|---|---|---|---|---|---|---|
| 1 | **Lenote (`@ks40m`)** — https://lenote.dev/@ks40m | 26/12/2026 | Chưa xác minh (SPA shell, HTTP 200, 133.592 bytes) | Không công bố trên trang SSR | Chưa xác minh | Không sử dụng mã hay lệnh | Không trích xuất từ nguồn này | Trang trả về khung SPA *“Đang mở Lenote… Đăng nhập để lưu tri thức”*, không chứa liên kết GitHub công khai trong HTML. Ghi nhận **chưa xác minh**, tuyệt đối không lấy script cài đặt. |
| 2 | **OpenMontage** — https://github.com/OpenMontageInc/OpenMontage (đích chuyển hướng của `calesthio/OpenMontage`) | 26/12/2026 | `main` · `cdf36a075870` | `LICENSE` (`https://github.com/OpenMontageInc/OpenMontage/blob/main/LICENSE`) | **AGPL-3.0** (copyleft mạnh qua mạng); phụ thuộc Python/GPU/Remotion/FFmpeg | Chỉ tham khảo **khái niệm phân tách** kịch bản → phân cảnh → danh sách tài sản → tác vụ render (`schemas/`, `pipeline_defs/`) | Tự thiết kế schema JSON phân cảnh cục bộ (`storyboard.ts`) và quy tắc phân tích câu lệnh không gọi mô hình ngoài | **Loại mã nguồn & runtime:** AGPL-3.0 không tương thích nhúng trực tiếp nếu không phát hành toàn bộ dịch vụ dưới AGPL; đồng thời dùng Python/GPU/agent cloud không phù hợp Vercel Next.js và nguyên tắc không gửi dữ liệu người dùng ra ngoài. |
| 3 | **OpenCut** — https://github.com/OpenCut-app/OpenCut | 26/12/2026 | `main` · `e66801077856` | `LICENSE` (`https://github.com/OpenCut-app/OpenCut/blob/main/LICENSE`) | **MIT** (`apps/web`, `crates/media` Rust rewrite) | Tham khảo mô hình thao tác timeline (split tại playhead, trim hai đầu, snap toggle, phím tắt ngoài ô nhập, command undo/redo theo từng thao tác kéo) | Tự viết toàn bộ engine timeline, command history và giao diện React/Tailwind bằng TypeScript trong `src/lib/video-studio/` và `src/components/video-studio/` | Không nhúng Rust core/Tauri desktop; không sao chép giao diện hay nhãn hiệu OpenCut/CapCut. |
| 4 | **Mediabunny** — https://github.com/Vanilagy/mediabunny · https://mediabunny.dev/ | 26/12/2026 | `npm mediabunny@1.66.8` · `main` `b9841632e89f` | `LICENSE` (`https://github.com/Vanilagy/mediabunny/blob/main/LICENSE`) | **MPL-2.0** (weak copyleft theo file, cho phép sử dụng thương mại/đóng gói không cần đổi giấy phép dự án chính; 0 dependency runtime, chỉ kèm `@types/dom-webcodecs` MIT) | **Chọn làm thư viện mux/demux & media I/O chính:** `Input`, `BlobSource`, `ALL_FORMATS`, `CanvasSink`, `AudioBufferSink`, `Output`, `Mp4OutputFormat`, `WebMOutputFormat`, `BufferTarget`, `CanvasSource`, `AudioSampleSource`, `canEncodeVideo`, `canEncodeAudio` | Tự viết schema dự án (micro giây), bộ dựng khung hình chung cho Preview & Export (`renderer.ts`), bộ trộn âm lượng/fade/trim (`audio-mixer.ts`), 6 mẫu có nhịp dựng riêng (`templates.ts`), trình phân tích SRT/VTT an toàn (`captions.ts`), IndexedDB persistence (`storage.ts`) và toàn bộ UI Desktop/Mobile | Giữ nguyên thư viện không chỉnh sửa file nguồn của `mediabunny`; khóa phiên bản chính xác `1.66.8` trong `package.json`; tách bundle bằng `dynamic import()` trong `/video-studio`. |
| 5 | **WebCodecs API (MDN)** — https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API | 26/12/2026 | Chuẩn trình duyệt W3C | CC-BY-SA 2.5 (tài liệu MDN) | API chuẩn trình duyệt, không cần dependency | Kiểm tra năng lực mã hóa/giải mã phần cứng (`VideoEncoder`, `AudioEncoder`, `VideoFrame`), giải phóng frame sau từng bước | Tự viết lớp kiểm tra năng lực thiết bị trước khi render (`export.ts`) | Không cần COOP/COEP hay `SharedArrayBuffer`, tương thích tuyệt đối với OAuth & Vercel. |
| 6 | **ffmpeg.wasm** — https://github.com/ffmpegwasm/ffmpeg.wasm | 26/12/2026 | `main` · `60210d087f98` | `LICENSE` (`https://github.com/ffmpegwasm/ffmpeg.wasm/blob/main/LICENSE`) | **MIT** (wrapper) + **LGPL/GPL** (tùy bản build FFmpeg core WASM) | Phương án dự phòng về kiến trúc nếu thiết bị không có WebCodecs | Không cài vào `package.json` | **Loại khỏi bundle mặc định:** Bản core nặng (~30 MB), bản đa luồng cần `COOP/COEP` (`SharedArrayBuffer`) làm ảnh hưởng popup/redirect OAuth và embed bên thứ ba; hiệu năng chậm hơn WebCodecs phần cứng nhiều lần. Khi thiết bị thiếu codec, Studio thông báo rõ trước khi render thay vì tự tải WASM nặng. |

---

## 2. Quyết định Engine & Bằng chứng thử nghiệm clip 3 giây (Codec Spike)

Trước khi xây dựng giao diện Video Studio, đã thực hiện bài thử nghiệm mã hóa, ghép container (mux), giải mã lại trong trình duyệt và giải mã độc lập bằng `ffprobe` / `ffmpeg` trên clip dọc **720×1280 @ 30 FPS, thời lượng 3,0 giây** (đổi màu nền Đỏ → Lục → Lam ở mốc 1,0s và 2,0s, có chữ tiếng Việt có dấu `"Sài Gòn Dưa Lưới"` và tiếng bíp 1000 Hz bắt đầu đúng `t = 1,0000s`).

### Kết quả đo thực tế (26/12/2026, Windows 11, Node v24.22.0)

| Trình duyệt kiểm thử | Định dạng | Codec thực tế (`ffprobe`) | Độ phân giải | Thời lượng video (`ffprobe`) | Kích thước tệp | Mốc tiếng bíp đo được (`ffmpeg` PCM) | Độ lệch A/V (mục tiêu < 100 ms) | Kết quả |
|---|---|---|---|---|---|---|---|---|
| **Google Chrome (System)** | MP4 | `h264` + `aac` (48 kHz, stereo) | `720×1280` | `3.000000s` (container `3.008s`) | 258.230 B | `1.0000s` | **0,0 ms** | **PASS** |
| **Google Chrome (System)** | WebM | `vp9` + `opus` (48 kHz, stereo) | `720×1280` | `3.020000s` | 133.479 B | `1.0000s` | **0,0 ms** | **PASS** |
| **Playwright Chromium 1255** | MP4 | `h264` + `aac` (48 kHz, stereo) | `720×1280` | `3.000000s` (container `3.008s`) | 189.177 B | `1.0000s` | **0,0 ms** | **PASS** |
| **Playwright Chromium 1255** | WebM | `vp9` + `opus` (48 kHz, stereo) | `720×1280` | `3.020000s` | 140.088 B | `1.0000s` | **0,0 ms** | **PASS** |

### Kết luận kỹ thuật
1. **Engine được chọn:** `mediabunny@1.66.8` (MPL-2.0) kết hợp WebCodecs API của trình duyệt, tải động qua `import("mediabunny")` chỉ trong `/video-studio`.
2. **Thứ tự ưu tiên xuất file:**
   - Ưu tiên **MP4 (`video/mp4`, H.264 `avc` + AAC `aac`)** sau khi gọi `canEncodeVideo` & `canEncodeAudio` xác nhận hỗ trợ.
   - Tự động chuyển sang **WebM (`video/webm`, VP9/VP8 + Opus)** nếu trình duyệt chỉ hỗ trợ bộ mã hóa mở.
   - Đuôi tệp (`.mp4`/`.webm`), MIME thực tế và container header luôn khớp nhau; tuyệt đối không đổi đuôi giả.
3. **An toàn & Riêng tư:** 100% xử lý cục bộ trên thiết bị người dùng, không gửi file lên máy chủ, không thêm header `COOP/COEP` toàn cục, giải phóng mọi `VideoFrame`/`AudioSample`/Object URL ngay sau khi dùng.
