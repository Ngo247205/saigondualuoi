# 02 · Danh sách giao việc cho 48 phòng

[Bản giao chính](../ANTIGRAVITY_ACADEMY.md) · [Ba phòng mẫu](03_BAI_MAU.md) · [Dữ liệu JSON cho Antigravity](rooms.plan.json)

Đây là **48 yêu cầu biên soạn và triển khai**. Không nhập thẳng chúng thành bài đã xuất bản. File JSON là bảng công việc cùng nội dung, chưa có đề thật hoặc đáp án thi. Khi nhận việc, tạo một hàng theo mã phòng trong trạng thái dự án. Mỗi phòng phải có người soạn, người duyệt, phiên bản và kiểm thử riêng. Ước lượng phút dành cho phòng, chưa tính dự án và thi.

| Khóa | Số phòng | Phút dự kiến | Mốc |
|---|---:|---:|---|
| WEB1 | 6 | 170 | M1 thử phòng 01, M3 đủ khóa |
| JS1 | 6 | 175 | M1 thử phòng 01, M3 đủ khóa |
| SEC1 | 9 | 245 | M1 thử phòng 01, M3 đủ khóa |
| SEC2 | 9 | 365 | M4 |
| SEC3 | 9 | 390 | M4 |
| SEC4 | 9 | 455 | M4 |

Đi theo thứ tự mã trong khóa. Mở phòng đọc thử, khóa nộp chính thức theo kỹ năng tiên quyết. Ba phòng 01 của WEB1, JS1 và SEC1 mở thử từ M1. Với phòng cần trình chấm phức tạp, có thể chấm thủ công theo rubric và hiển thị “Chờ người chấm” cho đến khi có kết quả.

### Nguyên tắc riêng cho 36 phòng an toàn thông tin

- Dùng doanh nghiệp, trường học, danh tính và bản ghi tổng hợp. Mỗi gói thực hành có mô tả nguồn, từ điển cột, múi giờ, dữ liệu gốc chỉ đọc, bản làm việc có nút làm lại và kết quả đối chiếu nội bộ. Tất cả lựa chọn chỉ tác động mô hình. Không yêu cầu người học nhập mật khẩu, OTP, địa chỉ đích hay tải lên nhật ký thật.
- Bài cơ bản dùng trình mô phỏng chọn và sắp xếp, bảng quyền, lọc dữ liệu. Bài nâng cao phải yêu cầu sản phẩm có thể đọc lại, quyết định có căn cứ, giới hạn bằng chứng và cách kiểm tra sau xử lý. Mỗi thao tác kéo thả đều có phương án bàn phím.
- Tập trung phòng thủ, lập trình an toàn, giám sát, ứng phó và phục hồi. Không triển khai môi trường truy cập máy thật để học tấn công, dò quét, khai thác, lấy thông tin đăng nhập hay phát tán mã độc. Không sao chép bài lab hoặc đáp án bên ngoài.
- Dùng [NIST NICE](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center) để mô tả công việc, kiến thức và kỹ năng. Đối chiếu [NIST CSF](https://www.nist.gov/cyberframework) cho quản trị rủi ro và [OWASP ASVS](https://asvs.owasp.org/) cho yêu cầu an toàn ứng dụng. Giảng viên ghi rõ yêu cầu nào thực sự được dạy, phiên bản, nguồn và tiêu chí đo được. Đây là nguồn tham khảo, không phải đơn vị đồng cấp chứng nhận.

## WEB1 · Làm web từ trang trắng

### Cấu trúc, biểu mẫu và bố cục

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| WEB1-01 · 20 | **Trang học đầu tiên**. Một trang trắng và nội dung lớp học | Viết main, h1, đoạn giới thiệu và liên kết nội bộ đến lịch | Nội dung đúng quan hệ, đích tồn tại, liên kết có tên. Chữ lớn giả tiêu đề không đạt |
| WEB1-02 · 25 | **Nội dung có cấu trúc**. Đề cương 3 buổi, ảnh nội dung và ảnh trang trí tại chỗ | Tạo section, heading, danh sách, văn bản thay thế theo ngữ cảnh | Đọc được khi ẩn ảnh. Không dùng cùng alt cho mọi ảnh hoặc nhảy thứ bậc vô lý |
| WEB1-03 · 30 | **Đăng ký có thể dùng bằng bàn phím**. Form mẫu với trường tên, email, lựa chọn buổi | Gắn label, nhóm lựa chọn, báo lỗi tại trường và nút gửi mô phỏng | Tab theo trật tự, nhập sai có lời giải thích, không truyền dữ liệu. Placeholder không thay được label |
| WEB1-04 · 25 | **CSS có hệ thống**. Thẻ khóa học và bảng yêu cầu khoảng cách, màu, kích cỡ | Áp dụng biến CSS, box sizing, focus rõ, xử lý tiêu đề dài | Đạt kiểu tính toán và độ đọc. Không ép chiều cao cắt chữ hoặc ẩn viền focus |
| WEB1-05 · 35 | **Lưới tự thích ứng**. 6 khóa tên dài ngắn khác nhau | Hiển thị 1, 2, 3 cột ở 360, 768, 1280 px, co ảnh và bọc chữ | Không tràn trang ở cả ba chiều rộng. Ẩn bớt khóa để vừa khung không đạt |
| WEB1-06 · 35 | **Kiểm tra trước khi xuất bản**. Trang mẫu có lỗi nhãn, heading, ảnh, kích thước | Sửa và nộp bảng kiểm trước/sau, thử phóng to và thao tác bàn phím | Tất cả nội dung còn đọc được, không bẫy focus, có kiểm thủ công bên cạnh kết quả máy |

## JS1 · JavaScript từ bước đầu

### Hàm, dữ liệu và kiểm thử

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| JS1-01 · 20 | **Tính thời gian học**. Hàm remaining(total, done) và hợp đồng số nguyên | Trả phút còn lại, chặn kết quả âm và từ chối dữ liệu sai | Đúng với bằng nhau, vượt tổng, 0, số âm, chuỗi. Không in thay vì trả giá trị |
| JS1-02 · 25 | **Xác định trạng thái**. Bảng quy tắc chưa học, đang học, đủ bài, chờ chấm | Viết hàm thuần phân loại theo số bài đạt và dự án | Ưu tiên trạng thái đúng ở ngưỡng, không cho lớp rỗng tự hoàn tất |
| JS1-03 · 30 | **Danh sách bài cần ôn**. Mảng bản ghi id, điểm và bắt buộc | Lọc bài bắt buộc dưới ngưỡng, sắp xếp ổn định theo điểm | Rỗng trả mảng rỗng, điểm bằng ngưỡng bị loại, không làm đổi mảng đầu vào |
| JS1-04 · 30 | **Nhóm nhiệm vụ theo kỹ năng**. Các lần nộp lặp và bản ghi chưa chấm | Lấy điểm tốt nhất từng phòng, tổng hợp theo kỹ năng | Một phòng tính một lần. Không gán bản đang chờ thành 0 hoặc gộp nhầm hai mã |
| JS1-05 · 35 | **Dữ liệu đầu vào thiếu**. JSON chứa hàng đúng, thiếu ID hoặc phút không hợp lệ | Trả danh sách hợp lệ và lỗi kèm số dòng. Không tự đoán dữ liệu | Không dừng ở lỗi đầu, không âm thầm chuyển null thành 0, không trả nội dung nhạy cảm |
| JS1-06 · 35 | **Kiểm thử lịch học**. Hàm chia lịch có yêu cầu, 4 ca công khai và một số ca do giảng viên giữ | Viết test ngày trống, vừa đủ, bài quá dài, dữ liệu lặp và mô tả quy tắc | Test bắt lỗi chủ đích của hàm mẫu và chấp nhận các lời giải tương đương |

## SEC1 · An toàn số cơ bản

### Chuyên đề 1 · Danh tính và tài khoản

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC1-01 · 20 | **Giữ quyền truy cập khi đổi điện thoại**. Bảng thiết bị, phiên và phương thức xác minh giả | Sắp xếp bước chuyển phương thức, kiểm tra đăng nhập và kết thúc phiên cũ | Còn phương thức đã thử thành công trước khi bỏ phương thức cũ. Không thu OTP thật |
| SEC1-02 · 25 | **Xử lý thư đáng ngờ**. 4 thẻ thư dạng chữ, không có liên kết hoạt động | Đánh dấu dấu hiệu, lựa chọn kênh xác minh độc lập và báo cáo | Mỗi quyết định dựa vào bằng chứng. Không tin chỉ vì tên hiển thị hoặc kết luận từ lỗi chính tả |
| SEC1-03 · 25 | **Quyền của trợ giảng**. Bảng 3 vai trò, 5 tài nguyên của lớp giả | Chọn ai được đọc, sửa, duyệt và khi nào thu lại quyền | Học viên chỉ thấy bài riêng, trợ giảng không tự tăng quyền, có quy tắc hết nhiệm vụ |

### Chuyên đề 2 · Thiết bị và dữ liệu cá nhân

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC1-04 · 25 | **Máy tính dùng chung**. Danh sách phiên, tệp tải và thông báo giả lập | Chọn thiết lập khóa màn hình, đăng xuất, dọn tệp cá nhân và kiểm tra lại | Phân biệt đóng tab với kết thúc phiên. Không xóa tệp của người khác |
| SEC1-05 · 30 | **Chia sẻ tài liệu lớp**. 5 loại dữ liệu gồm lịch, điểm, danh sách lớp, bài nộp, slide công khai | Phân loại công khai, nội bộ, riêng tư. Chọn đối tượng, thời hạn, cách thu hồi | Không công khai bảng điểm hoặc email. Kiểm lại bằng vai người nhận sau đổi quyền |
| SEC1-06 · 30 | **Sao lưu bài tập**. 3 bản lưu mô phỏng có ngày và trạng thái kiểm tra | Chọn bản dùng được, phục hồi ở thư mục riêng, so khớp số tệp và nội dung | Chứng minh phục hồi đọc được. Chọn bản mới nhất nhưng bị lỗi không đạt |

### Chuyên đề 3 · Nhận biết và phản ứng

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC1-07 · 25 | **Đọc lịch sử đăng nhập**. 8 sự kiện tổng hợp có múi giờ và thiết bị đã biết | Chuẩn hóa giờ, gắn sự kiện cần xác minh và giải thích mức chắc chắn | Phân biệt sự kiện thành công và thất bại. Vị trí đơn lẻ không đủ kết luận |
| SEC1-08 · 30 | **Mất thiết bị**. Mô hình điện thoại thất lạc và hai kênh hỗ trợ giả | Ưu tiên khóa truy cập, báo đầu mối, bảo vệ phiên và kiểm tra thiết bị còn tin cậy | Dùng kênh chính thức, giữ được đường khôi phục, không xóa bằng chứng vội |
| SEC1-09 · 35 | **Bàn giao sự cố đầu tiên**. Nhật ký mô phỏng và mẫu phiếu hỗ trợ | Nộp mốc giờ, phạm vi, hành động đã làm, điều chưa biết và người tiếp nhận | Không ghi bí mật hoặc dữ liệu nhận dạng không cần thiết. Mỗi kết luận gắn một mốc sự kiện |

## SEC2 · An toàn ứng dụng và dữ liệu

### Chuyên đề 4 · Thiết kế và phân quyền

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC2-01 · 35 | **Vẽ luồng dữ liệu học tập**. Sơ đồ rời UI, server, kho tệp, DB và dịch vụ chấm giả | Nối luồng, đánh dấu ranh giới tin cậy, dữ liệu nhạy cảm và người sở hữu | Mỗi luồng nhạy cảm có mục đích, quyền và điểm kiểm soát. Không đưa khóa dịch vụ xuống client |
| SEC2-02 · 40 | **Quyền theo hàng**. Ma trận học viên A, B, người chấm được phân công, khách và 4 loại bản ghi giả | Điền quyền xem, tạo, cập nhật, xóa và giải thích những ô bị từ chối | Kiểm cả bài của chính mình và người khác. Quyền đọc không mặc nhiên cho phép sửa điểm |
| SEC2-03 · 35 | **Đổi vai trò an toàn**. Yêu cầu trợ giảng nhận lớp 48 giờ và quy trình phê duyệt | Lập vòng đời cấp quyền, kiểm tra xác minh bổ sung, hết hạn và nhật ký | Không tự duyệt, phạm vi đúng lớp, có bằng chứng quyền đã hết sau 48 giờ |

### Chuyên đề 5 · Lập trình web an toàn

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC2-04 · 40 | **Hợp đồng API ghi danh**. Schema và 10 bản ghi mẫu có lỗi kiểu, thiếu dữ liệu hoặc gửi lặp | Viết đặc tả validate, khóa duy nhất, phản hồi lỗi và test hợp lệ | Không nhận chủ sở hữu hoặc quyền từ trường client. Gửi lặp cùng yêu cầu chỉ tạo một ghi danh |
| SEC2-05 · 40 | **Hiển thị ghi chú an toàn**. Thẻ văn bản có ký tự đặc biệt, xuống dòng, dấu tiếng Việt | Chọn cách dựng text an toàn và chính sách liên kết, giải thích ca kiểm thử | Nội dung hiển thị đúng dạng chữ. Không coi ghi chú là HTML tin cậy hoặc cho liên kết ngoài danh mục |
| SEC2-06 · 45 | **Tài liệu nộp bài riêng tư**. Mô phỏng metadata, trạng thái xử lý và chủ sở hữu tệp | Thiết kế luồng tải lên, kiểm tra định dạng/dung lượng, cách ly, cho đọc và xử lý file lỗi | Chỉ file đã duyệt mới dùng được. Không tin tên file, không chia sẻ đường công khai lâu dài |

### Chuyên đề 6 · Phiên đăng nhập và phát hành

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC2-07 · 40 | **Phiên và xác minh bổ sung**. Bộ trạng thái chưa đăng nhập, phiên cơ bản, đã xác minh và hết hạn | Lập bảng cho xem học liệu, đổi cài đặt, duyệt điểm và cấp chứng nhận | Tách vai trò khỏi mức xác minh. Hoàn thành MFA không biến học viên thành quản trị |
| SEC2-08 · 40 | **Quản lý cấu hình nhạy cảm**. Danh mục biến giả của trình duyệt, ứng dụng, worker và CI | Phân nơi lưu, quyền đọc, người phụ trách, quy trình thay và che log | Không tiết lộ bí mật trong bundle, báo cáo, ảnh chụp hay thông báo lỗi. Có bước xác nhận sau thay |
| SEC2-09 · 50 | **Hồ sơ duyệt phát hành**. Bộ yêu cầu nghiệp vụ và bảng kết quả kiểm thử tổng hợp | Nối yêu cầu với test, bằng chứng, người chịu trách nhiệm và quyết định phát hành | Từ chối phát hành khi thiếu kiểm quyền cốt lõi, đề xuất bước sửa và chạy lại cụ thể |

## SEC3 · Giám sát và phân tích sự kiện

### Chuyên đề 7 · Đọc và chuẩn hóa dữ liệu

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC3-01 · 35 | **Chuẩn hóa nhật ký**. 3 tệp giả lập khác múi giờ, bản ghi lặp, dòng thiếu trường | Tạo bảng UTC gồm thời gian, nguồn, mã sự kiện, kết quả và mức tin cậy | Không đánh mất nguồn gốc. Đánh dấu thời gian không xác định thay vì tự bịa |
| SEC3-02 · 40 | **Đường cơ sở hoạt động**. Bảy ngày dữ liệu tổng hợp, lịch thi và thời gian bảo trì | Tính phân bố theo ca, phân biệt cao điểm có lịch với biến động chưa rõ | So sánh khung giờ tương đương, ghi giới hạn mẫu và tránh kết luận sự cố chỉ vì lưu lượng cao |
| SEC3-03 · 40 | **Chất lượng tín hiệu**. Bảng nguồn nhật ký, độ trễ, khoảng trống và tỷ lệ lỗi | Đánh dấu giai đoạn thiếu dữ liệu, lập kế hoạch giám sát nguồn và phân công | Nêu được điểm mù. Không đồng nhất không có log với không có sự kiện |

### Chuyên đề 8 · Phân loại và ưu tiên

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC3-04 · 40 | **Xếp hàng cảnh báo**. 12 phiếu đã khử định danh gồm sự kiện lặp và tài sản khác độ quan trọng | Gộp các phiếu cùng sự cố, ưu tiên theo ảnh hưởng, độ tin cậy và thời hạn | Không đếm hai lần, có lý do và người xử lý cho từng nhóm, đánh dấu cần thêm thông tin |
| SEC3-05 · 45 | **Đánh giá quy tắc cảnh báo**. Bảng nhãn tham chiếu và dự đoán mẫu đã cho | Lập ma trận nhầm lẫn, tính precision/recall, giải thích đánh đổi | Đúng mẫu số và trường hợp mẫu số bằng 0. Không tối ưu một chỉ số rồi bỏ qua cảnh báo bị sót |
| SEC3-06 · 45 | **Đối chiếu nhiều nguồn**. Log xác thực, nhật ký quản trị, lịch bảo trì và mã thay đổi giả | Ghép bằng ID liên quan và thời gian, lập hai giả thuyết, nêu bằng chứng còn thiếu | Phân biệt trùng thời điểm với nguyên nhân. Không gán trách nhiệm cá nhân khi chưa đủ căn cứ |

### Chuyên đề 9 · Điều tra và truyền đạt

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC3-07 · 45 | **Dòng thời gian sự cố**. Biên bản, cảnh báo, thay đổi cấu hình và một nguồn lệch giờ | Sắp xếp mốc, lưu tham chiếu, đánh dấu mức chắc chắn, mô tả ảnh hưởng | Có mốc bắt đầu/phát hiện/xử lý và đoạn chưa rõ. Không chỉnh sửa bản ghi gốc |
| SEC3-08 · 45 | **Bảo toàn bằng chứng**. Danh mục chứng cứ giả, quyền truy cập và chính sách lưu | Lập biên bản tiếp nhận, người giữ, mục đích, bản phân tích riêng và lịch bàn giao | Có dấu vết chuyển giao đầy đủ và giới hạn người xem. Không gửi dữ liệu thô ra ngoài |
| SEC3-09 · 55 | **Báo cáo hai đối tượng**. Hồ sơ sự cố lớp học giả đã tổng hợp | Soạn tóm tắt cho quản lý và báo cáo kỹ thuật có phạm vi, độ tin cậy, kiến nghị | Hai bản thống nhất sự kiện, quản lý hiểu tác động, kỹ thuật truy được nguồn và việc tiếp theo |

## SEC4 · Vận hành an toàn và ứng phó

### Chuyên đề 10 · Đám mây và chuỗi cung ứng

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC4-01 · 45 | **Kiểm kê tài sản dịch vụ**. Sơ đồ ba môi trường và danh sách tài sản giả | Gắn chủ, độ nhạy, yêu cầu sẵn sàng, quan hệ phụ thuộc và ngày rà soát | Phân tách phát triển, thử và thật. Mọi tài sản quan trọng có người phụ trách và phương án dự phòng |
| SEC4-02 · 50 | **Quyền dịch vụ tối thiểu**. Bảng quyền dịch vụ tạo PDF, chấm điểm, sao lưu và hỗ trợ | Thiết kế phạm vi từng dịch vụ, hạn sử dụng và quá trình thu hồi | Dịch vụ PDF không sửa điểm, worker không nắm tài khoản DB sản xuất, quyền sao lưu có kiểm soát |
| SEC4-03 · 45 | **Kiểm soát bản dựng**. Danh sách phụ thuộc và bản ghi phát hành giả kèm nguồn, phiên bản, tình trạng duyệt | Lập danh mục thành phần, tiêu chí chấp nhận, quy trình cập nhật và trở về bản cũ | Loại bản không có nguồn kiểm chứng. Xác định chủ trách nhiệm, test lại và điều kiện rollback |

### Chuyên đề 11 · Điều phối xử lý

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC4-04 · 50 | **Tuyên bố và phân công sự cố**. Kịch bản chấm thi bị gián đoạn, có ba cập nhật theo thời gian | Chọn cấp độ, chỉ huy, người ghi biên bản, đầu mối liên lạc và nhịp cập nhật | Có quyết định ở từng mốc kèm lý do thay đổi, ưu tiên bảo toàn bài thi và công bằng |
| SEC4-05 · 50 | **Giới hạn tác động**. Bảng phụ thuộc, chi phí dừng dịch vụ và phương án tạm ngừng chấm | Chọn phần cần cô lập, phần giữ đọc, cách kiểm tra và mở lại theo giai đoạn | Không làm mất lượt thi, có điều kiện dừng mở lại, giữ chứng cứ và kế hoạch thông báo |
| SEC4-06 · 45 | **Thông báo khi chưa đủ thông tin**. Hai mốc sự cố và mẫu tin nội bộ/đối ngoại giả lập | Viết bản nháp theo điều đã biết, việc người học cần làm, mốc cập nhật và luồng duyệt | Không công khai danh tính, không suy đoán nguyên nhân hay gửi thật. Phân biệt tạm thời với xác nhận cuối |

### Chuyên đề 12 · Khôi phục và cải tiến

| Mã · phút | Phòng và đầu vào | Việc cần làm | Tiêu chí nghiệm thu và lỗi cần phản hồi |
|---|---|---|---|
| SEC4-07 · 50 | **Chọn điểm phục hồi**. Bảng bản sao, thời gian ngừng, thời điểm dữ liệu và phụ thuộc | Tính thời gian khôi phục RTO và mức mất dữ liệu cho phép RPO theo mục tiêu, chọn phương án | Đối chiếu cả hai ngưỡng, nêu rõ nếu không có phương án đáp ứng. Không đảo lẫn hai đơn vị |
| SEC4-08 · 60 | **Diễn tập phục hồi lớp học**. Bộ bản ghi giả gồm bài nộp, điểm, tệp, giấy chứng nhận và hàng đợi | Khôi phục trong mô hình tách biệt, so khớp liên kết, quyền, bản trùng và số lượng | Đối chiếu nội dung chứ không chỉ đếm hàng. Chứng nhận thu hồi không sống lại, không ghi điểm hai lần |
| SEC4-09 · 60 | **Họp rút kinh nghiệm**. Dòng thời gian, tác động và kết quả diễn tập | Viết phân tích nguyên nhân, yếu tố góp phần, 3 việc khắc phục có chủ, thời hạn, tiêu chí đo lại | Mỗi việc có bằng chứng, ngày kiểm lại và kết quả mong đợi. Không quy kết cá nhân hoặc đóng việc chỉ bằng lời hứa |

## Dự án và bài thi của ba khóa nâng cao

| Khóa | Dự án cuối khóa và bằng chứng | Biến thể thi độc lập |
|---|---|---|
| SEC2 | Thiết kế cổng nộp bài giả lập. Nộp sơ đồ dữ liệu, bảng quyền, luồng tệp riêng, 8 kiểm tra cho phép/từ chối, quyết định phát hành và bản sửa | Chuyển sang hệ thống mượn thiết bị của lớp, xác định quyền tạm thời và xử lý yêu cầu gửi lặp |
| SEC3 | Bộ sự kiện có hai múi giờ và một khoảng trống. Nộp bảng chuẩn hóa, ma trận đánh giá cảnh báo, timeline có nguồn, phiếu bàn giao và tóm tắt điều hành | Bộ dữ liệu khác có bảo trì định kỳ và hai sự kiện chưa đủ bằng chứng, phân loại có giải thích |
| SEC4 | Diễn tập cổng thi bị gián đoạn. Nộp danh mục dịch vụ, kế hoạch 3 giai đoạn, báo cáo phục hồi dữ liệu và ba việc theo dõi sau diễn tập | Đổi giới hạn thời gian phục hồi, nguồn dữ liệu khả dụng và yêu cầu nghiệp vụ. Đánh giá lại phương án và bảo vệ quyết định |

Chấm dự án theo [quy tắc chung](01_CHUONG_TRINH.md). Với bài có nhiều phương án đúng, chấp nhận giải pháp tương đương nếu đủ bằng chứng. Không so sánh báo cáo với một chuỗi văn bản mẫu. Yêu cầu người chấm ghi nhận lý do từng tiêu chí chưa đạt và điều cần bổ sung.
