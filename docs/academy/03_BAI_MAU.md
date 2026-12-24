# 03 · Ba phòng mẫu phải làm trước

[Bản giao chính](../ANTIGRAVITY_ACADEMY.md) · [Danh sách mã phòng](02_PHONG_THUC_HANH.md)

Đây là hướng dẫn biên soạn cho nhà phát triển và giảng viên. Dữ liệu ví dụ dưới đây là công khai, chỉ dùng cho luyện tập và kiểm thử. Không dùng làm ngân hàng đề thi bí mật. Không render nguyên file hướng dẫn cho học viên.

## WEB1-01 · Trang học đầu tiên · 20 phút

**Sản phẩm** là một trang giới thiệu lớp có mục lục nhảy đến lịch học. Học viên chưa cần biết CSS. Sau bài phải giải thích được vì sao tiêu đề, đoạn văn và liên kết là ba loại thông tin khác nhau.

**Mở bài trên màn hình** — “Bạn nhận lời làm một trang cho câu lạc bộ. Người đọc cần biết tên lớp, lớp dạy gì và tìm lịch mà không phải cuộn cả trang. Hãy dùng phần tử HTML để trình duyệt nhận ra đúng vai trò của từng đoạn.”

**Giải thích ngắn.** Phần tử `main` bao quanh nội dung chính. `h1` đặt tên trang. `p` chứa đoạn văn. Liên kết tới `#dia-diem` tìm phần tử có `id="dia-diem"` trong cùng tài liệu. Hai dấu `#` trong giá trị `href` hoặc viết cả `#` vào `id` đều làm sai liên kết mẫu này. Ví dụ minh họa dùng chủ đề “Địa điểm”, đề thật dùng “Lịch học”.

**Trình soạn thảo** chỉ chỉnh phần nội dung HTML. Khung ngôn ngữ, charset và viewport có sẵn. Mã ban đầu được giữ nguyên khi chuyển tab.

```html
<div>
  <div>Web cho người mới</div>
  <div>Mỗi tuần chúng ta cùng làm một trang nhỏ.</div>
  <span>Xem lịch học</span>
  <section>
    <h2>Lịch học</h2>
    <p>Thứ bảy, 9 giờ sáng.</p>
  </section>
</div>
```

| Bước | Học viên làm | Bằng chứng máy kiểm | Điểm |
|---|---|---|---:|
| 1 | Chọn vùng chính của trang | Có đúng một main chứa nội dung chính, theo quy ước bài | 20 |
| 2 | Đặt tên lớp làm tiêu đề chính | Một h1 có tên lớp trong main, trước h2 lịch | 20 |
| 3 | Đánh dấu đoạn giới thiệu | Đoạn p riêng có nội dung giới thiệu, không tính p vốn có trong section | 15 |
| 4 | Tạo liên kết “Xem lịch học” đến lịch thật | Thẻ a có tên đọc được, href nội bộ trỏ duy nhất tới section lịch hoặc heading của nó | 30 |
| 5 | Chạy thử và kiểm tra bàn phím | Demo cách đặt focus, Tab, Enter. Trong M1 chấm cấu trúc liên kết dùng được và câu giải thích về focus. Chỉ đánh giá hành vi thực nếu đã có kiểm thử trình duyệt cách ly hoặc người duyệt | 15 |

Bắt buộc 1, 2 và 4. Phân tích cây HTML bằng thư viện tin cậy, áp giới hạn độ sâu/kích thước và tập thẻ được hỗ trợ. Không chấm bằng cách tìm chuỗi. Bỏ khoảng trắng thừa, chấp nhận tên ID khác ví dụ và thứ tự thuộc tính khác nhau. Cảnh báo nội dung không được phép trước khi dựng xem trước.

- Nếu học viên tăng cỡ chữ bằng div, hiển thị “Chữ đã to hơn. Trình đọc màn hình vẫn chưa tìm thấy tiêu đề chính. Xem lại phần tử mang vai trò tiêu đề.”
- Nếu href chưa có đích, tô sáng đúng thuộc tính, nêu “Hãy so phần sau dấu # với id của phần Lịch học”. Nếu có hai ID trùng, cho biết số đích tìm được.
- Gợi ý 1 hỏi trình duyệt nên gọi vùng nội dung lớn nhất là gì. Gợi ý 2 minh họa h1 và p bằng một trang khác. Gợi ý 3 đưa cặp liên kết và đích “Địa điểm”, yêu cầu tự áp vào lịch.
- Câu tự kiểm “Đổi chữ của liên kết có làm đổi nơi nó dẫn tới không?” Phản hồi giải thích tên đọc được và địa chỉ đích có hai nhiệm vụ. Bài chuyển ngữ cảnh yêu cầu thêm liên kết “Xem học phí” đến mục mới.
- Test biên soạn gồm starter chưa đạt, lời giải có ID khác vẫn đạt, liên kết chỉ có trong comment không tính, thiếu đích không đạt, hai phần tử cùng ID không đạt, hình thức chữ đẹp nhưng thiếu ngữ nghĩa không đạt.

## JS1-01 · Tính thời gian học · 20 phút

**Tình huống** — “Bạn có kế hoạch học 45 phút. Sau 18 phút ứng dụng phải báo còn 27 phút. Nếu bạn học vượt kế hoạch, màn hình chỉ hiển thị 0.”

**Kiến thức** gồm tham số, trả về bằng `return`, so sánh, điều kiện, số nguyên và phân biệt chuỗi với số. Minh họa bằng hàm tính ghế trống của phòng đọc. Giải thích rằng in kết quả ra màn hình và trả về kết quả cho hàm khác sử dụng là hai việc khác nhau.

**Hợp đồng** — `remaining(total, done)` nhận hai số nguyên an toàn không âm. Trả về số phút còn lại với mức thấp nhất là 0. Nếu một tham số sai kiểu, âm hoặc không phải số nguyên an toàn, trả về `null`. Không tự đổi kiểu dữ liệu, không thay đổi trạng thái khác.

```js
function remaining(total, done) {
  // Kiểm tra hai đầu vào trước khi tính.
  // Khi hoàn thành sớm hoặc muộn, kết quả không được âm.
  return null
}
```

| Ca luyện hiển thị | Kết quả | Phản hồi khi sai |
|---|---:|---|
| `remaining(45, 18)` | 27 | So lại thứ tự kế hoạch và thời gian đã học |
| `remaining(25, 25)` | 0 | Vừa đủ cũng là hoàn thành |
| `remaining(15, 19)` | 0 | Kết quả không được âm |
| `remaining(0, 0)` | 0 | Phân biệt số 0 với giá trị bị thiếu |
| `remaining("30", 3)` | null | Hợp đồng đòi số, không dựa vào phép ép kiểu ngầm |
| `remaining(10, -1)` | null | Kiểm tra cả hai tham số |

Bước 1 dự đoán kết quả trước khi chạy. Bước 2 viết trường hợp thông thường. Bước 3 xử lý ngưỡng và dữ liệu lỗi. Bước 4 tự thêm một ca chưa có và giải thích. Nút “Chạy thử” chỉ chạy bộ con JS được hỗ trợ hoặc môi trường cách ly đã duyệt. Nếu chưa có, dùng trình ghép biểu thức có điều kiện, đối sánh ngữ nghĩa bằng bộ diễn giải giới hạn, ghi đúng giới hạn. Không dùng eval trong trang hoặc máy chủ.

Thang điểm gồm kết quả thông thường 25, ngưỡng 25, đầu vào sai 30, một test tự viết 10, giải thích 10. Bắt buộc vượt bộ ca tính toán, ngưỡng và kiểm tra kiểu. Chấp nhận nhiều cách cài đặt. Trình chấm bổ sung dữ liệu khác hằng số ví dụ, kiểm cả số lẻ, dữ liệu thiếu và gọi lặp khi môi trường hỗ trợ. Không gửi các ca thi riêng xuống client.

Gợi ý theo thứ tự “Hàm nhận và trả loại dữ liệu nào?”, “Hãy tách kiểm tra hợp lệ và phép trừ”, “Dùng phép kiểm số nguyên an toàn trước khi giới hạn kết quả dưới”. Bài biến thể đổi sang tính dung lượng còn trống. Khi chuyển tab rồi quay lại vẫn phải thấy mã và kết quả lần chạy gần nhất, có nhãn nếu code hiện tại đã khác bản vừa chạy.

## SEC1-01 · Đổi điện thoại mà vẫn giữ quyền truy cập · 20 phút

**Mục tiêu** là phân biệt thiết bị, phiên đăng nhập và phương thức xác minh. Thực hành duy trì quyền truy cập hợp lệ trong khi loại bỏ thiết bị cũ. Đây là mô hình hư cấu, không thay đổi tài khoản thật. Không cho nhập email, mật khẩu, ảnh QR thật hoặc OTP.

**Tình huống** — “Lan đang dùng một máy tính riêng và sắp giao điện thoại cũ cho cửa hàng. Dịch vụ lớp học giả cho phép đăng ký hai phương thức xác minh cùng lúc. Điện thoại cũ vẫn trong tay Lan. Hãy hướng dẫn Lan chuyển sang máy mới và chứng minh máy cũ không còn cần thiết.”

| Tài sản giả lập | Ban đầu | Kết thúc cần có |
|---|---|---|
| Máy tính riêng D1 | Phiên hợp lệ | Còn một đường quản lý tin cậy hoặc đã kết thúc theo lựa chọn sau khi kiểm tra |
| Điện thoại cũ D2 | Có phương thức F1, còn phiên | Phiên cũ đã kết thúc và F1 được loại sau khi xác minh máy mới |
| Điện thoại mới D3 | Chưa thêm F2 | Đã thêm, xác minh và đăng nhập thử ở phiên mới |
| Kênh phục hồi R1 | Đã thiết lập, trạng thái chưa kiểm tra | Đã kiểm tra theo quy trình mô phỏng, không xuất bí mật ra màn hình |

**Mô hình thao tác** dùng thẻ trạng thái, hộp lựa chọn, nút Kiểm tra và bảng sự kiện. Có nút lên/xuống thay kéo thả. Server hoặc bộ mô phỏng xử lý danh sách hành động từ cùng trạng thái ban đầu. Chấp nhận những thứ tự khác nhau nếu vẫn giữ đúng điều kiện.

1. Chọn thiết bị còn kiểm soát và kiểm tra kênh dự phòng. Ghi nhận đường truy cập còn dùng được. Nếu người học chọn gửi mã cho người tự xưng là hỗ trợ, dừng quyết định đó và giải thích.
2. Thêm F2 mô phỏng từ phiên đủ quyền. Chọn xác minh thành công hoặc thử nhánh lỗi. Khi lỗi, giữ F1 hoạt động, hiển thị trạng thái chưa xong và bước liên hệ chính thức.
3. Mở phiên thử độc lập dùng F2. Hỏi “Thấy F2 trong danh sách có đủ để giao máy cũ chưa?” Giải thích khác biệt giữa đăng ký và đăng nhập thử.
4. Chỉ sau khi F2 đã dùng thành công, loại F1 và kết thúc phiên D2. Cả hai thứ tự đều đúng ở bước này. Nêu rằng bỏ một phương thức và đăng xuất thiết bị là hai loại thay đổi riêng biệt.
5. Đối chiếu bảng cuối và nộp câu giải thích. Bài biến thể đổi tình huống thành mất D2. Không cho học viên áp nguyên quy trình còn giữ D2. Chuyển sang kênh phục hồi chính thức, bảo vệ phiên, báo đầu mối và xác minh sau xử lý.

| Tiêu chí | Điểm | Quy tắc |
|---|---:|---|
| Nhận diện phiên và kiểm tra kênh dự phòng | 15 | Phải chỉ ra đường còn vào được |
| Thêm và xác minh phương thức mới | 20 | Bắt buộc. Không chuyển trạng thái khi xác minh lỗi |
| Thử đăng nhập độc lập trước khi loại phương thức cũ | 25 | Bắt buộc. Bỏ qua bước này không thể đạt |
| Kết thúc phiên D2 và loại F1 | 20 | Bắt buộc cả hai |
| Giải thích, kiểm tra lại và nêu cách xử lý khi mất máy | 20 | Chấm theo rubric. Phản hồi thẳng vào điều còn nhầm |

Gợi ý 1 hỏi Lan còn phương án nào nếu D3 gặp lỗi. Gợi ý 2 tô sáng sự khác nhau giữa “đã thêm” và “đã đăng nhập thử”. Gợi ý 3 cho xem sơ đồ các điều kiện cần trước khi tháo F1. Khi làm sai, giải thích điều kiện bị vi phạm và cho quay lại bước an toàn gần nhất. Không yêu cầu đăng xuất người thật.

## Bằng chứng chung trước khi chấp nhận M1

- Mỗi phòng có bản đúng, bản sai điển hình, trường hợp biên, test làm lại, khôi phục sau tải lại và dùng chỉ bàn phím. Chụp màn hình đề, thao tác sai có giải thích và kết quả sau sửa.
- Hiện thời gian dự kiến riêng với điểm. Khách thấy “Luyện thử trên thiết bị này”. Chưa kết nối backend thì không ghi “Đã đồng bộ”, không tạo thành tích xác thực.
- Với phần tự luận chưa có người chấm, ghi rõ tình trạng chờ. M1 có thể cho xem đáp án giải thích sau tự đánh giá, nhưng không chuyển kết quả tự đánh giá thành điểm chính thức.
