export const topics = [
  "Phân vùng Wi-Fi",
  "Kiểm thử quyền",
  "Đối chiếu nhật ký",
  "Ngưỡng cảnh báo",
  "Khôi phục dữ liệu",
];
export const stages = topics.length * 2;
export const routes = ["Internet", "Máy in", "Kho điểm", "Quản trị"];
export const access = ["Đọc bài", "Nhận xét", "Sửa điểm", "Cấp quyền"];
export const evidence = [
  ["08:02", "Wi-Fi", "Máy 07", "Phiên A"],
  ["08:03", "Ứng dụng", "Xuất điểm", "Phiên B"],
  ["08:04", "Tài khoản", "Đổi vai trò", "Phiên A"],
  ["08:04", "Wi-Fi", "Máy 14", "Phiên B"],
  ["08:05", "Ứng dụng", "Đọc điểm", "Phiên A"],
  ["08:06", "Tài khoản", "Đổi vai trò", "Phiên C"],
];
// Synthetic risk scores paired with independently reviewed labels.
export const samples = [
  [
    [12, 0],
    [21, 0],
    [30, 0],
    [38, 0],
    [44, 0],
    [48, 1],
    [55, 0],
    [62, 1],
    [69, 1],
    [74, 0],
    [83, 1],
    [92, 1],
  ],
  [
    [10, 0],
    [18, 0],
    [27, 0],
    [33, 1],
    [40, 0],
    [47, 1],
    [56, 0],
    [65, 1],
    [73, 0],
    [80, 1],
    [87, 1],
    [98, 1],
  ],
];
export const backups = [
  // Time before outage, minutes to restore, integrity verified
  [
    [50, 10, 1],
    [25, 18, 1],
    [12, 36, 1],
    [5, 8, 0],
  ],
  [
    [55, 16, 1],
    [30, 28, 1],
    [15, 20, 0],
    [8, 40, 1],
  ],
];
export const missions = [
  [
    "Tách mạng khách",
    "Khách chỉ cần ra Internet. Bật hoặc tắt từng tuyến.",
    "Tách khách khỏi dịch vụ nội bộ nhưng vẫn giữ kết nối cần thiết.",
  ],
  [
    "Mở lớp thực hành",
    "Lớp cần Internet và máy in. Chặn mọi tuyến khác.",
    "Kiểm tra cả tuyến phải mở lẫn tuyến phải đóng sau mỗi lần đổi quy tắc.",
  ],
  [
    "Giao bài cho trợ giảng",
    "Chỉ cho trợ giảng đọc và nhận xét bài lớp A. Lớp B ngoài phạm vi.",
    "Quyền gắn với thao tác và đúng lớp. Chỉ kiểm tra vai trò là chưa đủ.",
  ],
  [
    "Bàn giao lớp",
    "Thu hồi lớp A. Trợ giảng chỉ được đọc bài lớp B.",
    "Khi đổi nhiệm vụ, phải kiểm lại cả quyền cũ lẫn quyền mới.",
  ],
  [
    "Nối sự kiện",
    "Chọn mọi dòng cùng phiên với lần đọc điểm lúc 08:05, kể cả dòng đó.",
    "Cùng thời điểm chưa chắc cùng phiên. Mã phiên giúp nối sự kiện, chưa đủ để kết luận ai thực hiện.",
  ],
  [
    "Soát lần xuất điểm",
    "Chọn mọi dòng cùng phiên với lần xuất điểm, kể cả dòng xuất.",
    "Dữ liệu cùng phiên có thể đến lệch thứ tự. Kiểm tra đồng hồ trước khi suy diễn nguyên nhân.",
  ],
  [
    "Giảm báo động nhầm",
    "Chọn ngưỡng để bắt ít nhất 4 sự cố và báo nhầm tối đa 1 lần.",
    "Tăng ngưỡng có thể giảm báo nhầm nhưng cũng bỏ sót sự cố.",
  ],
  [
    "Trực ca cao điểm",
    "Bắt ít nhất 5 sự cố. Giới hạn 2 lần báo nhầm.",
    "Đánh giá trên dữ liệu đã gắn nhãn và kiểm lại khi phân bố thay đổi.",
  ],
  [
    "Mở lại phòng thi",
    "Mất tối đa 30 phút dữ liệu. Dịch vụ phải trở lại trong 20 phút. Chọn bản đã kiểm.",
    "RPO giới hạn dữ liệu mất theo thời gian. RTO giới hạn thời gian gián đoạn.",
  ],
  [
    "Phục hồi bảng điểm",
    "Mất tối đa 10 phút dữ liệu. Khôi phục trong 45 phút từ bản đã kiểm.",
    "Một bản gần hơn chỉ phù hợp khi đủ tin cậy và đáp ứng cả hai mục tiêu.",
  ],
];
export function initialValue(step: number) {
  return [15, 1, 7, 3, 0, 0, 80, 80, -1, -1][step];
}
export function metrics(variant: number, threshold: number) {
  const set = samples[variant];
  const active = set.filter(([score]) => score >= threshold);
  const tp = active.filter(([, label]) => label).length;
  const fp = active.length - tp;
  const total = set.filter(([, label]) => label).length;
  return {
    tp,
    fp,
    miss: total - tp,
    precision: active.length ? Math.round((100 * tp) / active.length) : null,
    recall: Math.round((100 * tp) / total),
  };
}
export function feedback(step: number, value: number): string | null {
  const variant = step % 2;
  if (step < 4) {
    const target = [1, 3, 3, 16][step];
    const labels =
      step < 2
        ? routes
        : [...access.map((a) => a + " · A"), ...access.map((a) => a + " · B")];
    const extra = labels.find((_, i) => value & ~target & (1 << i));
    if (extra) return "Đang mở quá quyền ở mục “" + extra + "”.";
    return value === target ? null : "Vẫn thiếu một quyền cần cho nhiệm vụ.";
  }
  if (step < 6) {
    const id = evidence[variant ? 1 : 4][3];
    const selected = evidence.filter((_, i) => value & (1 << i));
    if (selected.some((row) => row[3] !== id))
      return "Có dòng khác mã phiên. Đừng chỉ so giờ.";
    return selected.length === evidence.filter((row) => row[3] === id).length
      ? null
      : "Còn thiếu sự kiện cùng mã phiên.";
  }
  if (step < 8) {
    const { tp, fp } = metrics(variant, value);
    if (tp < 4 + variant) return "Bỏ sót quá nhiều. Thử giảm ngưỡng.";
    return fp > 1 + variant ? "Báo nhầm quá nhiều. Thử tăng ngưỡng." : null;
  }
  const copy = backups[variant][value];
  if (!copy) return "Chọn một bản sao trên biểu đồ.";
  if (!copy[2]) return "Bản sao này chưa được kiểm tra.";
  if (copy[0] > (variant ? 10 : 30)) return "Khoảng mất dữ liệu vượt RPO.";
  if (copy[1] > (variant ? 45 : 20)) return "Thời gian phục hồi vượt RTO.";
  return null;
}
