<h1 align="center">
  <a href="https://saigondualuoi.vercel.app/learn">
    <img src="docs/assets/saigondualuoi.svg" width="100%" alt="saigondualuoi · IT Academy · Tech Lab">
  </a>
</h1>

<p align="center">
  <strong>Thực hành CNTT, soạn tài liệu, làm nhạc và dựng video bằng tiếng Việt.</strong>
</p>

<p align="center">
  <a href="https://saigondualuoi.vercel.app/learn"><strong>Học tập</strong></a> ·
  <a href="https://saigondualuoi.vercel.app/producer"><strong>Producer</strong></a> ·
  <a href="https://saigondualuoi.vercel.app/studio"><strong>Tài liệu</strong></a> ·
  <a href="https://saigondualuoi.vercel.app/video-studio"><strong>Video</strong></a>
</p>

## Bắt đầu với một ca trực

**9 giờ sáng, trang web vẫn tải bình thường.** Một phút sau, hàng đợi bắt đầu tăng. Trong [ca trực mô phỏng đầu tiên](https://saigondualuoi.vercel.app/learn/pro/web-defense?lang=vi), bạn theo dõi lượng yêu cầu, xử lý lỗi HTTP 503 và kiểm tra xem người dùng đã truy cập lại được chưa. Mỗi quyết định mất một phút trong mô phỏng. Bạn có thể quay lại mốc trước đó để thử cách khác.

[**saigondualuoi Academy**](https://saigondualuoi.vercel.app/learn/catalog) có 75 khóa học và 80 phòng thực hành thuộc 9 khoa. Bạn có thể bắt đầu với một bài ngắn mà không cần đăng nhập.

| Bạn muốn học gì? | Thử ngay |
| --- | --- |
| HTML và CSS | [Tạo trang cho câu lạc bộ](https://saigondualuoi.vercel.app/learn/rooms/web1-01) với tiêu đề, phần giới thiệu và liên kết đến lịch học. |
| JavaScript | [Viết hàm tính thời gian học còn lại](https://saigondualuoi.vercel.app/learn/rooms/js1-01) và thử trường hợp đã học quá giờ. |
| Luyện theo kỹ năng | [Chọn phòng thực hành](https://saigondualuoi.vercel.app/learn/practice), xem kết quả từng lần làm và đọc giải thích khi gặp lỗi. |

## Producer V2 · Từ bản thu đến Piano Roll

[**Mở phòng Producer**](https://saigondualuoi.vercel.app/producer) để tìm hợp âm, nghe đối chiếu với bản thu và xuất MIDI cho FL Studio. Trình duyệt xử lý âm thanh ngay trên thiết bị.

1. **Chọn tệp** MP3, WAV, OGG, M4A hoặc FLAC mà bạn có quyền sử dụng. Giới hạn mỗi tệp là 60 MB. Với bản thu dài hơn 12 phút, hãy chọn đoạn cần phân tích.
2. **Kiểm tra kết quả** trên Piano Roll. Nghe riêng bản gốc, riêng hợp âm hoặc cả hai. Nếu hợp âm đổi sớm hoặc muộn, chỉnh lại ranh giới đoạn trước khi xuất.
3. **Xuất MIDI** cho toàn bài hoặc vùng chọn. Chọn *Hợp âm + Bass* để có hai kênh riêng, sau đó dùng *File → Import → MIDI file* trong FL Studio.

[![Piano Roll của Producer V2 với dạng sóng, nhãn hợp âm, nốt hợp âm màu xanh và bass màu tím](docs/assets/producer-v2.png)](https://saigondualuoi.vercel.app/producer)

*Ví dụ trên web với tệp âm thanh tổng hợp 18 giây. Độ chính xác nhận diện phụ thuộc vào bản thu và cách phối khí.*

Khi thấy “Chưa lưu được”, hãy thử lưu lại hoặc **tải bản sao JSON** trước khi đóng tab. Giữ tệp âm thanh gốc để nối lại khi mở dự án. CSV thô dùng để đối chiếu kết quả nhận diện ban đầu, còn MIDI phản ánh các chỉnh sửa của bạn.

## Các công cụ khác

- **[Slide & Word](https://saigondualuoi.vercel.app/studio)** giúp bạn chia đề cương thành các trang, chọn mẫu và xuất bản trình chiếu PowerPoint hoặc tài liệu Word.
- **[Diagram Design](https://saigondualuoi.vercel.app/studio/diagram)** chuyển các ý thành sơ đồ quy trình, cây phân cấp hoặc dòng thời gian. Bạn có thể tải ảnh SVG hoặc PNG.
- **[Video Studio](https://saigondualuoi.vercel.app/video-studio)** cho phép ghép cảnh, chỉnh thời lượng, thêm phụ đề tiếng Việt và xuất MP4 hoặc WebM tùy trình duyệt.
- **[VoiceStudio](https://saigondualuoi.vercel.app/music/voice)** hỗ trợ nghe thử kịch bản, lọc âm và cân mức giọng nói trước khi xuất WAV.

Bạn cũng có thể [mở thư viện nhạc](https://saigondualuoi.vercel.app/music) hoặc [chơi một ván game](https://saigondualuoi.vercel.app/games) ngay trên web.

## Chạy dự án trên máy

> **Lưu ý về phiên bản**
>
> Nhánh `main` có [trình soạn hợp âm và tách giọng](src/components/producer/producer-studio.tsx). Tính năng phân tích MP3 toàn bài và phục hồi bản nháp của Producer V2 trong ảnh hiện chỉ có trên [bản web](https://saigondualuoi.vercel.app/producer).

Cài **Node.js 20.9 trở lên**, npm và Git. Mở terminal trong thư mục bạn dùng để lưu dự án.

```bash
git clone https://github.com/Ngo247205/saigondualuoi.git
cd saigondualuoi
npm ci
npm run dev
```

Truy cập [localhost:3000/learn](http://localhost:3000/learn) để học thử. Nếu máy chủ dùng cổng khác, dùng địa chỉ mà Next.js in trong terminal. Trên Windows, có thể thay `npm` bằng `npm.cmd` trong PowerShell.

<details>
<summary><strong>Kết nối tài khoản và dữ liệu với Supabase</strong></summary>

Dùng một dự án Supabase riêng cho môi trường phát triển. Sao chép [`.env.example`](.env.example) thành `.env.local` ở thư mục gốc rồi điền các biến sau.

- `NEXT_PUBLIC_SUPABASE_URL` là URL của dự án thử nghiệm.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` là khóa công khai dành cho trình duyệt.
- `NEXT_PUBLIC_SITE_URL` là URL máy chủ cục bộ, mặc định là `http://localhost:3000`.

Với cơ sở dữ liệu mới, đọc các [tệp migration](supabase/migrations) và áp dụng theo thứ tự thời gian trên dự án thử. Khởi động lại máy chủ sau khi sửa biến môi trường. Xem [hướng dẫn đăng nhập](docs/AUTH_PROVIDERS_SETUP.md) và [bảo mật tài khoản](docs/SECURITY_SETUP.md) để cấu hình OAuth, xác nhận email và xác minh hai bước.

Không đưa `.env.local`, khóa dịch vụ, mật khẩu, cookie hoặc dữ liệu người dùng lên GitHub. Biến có tiền tố `NEXT_PUBLIC_` có thể xuất hiện trong mã trình duyệt.

</details>

<details>
<summary><strong>Kiến trúc và các thư mục chính</strong></summary>

Ứng dụng dùng Next.js App Router, React và TypeScript. Giao diện dùng Tailwind CSS và Radix UI. Supabase cung cấp xác thực, PostgreSQL và lưu trữ tệp.

- [Các trang](src/app) và [cấu hình điều hướng](src/lib/navigation.ts)
- [Dữ liệu học tập](src/lib/academy) và [giao diện phòng thực hành](src/components/academy)
- [Trình soạn tài liệu](src/components/studio) và [trình dựng video](src/components/video-studio)
- [Giao diện Producer](src/components/producer) và [xử lý hợp âm, MIDI](src/lib/producer-music.ts)
- [Kịch bản kiểm thử](scripts) và [danh sách lệnh npm](package.json)

</details>

<details>
<summary><strong>Kiểm tra trước khi gửi thay đổi</strong></summary>

Chạy các lệnh từ thư mục gốc. Dừng máy chủ phát triển trước khi chạy bản dựng để hai tiến trình không ghi đồng thời vào `.next`.

```bash
npm run typecheck
npm run lint
npm run check:academy-content
npm run check:academy
npm run check:studio
npm run check:video-studio
npm run check:security
npm run build
```

`npm run check:rls` cần môi trường Supabase thử nghiệm có dữ liệu kiểm thử riêng. Chỉ chạy lệnh này và `npm run seed` trên dự án thử nghiệm tách biệt với dữ liệu thật.

</details>

## Đóng góp

Đọc [hướng dẫn đóng góp](CONTRIBUTING.md) trước khi mở pull request. Khi báo lỗi, ghi rõ trang, trình duyệt, các bước tái hiện, kết quả mong đợi và kết quả thực tế. Với lỗi âm thanh, dùng đoạn thu thử mà bạn được phép chia sẻ. Che thông tin cá nhân trong ảnh chụp.

[Nhật ký dự án](PROJECT_STATUS.md) · [Lộ trình phát triển](docs/PROJECT_ROADMAP_AND_QA.md) · [Điều khoản sử dụng](https://saigondualuoi.vercel.app/policies/terms) · [Quyền riêng tư](https://saigondualuoi.vercel.app/policies/privacy)

<p align="center">
  <a href="https://saigondualuoi.vercel.app/learn"><img src="docs/assets/brand-mark.svg" width="42" height="42" alt="Trang chủ saigondualuoi"></a>
</p>
