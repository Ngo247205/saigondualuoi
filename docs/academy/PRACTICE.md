# Phòng thực hành Academy

Trang /learn/pro có sáu chặng và một nhánh tự chọn. Mã LAB18–40 giữ nguyên để không mất đường dẫn và tiến độ luyện tập trên thiết bị. Hai bài nâng cao dùng bộ hồ sơ riêng phía máy chủ. Chỉ Creator Plus đang hoạt động hoặc quản trị viên đã xác thực hai bước ở mức AAL2 mới nhận dữ liệu. Quy trình đăng ký tại /pricing?academy=1 cần quản trị viên duyệt.

## Tự kiểm chứng

| Phòng | Thao tác | Dấu hiệu cần thấy |
| --- | --- | --- |
| Web, ca 1 | Bắt đầu, đo thêm một phút, lọc yêu cầu lặp, đo ba phút | Hàng đợi 0 → 30 → 60 → 30 → 0 → 0 → 0. Ở mốc 60, khách thử mở trang nhận 503. |
| Web, ca 2 | Thử lọc, quan sát công suất rồi khôi phục tiến trình | Lọc không làm tăng sức xử lý. Công suất phục hồi từ 10 lên 60. |
| Linux, ca 1 | Đọc nhật ký, quay về v8, kiểm tra đĩa và lưu trữ log cũ | Sau quay lui còn 6 lỗi trên 2.000. Mức đĩa 96% vẫn chặn kết thúc. |
| Linux, ca 2 | So nhật ký và dung lượng, thử đổi phiên bản rồi lưu trữ log | Khi đĩa đầy, đổi phiên bản vẫn còn 360 lỗi. |
| Truy vết | Chọn T9, đổi thời điểm bắt đầu API từ 170 về 20 ms | Với 70 ms chồng lấn, 150 ms chưa được giải thích. T8 thuộc vệt khác. |

Trong mô hình này, một thao tác can thiệp hoặc đo thêm tương ứng một phút. Đọc lại dữ liệu không làm thời gian trôi. Bấm một cột để xem lịch sử, sau đó chọn thao tác khác để thay nhánh sau mốc đó. Nhật ký JSON chỉ chứa các mốc đến phút đang chọn. Chuyển ca hoặc tải lại sẽ khởi tạo lại mô phỏng.

Các mô phỏng dùng dữ liệu tổng hợp. Terminal tra cứu kết quả từ bảng lệnh có sẵn. Bài web không gửi lưu lượng đến đích nào. [HTTP 503](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503) là một triệu chứng. Ngưỡng hàng đợi và số phút xác nhận là giả định của bài học.

## Tài liệu thiết kế và kiểm thử đã tham khảo

- [PhotoCraft, lịch sử thao tác](https://github.com/storytold/photocraft/blob/HEAD/crates/engine-core/src/action_history.rs) gợi ý cách tách từng quyết định thành mốc có thể quay lại.
- [Marketing Skills, đăng ký nâng hạng](https://github.com/coreyhaines31/marketingskills/blob/HEAD/skills/paywalls/SKILL.md) gợi ý trình bày đầu ra trước khi mua và giữ lối quay về học miễn phí.
- [Hallmark, kiểm tra giao diện đã dựng](https://github.com/Nutlope/hallmark/blob/HEAD/skills/hallmark/scripts/sloplint-render.mjs) và [Anthropic, kiểm tra các thành phần bằng trình duyệt](https://github.com/anthropics/skills/blob/HEAD/skills/webapp-testing/examples/element_discovery.py) gợi ý thử nhiều kích thước và kiểm tra từng nút.
- [ffmpeg-skill, kiểm tra đầu ra](https://github.com/kajisho5/ffmpeg-skill/blob/HEAD/src/make/checks.rs) gợi ý đối chiếu kết quả thực với từng tiêu chí riêng.
- [OCTOPUS, định dạng xuất](https://github.com/argcyberskillhub/OCTOPUS/blob/HEAD/octopus_pkg/core/export.py) gợi ý tách nhật ký máy đọc được và báo cáo bàn giao.

Chạy `npm run check:academy`, `npm run check:academy-content`, `npm run typecheck`, `npm run lint` và `npm run build` để kiểm tra. Bài kiểm tra quyền dùng tài khoản giả lập, không tạo yêu cầu mua hay sửa dữ liệu trên máy chủ.
