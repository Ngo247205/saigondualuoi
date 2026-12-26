// The lab and its displayed formula use the same pure function. No dynamic code evaluation.
type Words = [string, string];
type Dial = [string, string, number, number, number];
export interface Model {
  fields: [Dial, Dial];
  result: Words;
  formula: string;
  rule: (a: number, b: number) => number;
  hint: Words;
  unit?: string;
}
export const models: Record<string, Model> = {
  LAB20: {
    fields: [
      ["Lớp", "Class", 1, 2, 1],
      ["Giờ trong ngày", "Hour", 8, 20, 16],
    ],
    result: ["Quyền đọc và nhận xét", "Read and comment access"],
    formula: "const calculate = (group,hour)=>Number(group===1&&hour<17)",
    rule: (group, hour) => Number(group === 1 && hour < 17),
    hint: [
      "1 là cho phép, 0 là từ chối. Thử đúng 17 giờ và thử lớp 2 khi vẫn trong giờ.",
      "1 allows and 0 denies. Try exactly 17:00 and try a different class during office hours.",
    ],
  },
  LAB21: {
    fields: [
      ["Phút cuối hoạt động", "Last activity (minute)", 0, 59, 30],
      ["Hạn chờ (phút)", "Idle timeout (min)", 1, 30, 15],
    ],
    result: ["Hết phiên sau khi mở", "Expiry from sign-in"],
    unit: "min",
    formula: "const calculate = (last,idle)=>Math.min(60,last+idle)",
    rule: (last, idle) => Math.min(60, last + idle),
    hint: [
      "Giả sử phiên còn hiệu lực tới lần hoạt động cuối. Đặt lần cuối ở phút 55 để thấy hạn tuyệt đối 60 phút luôn thắng.",
      "Assume the session was valid at last activity. Try minute 55. The absolute deadline still wins.",
    ],
  },
  LAB22: {
    fields: [
      ["Đã duyệt", "Approved", 0, 60, 52],
      ["Đã từ chối", "Rejected", 0, 20, 5],
    ],
    result: ["Còn cách ly trong 80 tệp", "Quarantined out of 80"],
    formula: "const calculate = (approved,rejected)=>80-approved-rejected",
    rule: (approved, rejected) => 80 - approved - rejected,
    hint: [
      "Đếm ba nhóm loại trừ nhau. Chỉ tệp đã duyệt được chuyển cho người chấm, kể cả khi tên tệp kết thúc bằng .pdf.",
      "Keep the three states mutually exclusive. Only approved files reach reviewers, even with a .pdf name.",
    ],
  },
  LAB23: {
    fields: [
      ["Lỗi A lặp", "Reports for A", 0, 12, 7],
      ["Lỗi B lặp", "Reports for B", 0, 12, 4],
    ],
    result: ["Nhóm cần điều tra, kể cả C", "Groups including C"],
    formula: "const calculate = (a,b)=>Number(a>0)+Number(b>0)+1",
    rule: (a, b) => Number(a > 0) + Number(b > 0) + 1,
    hint: [
      "Luôn có một lỗi C. So sánh số nhóm khi A xuất hiện 1 lần và 12 lần. Vẫn giữ số lần lặp để đánh giá ảnh hưởng.",
      "One C always remains. Compare one A with twelve. Preserve counts separately to estimate impact.",
    ],
  },
  LAB24: {
    fields: [
      ["Thiếu ID", "Missing ID", 4, 40, 10],
      ["Thiếu kết quả", "Missing outcome", 4, 40, 12],
    ],
    result: ["Đủ hai trường trên 100 dòng", "Complete out of 100"],
    formula:
      "const calculate = (missingId,missingResult)=>100-missingId-missingResult+4",
    rule: (missingId, missingResult) => 100 - missingId - missingResult + 4,
    hint: [
      "Có 4 dòng thiếu cả hai. Phải cộng lại phần giao để tránh trừ hai lần. Bản ghi đầy đủ vẫn cần che bí mật.",
      "Four rows lack both fields. Add the intersection back once. Complete records still need redaction.",
    ],
  },
  LAB25: {
    fields: [
      ["Dịch vụ B (phút)", "Service B (min)", 1, 10, 4],
      ["Dịch vụ C (phút)", "Service C (min)", 1, 10, 6],
    ],
    result: ["Thời gian xác nhận", "Time to verify"],
    unit: "min",
    formula: "const calculate = (b,c)=>Math.max(2,b,c)+1",
    rule: (b, c) => Math.max(2, b, c) + 1,
    hint: [
      "Ba dịch vụ đổi khóa song song, A mất 2 phút. Bước xác nhận chung mất 1 phút sau dịch vụ chậm nhất.",
      "The three services switch in parallel. A takes two minutes. Final verification takes one minute after the slowest.",
    ],
  },
  LAB26: {
    fields: [
      ["Đối tượng dữ liệu", "Data objects", 1, 6, 2],
      ["Thao tác mỗi đối tượng", "Actions per object", 1, 4, 3],
    ],
    result: ["Ca cần bị từ chối", "Required denials"],
    formula: "const calculate = (objects,actions)=>objects*actions-1",
    rule: (objects, actions) => objects * actions - 1,
    hint: [
      "Chỉ SELECT trên một view tổng hợp được phép. Khi thêm một đối tượng, số ca phủ định tăng bao nhiêu?",
      "Only SELECT on one summary view is allowed. Add an object and count the new negative cases.",
    ],
  },
  LAB27: {
    fields: [
      ["Đến mỗi phút", "Incoming per minute", 30, 120, 90],
      ["Sức xử lý mỗi phút", "Capacity per minute", 10, 120, 60],
    ],
    result: ["Tồn sau 5 phút", "Backlog at 5 min"],
    formula:
      "const calculate = (arrivals,capacity)=>5*Math.max(0,arrivals-capacity)",
    rule: (arrivals, capacity) => 5 * Math.max(0, arrivals - capacity),
    hint: [
      "Bắt đầu từ hàng đợi rỗng, chưa giới hạn chỗ. Đặt năng lực bằng đầu vào để ngừng tăng. Muốn xóa tồn cũ cần công suất dư.",
      "Start empty with unlimited space. Matching arrivals stops growth. Draining an existing backlog requires spare capacity.",
    ],
  },
  LAB28: {
    fields: [
      ["Tác vụ đồng thời", "Concurrent jobs", 1, 16, 6],
      ["Bộ nhớ mỗi tác vụ", "MiB per job", 16, 96, 32],
    ],
    result: ["Bộ nhớ dự phòng trong 512 MiB", "Headroom within 512 MiB"],
    unit: "MiB",
    formula: "const calculate = (jobs,memory)=>512-jobs*memory",
    rule: (jobs, memory) => 512 - jobs * memory,
    hint: [
      "Số âm là vượt ngân sách. Thử thêm một tác vụ ở đúng giới hạn. Mô hình này chưa tính bộ nhớ nền.",
      "A negative value exceeds the budget. Add a job at the boundary. Baseline memory is excluded.",
    ],
  },
  LAB29: {
    fields: [
      ["Số vùng", "Namespaces", 1, 5, 2],
      ["Số thao tác", "Operations", 2, 5, 2],
    ],
    result: ["Ca ngoài quyền liệt kê tại A", "Cases outside list access in A"],
    formula: "const calculate = (regions,verbs)=>regions*verbs-1",
    rule: (regions, verbs) => regions * verbs - 1,
    hint: [
      "Chỉ một cặp vùng và thao tác được phép. Thêm vùng không làm tăng quyền của bộ thu thập.",
      "Only one namespace and operation pair is permitted. More namespaces do not increase the collector’s permissions.",
    ],
  },
  LAB30: {
    fields: [
      ["Qua kiểm thử", "Tests passed", 0, 8, 5],
      ["Đã duyệt trong nhóm đạt", "Approval slots for passes", 0, 8, 3],
    ],
    result: ["Bản đạt đang chờ duyệt", "Passing builds awaiting approval"],
    formula: "const calculate = (passed,slots)=>passed-Math.min(passed,slots)",
    rule: (passed, slots) => passed - Math.min(passed, slots),
    hint: [
      "Chỉ cấp suất duyệt cho bản đã qua kiểm thử. Dư suất không biến bản lỗi thành bản được phát hành.",
      "Only passing builds can use approval slots. Spare approvals never promote failed builds.",
    ],
  },
  LAB31: {
    fields: [
      ["Thiếu hồ sơ", "Missing records", 1, 5, 3],
      ["Sai máy dựng", "Wrong builders", 1, 5, 2],
    ],
    result: ["Đạt cả hai trên 10 gói", "Pass both out of 10"],
    formula: "const calculate = (missing,wrong)=>10-missing-wrong+1",
    rule: (missing, wrong) => 10 - missing - wrong + 1,
    hint: [
      "Một gói có cả hai lỗi. Đếm gói đó một lần khi loại. Giả sử các trường còn lại đều khớp.",
      "One package has both issues. Exclude it once. Assume all remaining fields match.",
    ],
  },
  LAB33: {
    fields: [
      ["Số lượt chậm trên 100", "Slow requests per 100", 0, 20, 6],
      ["Phân vị", "Percentile", 90, 99, 95],
    ],
    result: ["Độ trễ tại phân vị", "Latency at percentile"],
    unit: "ms",
    formula: "const calculate = (slow,p)=>p<=100-slow?100:900",
    rule: (slow, p) => (p <= 100 - slow ? 100 : 900),
    hint: [
      "Các lượt nhanh mất 100 ms, chậm mất 900 ms. Thử 5 rồi 6 lượt chậm ở p95 để tìm ranh giới theo hạng gần trên.",
      "Fast requests take 100 ms, slow ones 900 ms. Switch from five to six slow requests at p95 using nearest rank.",
    ],
  },
  LAB34: {
    fields: [
      ["Lượt xác nhận", "Confirmations", 10, 70, 53],
      ["Lượt trùng trong lô", "Duplicates in batch", 0, 10, 3],
    ],
    result: ["Bài còn chờ trong 70 bài", "Still pending out of 70"],
    formula: "const calculate = (events,duplicates)=>70-(events-duplicates)",
    rule: (events, duplicates) => 70 - (events - duplicates),
    hint: [
      "Mỗi mã bài chỉ được tính một lần. So kết quả khi không có bản ghi trùng với khi có ba bản ghi trùng.",
      "Count each submission ID once. Compare no duplicates with three duplicate events.",
    ],
  },
  LAB35: {
    fields: [
      ["Mất dữ liệu (phút)", "Data loss (min)", 0, 30, 10],
      ["Thời gian phục hồi", "Recovery minutes", 10, 60, 37],
    ],
    result: ["Số chỉ tiêu đạt trên 2", "Objectives met out of 2"],
    formula: "const calculate = (loss,time)=>Number(loss<=15)+Number(time<=45)",
    rule: (loss, time) => Number(loss <= 15) + Number(time <= 45),
    hint: [
      "RPO giới hạn mất dữ liệu ở 15 phút. RTO cho phép 45 phút gián đoạn. Mẫu cần được kiểm chứng trước khi sử dụng.",
      "RPO limits loss to 15 minutes. RTO limits downtime to 45. Verify the backup separately before use.",
    ],
  },
  LAB36: {
    fields: [
      ["Trước cải tiến (phút)", "Before (min)", 1, 30, 15],
      ["Sau cải tiến (phút)", "After (min)", 1, 30, 6],
    ],
    result: ["Mức giảm thời gian phát hiện", "Detection time reduction"],
    unit: "%",
    formula:
      "const calculate = (before,after)=>Math.round(100*(before-after)/before)",
    rule: (before, after) => Math.round((100 * (before - after)) / before),
    hint: [
      "Mốc cũ là mẫu số. Kết quả âm nghĩa là phát hiện chậm hơn. Thử đổi chỗ hai mốc và xem vì sao phần trăm khác nhau.",
      "Use the old time as denominator. Negative means slower detection. Swap values to see why percentages differ.",
    ],
  },
  LAB37: {
    fields: [
      ["Bị ảnh hưởng", "Affected", 0, 1000, 300],
      ["Được dự phòng cứu (%)", "Fallback coverage (%)", 0, 100, 50],
    ],
    result: [
      "Còn gián đoạn trên 2.000 người",
      "Still interrupted out of 2,000",
    ],
    formula:
      "const calculate = (affected,coverage)=>affected-Math.floor(affected*coverage/100)",
    rule: (affected, coverage) =>
      affected - Math.floor((affected * coverage) / 100),
    hint: [
      "Thử khi dự phòng chỉ giúp một nửa nhóm bị ảnh hưởng. Làm tròn xuống số người đã khôi phục.",
      "Try a fallback reaching only half the affected group. Recovered users are rounded down.",
    ],
  },
  LAB38: {
    fields: [
      ["Bắt đầu sau 09:00", "Start after 09:00", 0, 10, 4],
      ["Kết thúc sau 09:00", "End after 09:00", 11, 59, 20],
    ],
    result: ["Thời gian gián đoạn", "Duration"],
    unit: "min",
    formula: "const calculate = (start,end)=>end-start",
    rule: (start, end) => end - start,
    hint: [
      "Viết lại bằng mẫu “We observed timeouts for … minutes.” Không suy ra nguyên nhân chỉ vì lỗi xuất hiện sau phát hành.",
      "Use “We observed timeouts for … minutes.” Timing alone cannot attribute the incident to a release.",
    ],
  },
  LAB39: {
    fields: [
      ["Vận tốc (px/s)", "Speed (px/s)", 30, 240, 120],
      ["Khung hình mỗi giây", "Frames per second", 30, 120, 60],
    ],
    result: ["Quãng đường mỗi khung", "Distance per frame"],
    unit: "px",
    formula: "const calculate = (speed,fps)=>Number((speed/fps).toFixed(2))",
    rule: (speed, fps) => Number((speed / fps).toFixed(2)),
    hint: [
      "Tăng FPS gấp đôi, giữ vận tốc. Quãng đường mỗi khung giảm một nửa, tổng sau một giây không đổi nếu dùng thời gian thực.",
      "Double FPS at constant speed. Distance per frame halves. Elapsed-time movement preserves total distance.",
    ],
  },
  LAB40: {
    fields: [
      ["Chi (nghìn đồng)", "Spend (thousand VND)", 100, 1000, 500],
      ["Đơn đã xác nhận", "Confirmed orders", 1, 30, 10],
    ],
    result: ["CPA (nghìn đồng)", "CPA (thousand VND)"],
    formula:
      "const calculate = (spend,orders)=>Number((spend/orders).toFixed(2))",
    rule: (spend, orders) => Number((spend / orders).toFixed(2)),
    hint: [
      "So với 60 nghìn đồng lợi nhuận trước quảng cáo trên mỗi đơn. Thử tìm số đơn tối thiểu khi chi 500 nghìn.",
      "Compare with 60k contribution per order before ads. Find the minimum orders at 500k spend.",
    ],
  },
};
