# 01 · Chương trình từ nhập môn đến chuyên sâu

[Quay lại bản giao việc](../ANTIGRAVITY_ACADEMY.md) · [Phòng thực hành](02_PHONG_THUC_HANH.md) · [Bài mẫu](03_BAI_MAU.md)

## 1. Cách tổ chức

Một lộ trình có nhiều khóa. Một khóa có chương và phòng học. Mỗi phòng có 3–6 nhiệm vụ, mỗi nhiệm vụ có mục tiêu, dữ liệu, thao tác, cách chấm và phản hồi. Dự án và kỳ thi cuối khóa là hai phần độc lập với số phòng. Cho phép tái sử dụng một học phần qua mã định danh và phiên bản. Không tính cùng một hoạt động hai lần vào điểm hoặc thời lượng.

**Kế hoạch 12 lộ trình** gồm 11 nhóm × 3 khóa và 1 nhóm an toàn thông tin × 4 khóa, tổng cộng 37 khóa dự kiến. Ba khóa phát hành đầu tiên là WEB1, JS1, SEC1. Bảng sau mô tả đích đến của từng khóa. Chỉ đếm số khóa có nội dung đã qua duyệt trên giao diện.

| Nhóm và mã | Cơ bản | Trung cấp | Chuyên sâu |
|---|---|---|---|
| 01 · Nền tảng CNTT | IT1 · Máy tính, hệ điều hành, tệp, sao lưu, bộ nhớ. Nộp sơ đồ thư mục và phục hồi một tệp mẫu | IT2 · Terminal, quyền tệp, tiến trình, Git. Nộp repo có lịch sử và hướng dẫn chạy | IT3 · DNS, HTTP, TLS, mạng, xử lý sự cố. Nộp sơ đồ đường đi yêu cầu và báo cáo chẩn đoán từ dữ liệu mẫu |
| 02 · Làm web | WEB1 · HTML có ngữ nghĩa, CSS, biểu mẫu, responsive. Nộp trang giới thiệu khóa học | WEB2 · Grid, Flexbox, hệ thống kiểu chữ, component, dark mode, accessibility. Nộp thư viện giao diện | WEB3 · Hiệu năng tải, ảnh responsive, thiết kế đa thiết bị và kiểm thử người dùng. Nộp website 5 trang cùng báo cáo trước/sau |
| 03 · Lập trình JavaScript | JS1 · Biến, hàm, điều kiện, mảng, đối tượng, dữ liệu lỗi. Nộp bộ tính lịch học | JS2 · DOM, sự kiện, form, module, async, API mô phỏng, trạng thái lỗi. Nộp ứng dụng theo dõi kế hoạch | JS3 · TypeScript, kiểu dữ liệu, generics, kiểm tra đầu vào, kiểm thử và tái cấu trúc. Nộp thư viện có API được định kiểu |
| 04 · Frontend | FE1 · React, props, state, form. Nộp catalog có tìm kiếm | FE2 · Next.js, App Router, Server và Client Components, cache, session. Nộp cổng học có tài khoản | FE3 · Khả năng tiếp cận, tối ưu tải, phân tách bundle, xử lý đồng thời. Nộp trang học ngoại tuyến có xử lý xung đột |
| 05 · Backend và API | BE1 · Node.js, HTTP, validate, mã lỗi. Nộp API quản lý bài tập | BE2 · PostgreSQL, giao dịch, phân quyền, phân trang. Nộp dịch vụ đăng ký khóa | BE3 · Hàng đợi, xử lý lặp, đo tải, nhật ký có cấu trúc. Nộp dịch vụ chấm mô phỏng không chạy mã tùy ý |
| 06 · Dữ liệu và SQL | DB1 · Bảng, kiểu, khóa, SELECT, lọc, nhóm và JOIN. Nộp báo cáo lớp từ bộ dữ liệu giả | DB2 · Chuẩn hóa, ràng buộc, index, transaction. Nộp thiết kế dữ liệu và kiểm tra đồng thời | DB3 · Phân quyền theo hàng, lập kế hoạch truy vấn, sao lưu và phục hồi. Nộp báo cáo hiệu năng và phục hồi trên dữ liệu giả |
| 07 · Python | PY1 · Cú pháp, vòng lặp, hàm, đọc lỗi. Nộp máy tính chi tiêu mẫu | PY2 · Module, CSV, kiểm thử, xử lý lỗi. Nộp bộ làm sạch dữ liệu học | PY3 · Pipeline tái lập, kiểm tra chất lượng, thống kê mô tả, trực quan hóa. Nộp phân tích dữ liệu đã ẩn danh |
| 08 · Cloud và DevOps | OPS1 · Linux, cấu hình môi trường, quy trình build. Nộp hướng dẫn khởi động một ứng dụng mẫu | OPS2 · Container, CI, tách môi trường, quản lý bí mật. Nộp quy trình kiểm thử và build cục bộ | OPS3 · Giám sát, mục tiêu độ tin cậy, triển khai theo đợt, rollback. Nộp bản diễn tập khôi phục dịch vụ |
| 09 · Kiểm thử phần mềm | QA1 · Tiêu chí chấp nhận, phân lớp đầu vào, ca biên. Nộp bộ test form và báo lỗi tái hiện được | QA2 · Unit, integration, E2E, dữ liệu độc lập. Nộp bộ kiểm tra luồng ghi danh | QA3 · Hồi quy, ổn định test, accessibility, ngân sách hiệu năng. Nộp báo cáo phát hành có căn cứ |
| 10 · Thuật toán | ALG1 · Độ phức tạp, mảng, chuỗi, tìm kiếm. Nộp bộ tìm bài học | ALG2 · Stack, queue, map, cây, đồ thị. Nộp kiểm tra vòng lặp điều kiện tiên quyết | ALG3 · Quy hoạch động, tham lam, phân tích đánh đổi. Nộp bộ xếp lịch có ràng buộc và kiểm thử |
| 11 · Dự án nghề nghiệp | CAP1 · Git, yêu cầu, thiết kế, chia việc. Nộp đặc tả và prototype | CAP2 · Ghép giao diện, API, dữ liệu, kiểm thử. Nộp sản phẩm thử với tài khoản riêng | CAP3 · Vận hành, bảo mật, phản biện kỹ thuật, tài liệu bàn giao. Nộp sản phẩm, nhật ký quyết định, Slide bảo vệ và hướng dẫn chạy |
| 12 · An toàn thông tin | SEC1 · Bảo vệ tài khoản, thiết bị và dữ liệu. Nộp kế hoạch an toàn cho lớp học | SEC2 · Lập trình an toàn, IAM, API, dữ liệu. Nộp bộ yêu cầu và bằng chứng kiểm soát | SEC3 · Giám sát và phân tích sự kiện. Nộp hồ sơ điều tra. SEC4 · Đám mây, ứng phó và phục hồi. Nộp hồ sơ diễn tập và phản biện |

## 2. Hướng đi theo mục tiêu nghề nghiệp

- Người mới hoàn toàn có thể học thử WEB1, JS1, SEC1 ngay. IT1 là gợi ý phù hợp khi chưa quen trình duyệt và tệp. Đưa phần kiến thức phụ ngay trong phòng, tránh bắt học một khóa chưa mở.
- Làm web giao diện đi WEB1 → JS1 → WEB2 + JS2 → JS3 → FE1 → FE2 → FE3. Hình thành portfolio qua các sản phẩm có liên hệ. Dùng WEB3 và QA2 để hoàn thiện.
- Làm full-stack đi từ JS2 và DB1 sang BE1 → DB2 + BE2 → SEC2 → BE3. Ghép với FE2 làm CAP2. Đã biết backend vẫn phải nộp bài đánh giá nếu muốn chứng nhận.
- Dữ liệu đi PY1 → PY2 + DB1 → DB2 → PY3. Có thể chọn ALG1 khi biết một ngôn ngữ. Chọn ngôn ngữ hợp lệ cho từng bài. Không quảng cáo chạy Python/SQL nếu bộ chạy tương ứng chưa sẵn sàng.
- Vận hành hoặc kiểm thử đi IT2 + IT3 → OPS1 → OPS2 → OPS3 hoặc QA1 → JS2 → QA2 → QA3. Nội dung nâng cao phải có bộ dữ liệu mô phỏng và cách xác định kết quả.
- An toàn ứng dụng đi SEC1 → kiến thức HTTP, API và SQL cơ bản → SEC2. Giám sát phòng thủ đi SEC1 → đọc mạng và nhật ký cơ bản → SEC3. SEC4 cần kỹ năng SEC2, SEC3 và kiến thức phục hồi căn bản. Nếu các khóa phụ chưa mở, có bài cầu nối miễn phí và kiểm tra đầu vào theo kỹ năng.
- Mỗi khóa có danh sách `prerequisiteSkillIds` cùng lựa chọn hoàn thành qua khóa trước hoặc bài kiểm tra năng lực tương đương. Không dùng điểm tự khai để bỏ điều kiện cấp chứng nhận. Kiểm cấu trúc không vòng lặp, không điều kiện trỏ tới nội dung chưa cung cấp.

## 3. Ba khóa đầu tiên và kết quả cần nhìn thấy

| Khóa | Chia chương | Dự án độc lập cuối khóa | Bài thi dùng bối cảnh mới |
|---|---|---|---|
| WEB1 | Cấu trúc và nội dung 01–02, biểu mẫu và CSS 03–04, bố cục và rà lỗi 05–06 | Tạo trang đăng ký CLB đọc sách. Có tiêu đề, lịch, ảnh có văn bản thay thế phù hợp, biểu mẫu truy cập được, 1 và 3 cột, điều hướng bàn phím. Không gửi dữ liệu ra ngoài | Nhận yêu cầu cho trang lịch workshop, sửa thứ tự heading, nhãn form, bố cục hẹp và giải thích cách kiểm |
| JS1 | Giá trị và điều kiện 01–02, mảng và đối tượng 03–04, xử lý và kiểm thử 05–06 | Viết hàm lập lịch từ số phút rảnh, danh sách bài và trạng thái hoàn thành. Giữ thứ tự, bỏ bài đã xong, không vượt ngân sách, không thay đầu vào, mô tả quyết định | Dữ liệu phân bổ ca học khác bài luyện. Có danh sách rỗng, ngày nghỉ, thời lượng không hợp lệ. Kiểm cả kết quả và giải thích |
| SEC1 | Tài khoản 01–03, thiết bị và chia sẻ 04–06, xử lý sự cố căn bản 07–09 | Bảo vệ một lớp học giả gồm chủ lớp, trợ giảng và học viên. Phân loại tài sản, bảng quyền, bật xác minh mô phỏng, kế hoạch dự phòng, quy trình khi mất thiết bị và kiểm tra khôi phục | Tình huống mới về laptop dùng chung. Học viên đọc sự kiện, chọn cách bảo vệ, nêu việc chưa đủ bằng chứng và bước xác minh sau xử lý |

**Mỗi phòng phải giao đủ học liệu.** Ghi mục tiêu đo được và kiến thức nền. Viết phần giải thích bằng tiếng Việt, định nghĩa thuật ngữ tiếng Anh khi xuất hiện lần đầu, ví dụ có lời giải khác đề chính, nhiệm vụ có dữ liệu, thao tác sai thường gặp, ba gợi ý, bài tự kiểm tra, phản hồi đúng/sai, bài chuyển ngữ cảnh và liên kết ôn lại. Dùng câu ngắn, nội dung kỹ thuật có người duyệt. Không nhân bản một đoạn văn rồi đổi tên khóa.

**Mỗi khóa có bản mô tả đánh giá.** Phân bổ điểm theo kỹ năng, thời gian ước tính, cách hỗ trợ tiếp cận, quy chế làm lại, bài mẫu đạt/chưa đạt, người duyệt và ngày rà soát. Đề chính thức tách khỏi ví dụ luyện tập. Đợt M3 đặt mục tiêu ngân hàng ít nhất 30 câu kiểm tra kiến thức và 6 biến thể nhiệm vụ thực hành cho mỗi khóa, có mục tiêu và giải thích riêng. Mỗi đề chọn 10 câu và 2 nhiệm vụ tương đương theo nhóm kỹ năng. Không lấy lại nguyên câu đã giải mẫu làm đề thi.

### Quy tắc tiến độ, điểm và ôn tập đề xuất

1. Phòng hoàn thành khi đạt mọi tiêu chí bắt buộc và tối thiểu 80/100. Thời lượng xem, kéo tới cuối bài, ấn “Đã đọc” hoặc số lần chạy code không tự sinh điểm. Hiển thị riêng số phòng và trạng thái dự án, kỳ thi.
2. Tiến độ = số phòng bắt buộc đã đạt chia tổng phòng bắt buộc của phiên bản đã ghi danh. Không có phòng thì khóa chưa đủ điều kiện mở. Không làm tròn thành 100% trước phòng cuối. Đã hoàn thành phòng cũ vẫn có thể luyện lại.
3. Dự án chấm theo thang 100 gồm sản phẩm đúng yêu cầu 40, xử lý trường hợp biên 20, chất lượng và an toàn 20, giải thích và bằng chứng 20. Đạt từ 75 và đủ tiêu chí bắt buộc. Ví dụ dự án SEC1 xâm phạm quyền riêng tư trong mô hình chia sẻ phải sửa dù tổng điểm cao.
4. Kỳ thi chính thức có 10 câu × 4 điểm, 2 nhiệm vụ × 30 điểm. Đạt khi tổng từ 80/100, phần thực hành từ 42/60 và không trượt tiêu chí bắt buộc. Ví dụ 40 + 40 = 80 vẫn phải thi lại phần thực hành. Dùng số chính xác trước khi làm tròn hiển thị.
5. Hoàn thành khóa để cấp giấy khi đủ 100% phòng bắt buộc, dự án đạt, kỳ thi đạt, đúng phiên bản, danh tính trong tài khoản đã xác nhận theo cấu hình, mọi lượt cần duyệt đã đóng. Đăng nhập không chứng minh danh tính pháp lý. Bản đầu không thu giấy tờ tùy thân hoặc bật camera giám sát.
6. Khuyến nghị thi 45 phút, hỗ trợ gia hạn đã duyệt trước. Luyện không giới hạn trong hạn mức dịch vụ. Thi tối đa 3 lần trong 7 ngày mỗi khóa, cách 12 giờ khi trượt, có đề tương đương và bài ôn đúng kỹ năng còn yếu. Lỗi hạ tầng xác nhận được không tính lượt. Đây là cấu hình ban đầu, phải hiện cho người học trước khi bắt đầu.
7. Bài sai tạo danh sách ôn theo kỹ năng. Gợi ý ôn sau 1, 3, 7 ngày, cho tạm dừng hoặc đổi lịch. Học viên xem lần gần nhất, kết quả tốt nhất, kỹ năng cần luyện, lý do và cách phúc khảo. Đề thi đang dùng chỉ phản hồi ở mức tiêu chí phù hợp.
8. Huy hiệu phòng, chứng nhận hoàn thành khóa và chứng nhận hoàn thành lộ trình là ba loại khác nhau. Chỉ mở chứng nhận lộ trình sau khi toàn bộ khóa bắt buộc và đồ án tích hợp của lộ trình đã phát hành và được đánh giá. Không dùng logo trường, hãng hay ngôn ngữ công nhận bên ngoài khi chưa có thỏa thuận.

## 4. Quản lý chất lượng học liệu

- Viết mới, có nguồn và quyền sử dụng. Hướng web tham khảo [MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development), tiêu chí tiếp cận theo [WCAG 2.2](https://www.w3.org/TR/WCAG22/). Ghi nguồn cấp bài, ngày truy cập và phiên bản thư viện liên quan.
- Tách người biên soạn, người kiểm chuyên môn, người kiểm khả năng sử dụng. Với SEC, yêu cầu chuyên gia phòng thủ rà cách diễn giải, phạm vi, dữ liệu giả và đáp án trước khi công bố. Thiếu người duyệt thì giữ trạng thái nháp, cho xem bằng tài khoản kiểm thử.
- Mỗi lần phát hành, chạy thử với một người mới và một người có kiến thức. Ghi bước bị kẹt, gợi ý đã mở, thời gian làm, lỗi ngôn ngữ. Sửa hướng dẫn mơ hồ trước khi giảm độ khó. Không ghi lại từng phím gõ hoặc lưu mã nguồn vào analytics.
- Mỗi khóa có ngày rà soát định kỳ và chủ sở hữu nội dung. Khi có thay đổi phần mềm ảnh hưởng kết quả, gắn phiên bản mới, tạo bài cập nhật hoặc tạm ngừng nhiệm vụ bị ảnh hưởng. Không sửa ngầm điểm và điều kiện của người đã học.
