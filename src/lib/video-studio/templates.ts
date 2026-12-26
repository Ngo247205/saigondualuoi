import {
  US_PER_SECOND,
  createDefaultTransform,
  createEmptyProject,
  type AspectRatio,
  type ClipTransform,
  type MediaAsset,
  type ShortMediaPolicy,
  type TextOverlayStyle,
  type TimelineClip,
  type TransitionConfig,
  type VideoProject,
} from "./schema";
import { packTrackWithOverlapTransitions } from "./timeline";

export interface TemplateSlotSpec {
  id: string;
  roleVi: string;
  roleEn: string;
  durationSec: number;
  transform: Partial<ClipTransform>;
  transitionIn: TransitionConfig;
  speed?: number;
  fallbackColor: string;
  overlay?: Partial<TextOverlayStyle> & {
    defaultTextVi: string;
    defaultTextEn: string;
  };
  /** For before/after curtain comparison slots. */
  isBeforeAfterReveal?: boolean;
  captionVi: string;
  captionEn: string;
}

export interface VideoTemplateSpec {
  id: string;
  version: number;
  nameVi: string;
  nameEn: string;
  taglineVi: string;
  taglineEn: string;
  rhythmLabel: string;
  aspectRatio: AspectRatio;
  accentHex: string;
  totalDurationSec: number;
  overlapTransitionMode?: boolean;
  slots: TemplateSlotSpec[];
}

export const VIDEO_TEMPLATES: readonly VideoTemplateSpec[] = [
  {
    id: "review-15s",
    version: 1,
    nameVi: "Review 15 giây",
    nameEn: "15s Product / Course Review",
    taglineVi: "Câu hỏi mở, hai cận cảnh chi tiết, kết quả nổi bật và CTA ngắn gọn.",
    taglineEn: "Opening hook, two zoomed close-ups, result highlight, and CTA.",
    rhythmLabel: "2 + 4 + 4 + 3 + 2s",
    aspectRatio: "9:16",
    accentHex: "#06b6d4",
    totalDurationSec: 15,
    slots: [
      {
        id: "hook",
        roleVi: "Câu hỏi mở",
        roleEn: "Opening Hook",
        durationSec: 2,
        transform: { fit: "cover", scale: 1.06, x: 0, y: 0 },
        transitionIn: { type: "zoom", durationUs: 300_000 },
        fallbackColor: "#0f172a",
        overlay: {
          defaultTextVi: "Có đáng thử trong 15 giây?",
          defaultTextEn: "Worth trying in 15 seconds?",
          badge: "REVIEW",
          fontSize: 54,
          y: 0.2,
          color: "#ffffff",
          backgroundColor: "rgba(6, 182, 212, 0.88)",
        },
        captionVi: "Có thật sự hiệu quả như lời đồn?",
        captionEn: "Does it actually live up to the hype?",
      },
      {
        id: "closeup-1",
        roleVi: "Cận cảnh 1",
        roleEn: "Close-up 1",
        durationSec: 4,
        transform: {
          fit: "cover",
          scale: 1.24,
          x: -0.06,
          y: 0.03,
          crop: { top: 0.04, right: 0.04, bottom: 0.04, left: 0.04 },
        },
        transitionIn: { type: "wipe-left", durationUs: 320_000 },
        fallbackColor: "#134e4a",
        overlay: {
          defaultTextVi: "Điểm cộng 1 · Gọn và trực quan",
          defaultTextEn: "Highlight 1 · Clean & Direct",
          fontSize: 42,
          y: 0.16,
          align: "left",
          x: 0.48,
          backgroundColor: "rgba(15, 23, 42, 0.78)",
        },
        captionVi: "Nhìn kỹ phần chi tiết xử lý rất gọn.",
        captionEn: "Look closely at the crisp details.",
      },
      {
        id: "closeup-2",
        roleVi: "Cận cảnh 2",
        roleEn: "Close-up 2",
        durationSec: 4,
        transform: {
          fit: "cover",
          scale: 1.26,
          x: 0.06,
          y: -0.03,
          crop: { top: 0.05, right: 0.03, bottom: 0.05, left: 0.03 },
        },
        transitionIn: { type: "wipe-left", durationUs: 320_000 },
        fallbackColor: "#1e3a5f",
        overlay: {
          defaultTextVi: "Điểm cộng 2 · Chạy ngay trên máy",
          defaultTextEn: "Highlight 2 · Runs Locally",
          fontSize: 42,
          y: 0.16,
          align: "right",
          x: 0.52,
          backgroundColor: "rgba(15, 23, 42, 0.78)",
        },
        captionVi: "Thao tác mượt ngay trên trình duyệt.",
        captionEn: "Smooth workflow straight in the browser.",
      },
      {
        id: "result",
        roleVi: "Kết quả thực tế",
        roleEn: "Real Result",
        durationSec: 3,
        transform: { fit: "contain", scale: 1, x: 0, y: 0 },
        transitionIn: { type: "fade", durationUs: 280_000 },
        fallbackColor: "#0c4a6e",
        overlay: {
          defaultTextVi: "Kết quả: Đạt chuẩn ngay lần đầu",
          defaultTextEn: "Result: Ready on first export",
          badge: "KẾT QUẢ",
          fontSize: 46,
          y: 0.22,
          backgroundColor: "rgba(16, 185, 129, 0.86)",
        },
        captionVi: "Kết quả rõ ràng, kiểm chứng trực tiếp.",
        captionEn: "Verified result, ready to share.",
      },
      {
        id: "cta",
        roleVi: "Lời kêu gọi CTA",
        roleEn: "Call to Action",
        durationSec: 2,
        transform: { fit: "cover", scale: 1.08, x: 0, y: 0 },
        transitionIn: { type: "zoom", durationUs: 250_000 },
        fallbackColor: "#172554",
        overlay: {
          defaultTextVi: "Lưu lại và tự thử ngay hôm nay →",
          defaultTextEn: "Save this and try it yourself →",
          fontSize: 48,
          y: 0.5,
          backgroundColor: "rgba(2, 132, 199, 0.9)",
        },
        captionVi: "Bấm thử mẫu này ngay trong Video Studio.",
        captionEn: "Try this template in Video Studio now.",
      },
    ],
  },
  {
    id: "quick-learn-30s",
    version: 1,
    nameVi: "Học nhanh 30 giây",
    nameEn: "30s Quick Lesson",
    taglineVi: "Mục tiêu bài học, 3 bước đánh số rõ ràng và thử thách cuối clip.",
    taglineEn: "Clear goal, three numbered steps, and a final learner challenge.",
    rhythmLabel: "3 + 7 + 7 + 8 + 5s",
    aspectRatio: "9:16",
    accentHex: "#3b82f6",
    totalDurationSec: 30,
    slots: [
      {
        id: "goal",
        roleVi: "Mục tiêu",
        roleEn: "Learning Goal",
        durationSec: 3,
        transform: { fit: "cover", scale: 1.02 },
        transitionIn: { type: "fade", durationUs: 300_000 },
        fallbackColor: "#0f172a",
        overlay: {
          defaultTextVi: "Nắm trọn kỹ năng trong 30 giây",
          defaultTextEn: "Master this concept in 30 seconds",
          badge: "MỤC TIÊU",
          fontSize: 50,
          y: 0.24,
          backgroundColor: "rgba(37, 99, 235, 0.88)",
        },
        captionVi: "Hôm nay mình nắm 3 bước cốt lõi.",
        captionEn: "Today we cover three essential steps.",
      },
      {
        id: "step-1",
        roleVi: "Bước 01",
        roleEn: "Step 01",
        durationSec: 7,
        transform: { fit: "contain", scale: 1.04 },
        transitionIn: { type: "wipe-left", durationUs: 350_000 },
        fallbackColor: "#1e293b",
        overlay: {
          defaultTextVi: "01 · Chuẩn bị đầu vào chuẩn",
          defaultTextEn: "01 · Prepare clean inputs",
          badge: "BƯỚC 1/3",
          fontSize: 44,
          align: "left",
          x: 0.48,
          y: 0.16,
          backgroundColor: "rgba(15, 23, 42, 0.85)",
        },
        captionVi: "Bước 1: Kiểm tra kỹ dữ liệu và khung đầu vào.",
        captionEn: "Step 1: Verify your input data and bounds.",
      },
      {
        id: "step-2",
        roleVi: "Bước 02",
        roleEn: "Step 02",
        durationSec: 7,
        transform: { fit: "cover", scale: 1.12, y: -0.04 },
        transitionIn: { type: "wipe-left", durationUs: 350_000 },
        fallbackColor: "#0f2942",
        overlay: {
          defaultTextVi: "02 · Thao tác đúng thứ tự",
          defaultTextEn: "02 · Execute in safe order",
          badge: "BƯỚC 2/3",
          fontSize: 44,
          align: "left",
          x: 0.48,
          y: 0.16,
          backgroundColor: "rgba(15, 23, 42, 0.85)",
        },
        captionVi: "Bước 2: Áp dụng từng thay đổi và quan sát ngay.",
        captionEn: "Step 2: Apply each change and observe immediately.",
      },
      {
        id: "step-3",
        roleVi: "Bước 03",
        roleEn: "Step 03",
        durationSec: 8,
        transform: { fit: "contain", scale: 1.08 },
        transitionIn: { type: "wipe-left", durationUs: 350_000 },
        fallbackColor: "#172554",
        overlay: {
          defaultTextVi: "03 · Kiểm chứng các ca biên",
          defaultTextEn: "03 · Verify edge cases",
          badge: "BƯỚC 3/3",
          fontSize: 44,
          align: "left",
          x: 0.48,
          y: 0.16,
          backgroundColor: "rgba(15, 23, 42, 0.85)",
        },
        captionVi: "Bước 3: Đừng quên kiểm tra ca biên trước khi kết thúc.",
        captionEn: "Step 3: Always test edge cases before finishing.",
      },
      {
        id: "challenge",
        roleVi: "Thử thách",
        roleEn: "Challenge",
        durationSec: 5,
        transform: { fit: "cover", scale: 1.05 },
        transitionIn: { type: "zoom", durationUs: 300_000 },
        fallbackColor: "#064e3b",
        overlay: {
          defaultTextVi: "Thử thách: Bạn chọn bước nào trước?",
          defaultTextEn: "Challenge: Which check runs first?",
          badge: "THỬ THÁCH",
          fontSize: 46,
          y: 0.46,
          backgroundColor: "rgba(16, 185, 129, 0.9)",
        },
        captionVi: "Thử thực hành lại bài lab ngay trên saigondualuoi!",
        captionEn: "Practice this lab directly on saigondualuoi!",
      },
    ],
  },
  {
    id: "diary-12s",
    version: 1,
    nameVi: "Nhật ký 12 giây",
    nameEn: "12s Daily Diary",
    taglineVi: "6 cảnh × 2 giây: xen kẽ khung rộng & chi tiết cận cảnh kèm nhãn thời gian.",
    taglineEn: "6 rhythmic 2-second cuts alternating wide & macro shots with timestamps.",
    rhythmLabel: "6 × 2s",
    aspectRatio: "9:16",
    accentHex: "#f59e0b",
    totalDurationSec: 12,
    slots: [
      {
        id: "d1",
        roleVi: "07:30 · Khung rộng",
        roleEn: "07:30 · Wide",
        durationSec: 2,
        transform: { fit: "contain", scale: 1 },
        transitionIn: { type: "fade", durationUs: 200_000 },
        fallbackColor: "#1c1917",
        overlay: {
          defaultTextVi: "07:30 · Khởi động buổi sáng",
          defaultTextEn: "07:30 · Morning start",
          badge: "07:30",
          fontSize: 38,
          y: 0.14,
          align: "left",
          x: 0.44,
          backgroundColor: "rgba(217, 119, 6, 0.85)",
        },
        captionVi: "07:30 · Mở đầu ngày học mới.",
        captionEn: "07:30 · Starting the study day.",
      },
      {
        id: "d2",
        roleVi: "09:15 · Cận chi tiết",
        roleEn: "09:15 · Detail",
        durationSec: 2,
        transform: { fit: "cover", scale: 1.28, x: -0.04, y: 0.02 },
        transitionIn: { type: "none", durationUs: 0 },
        fallbackColor: "#292524",
        overlay: {
          defaultTextVi: "09:15 · Chi tiết góc làm việc",
          defaultTextEn: "09:15 · Desk detail",
          badge: "09:15",
          fontSize: 38,
          y: 0.14,
          align: "right",
          x: 0.56,
          backgroundColor: "rgba(15, 23, 42, 0.8)",
        },
        captionVi: "09:15 · Tập trung từng chi tiết nhỏ.",
        captionEn: "09:15 · Focusing on small details.",
      },
      {
        id: "d3",
        roleVi: "12:00 · Khung rộng",
        roleEn: "12:00 · Wide",
        durationSec: 2,
        transform: { fit: "contain", scale: 1 },
        transitionIn: { type: "none", durationUs: 0 },
        fallbackColor: "#1e293b",
        overlay: {
          defaultTextVi: "12:00 · Nghỉ trưa nạp năng lượng",
          defaultTextEn: "12:00 · Midday recharge",
          badge: "12:00",
          fontSize: 38,
          y: 0.14,
          align: "left",
          x: 0.44,
          backgroundColor: "rgba(217, 119, 6, 0.85)",
        },
        captionVi: "12:00 · Toàn cảnh nghỉ trưa ngắn.",
        captionEn: "12:00 · Wide shot midday break.",
      },
      {
        id: "d4",
        roleVi: "15:40 · Cận chi tiết",
        roleEn: "15:40 · Detail",
        durationSec: 2,
        transform: { fit: "cover", scale: 1.3, x: 0.05, y: -0.03 },
        transitionIn: { type: "none", durationUs: 0 },
        fallbackColor: "#0f172a",
        overlay: {
          defaultTextVi: "15:40 · Chạy kiểm thử & sửa lỗi",
          defaultTextEn: "15:40 · Testing & fixing",
          badge: "15:40",
          fontSize: 38,
          y: 0.14,
          align: "right",
          x: 0.56,
          backgroundColor: "rgba(15, 23, 42, 0.8)",
        },
        captionVi: "15:40 · Hoàn thiện bài thực hành.",
        captionEn: "15:40 · Polishing the lab work.",
      },
      {
        id: "d5",
        roleVi: "18:20 · Khung rộng",
        roleEn: "18:20 · Wide",
        durationSec: 2,
        transform: { fit: "contain", scale: 1 },
        transitionIn: { type: "none", durationUs: 0 },
        fallbackColor: "#172554",
        overlay: {
          defaultTextVi: "18:20 · Chiều muộn",
          defaultTextEn: "18:20 · Evening walk",
          badge: "18:20",
          fontSize: 38,
          y: 0.14,
          align: "left",
          x: 0.44,
          backgroundColor: "rgba(217, 119, 6, 0.85)",
        },
        captionVi: "18:20 · Khung cảnh rộng cuối chiều.",
        captionEn: "18:20 · Evening wide frame.",
      },
      {
        id: "d6",
        roleVi: "21:00 · Cận tổng kết",
        roleEn: "21:00 · Closing Detail",
        durationSec: 2,
        transform: { fit: "cover", scale: 1.22 },
        transitionIn: { type: "fade", durationUs: 250_000 },
        fallbackColor: "#090d1a",
        overlay: {
          defaultTextVi: "21:00 · Gói ghém thành quả hôm nay",
          defaultTextEn: "21:00 · Wrapping up today's wins",
          badge: "21:00",
          fontSize: 40,
          y: 0.5,
          backgroundColor: "rgba(15, 23, 42, 0.84)",
        },
        captionVi: "21:00 · Một ngày trọn vẹn.",
        captionEn: "21:00 · A productive day complete.",
      },
    ],
  },
  {
    id: "before-after-10s",
    version: 1,
    nameVi: "Trước và sau 10 giây",
    nameEn: "10s Before & After",
    taglineVi: "Hai khung cùng tỷ lệ, cảnh giữa kéo màn so sánh trực tiếp từ trái sang phải.",
    taglineEn: "Matched framing with a live animated split-curtain reveal in the middle.",
    rhythmLabel: "4 + 2 + 4s",
    aspectRatio: "9:16",
    accentHex: "#10b981",
    totalDurationSec: 10,
    slots: [
      {
        id: "before",
        roleVi: "Trước khi sửa",
        roleEn: "Before",
        durationSec: 4,
        transform: { fit: "contain", scale: 1, x: 0, y: 0 },
        transitionIn: { type: "fade", durationUs: 250_000 },
        fallbackColor: "#450a0a",
        overlay: {
          defaultTextVi: "TRƯỚC · Bố cục cũ bị tràn & khó đọc",
          defaultTextEn: "BEFORE · Crowded & overflowing layout",
          badge: "TRƯỚC",
          fontSize: 42,
          y: 0.16,
          backgroundColor: "rgba(220, 38, 38, 0.88)",
        },
        captionVi: "Đây là trạng thái ban đầu trước khi tối ưu.",
        captionEn: "Here is the starting state before fixing.",
      },
      {
        id: "reveal",
        roleVi: "Kéo màn so sánh",
        roleEn: "Split-Screen Reveal",
        durationSec: 2,
        transform: { fit: "contain", scale: 1, x: 0, y: 0 },
        transitionIn: { type: "split-reveal", durationUs: 2_000_000 },
        isBeforeAfterReveal: true,
        fallbackColor: "#0f172a",
        overlay: {
          defaultTextVi: "TRƯỚC ◀ ▶ SAU",
          defaultTextEn: "BEFORE ◀ ▶ AFTER",
          fontSize: 44,
          y: 0.16,
          backgroundColor: "rgba(15, 23, 42, 0.88)",
        },
        captionVi: "Kéo màn so sánh hai trạng thái cùng tỷ lệ.",
        captionEn: "Comparing both states side by side.",
      },
      {
        id: "after",
        roleVi: "Sau khi sửa",
        roleEn: "After",
        durationSec: 4,
        transform: { fit: "contain", scale: 1, x: 0, y: 0 },
        transitionIn: { type: "none", durationUs: 0 },
        fallbackColor: "#064e3b",
        overlay: {
          defaultTextVi: "SAU · Rõ nét, căn chuẩn, dễ thao tác",
          defaultTextEn: "AFTER · Crisp, balanced & accessible",
          badge: "SAU",
          fontSize: 42,
          y: 0.16,
          backgroundColor: "rgba(16, 185, 129, 0.9)",
        },
        captionVi: "Và đây là kết quả sau khi hoàn chỉnh.",
        captionEn: "And here is the clean final result.",
      },
    ],
  },
  {
    id: "game-highlight-18s",
    version: 1,
    nameVi: "Game highlight 18 giây",
    nameEn: "18s Game Highlight",
    taglineVi: "Mở bằng pha kết quả, quay lại diễn biến, phát lại phóng chậm và bảng điểm.",
    taglineEn: "Result flash opener, main play, slow-focus replay, and closing scoreboard.",
    rhythmLabel: "3 + 6 + 6 + 3s",
    aspectRatio: "9:16",
    accentHex: "#8b5cf6",
    totalDurationSec: 18,
    slots: [
      {
        id: "cold-open",
        roleVi: "Mở bằng kết quả",
        roleEn: "Result Opener",
        durationSec: 3,
        transform: { fit: "cover", scale: 1.15 },
        transitionIn: { type: "zoom", durationUs: 250_000 },
        fallbackColor: "#2e1065",
        overlay: {
          defaultTextVi: "PHA LẬT KÈO PHÚT CUỐI!",
          defaultTextEn: "CLUTCH COMEBACK PLAY!",
          badge: "WIN +120",
          fontSize: 52,
          y: 0.2,
          backgroundColor: "rgba(124, 58, 237, 0.9)",
        },
        captionVi: "Xem pha kết liễu chỉ trong 3 giây đầu!",
        captionEn: "Watch the winning play right from the start!",
      },
      {
        id: "buildup",
        roleVi: "Diễn biến chính",
        roleEn: "Main Action",
        durationSec: 6,
        transform: { fit: "cover", scale: 1 },
        transitionIn: { type: "wipe-left", durationUs: 260_000 },
        fallbackColor: "#1e1b4b",
        overlay: {
          defaultTextVi: "Diễn biến · Canh góc & giữ vị trí",
          defaultTextEn: "Setup · Positioning & timing",
          badge: "LIVE",
          fontSize: 40,
          y: 0.14,
          backgroundColor: "rgba(15, 23, 42, 0.8)",
        },
        captionVi: "Quan sát cách giữ vị trí trước khi tung đòn.",
        captionEn: "Notice the clean positioning before engaging.",
      },
      {
        id: "replay",
        roleVi: "Phát lại nhấn mạnh",
        roleEn: "Slow-Focus Replay",
        durationSec: 6,
        speed: 0.75,
        transform: { fit: "cover", scale: 1.32, x: 0, y: 0.04 },
        transitionIn: { type: "fade", durationUs: 300_000 },
        fallbackColor: "#312e81",
        overlay: {
          defaultTextVi: "PHÁT LẠI 0.75× · Khoảnh khắc quyết định",
          defaultTextEn: "0.75× REPLAY · Decisive frame",
          badge: "REPLAY",
          fontSize: 40,
          y: 0.14,
          backgroundColor: "rgba(234, 88, 12, 0.88)",
        },
        captionVi: "Phóng cận và làm chậm để thấy rõ điểm va chạm.",
        captionEn: "Zoomed slow replay highlighting exact collision.",
      },
      {
        id: "scoreboard",
        roleVi: "Bảng điểm",
        roleEn: "Scoreboard",
        durationSec: 3,
        transform: { fit: "contain", scale: 1 },
        transitionIn: { type: "zoom", durationUs: 280_000 },
        fallbackColor: "#0f172a",
        overlay: {
          defaultTextVi: "TỔNG KẾT · 60 FPS ổn định · 0 lỗi va chạm",
          defaultTextEn: "FINAL SCORE · 60 FPS · 0 missed hits",
          badge: "SCOREBOARD",
          fontSize: 42,
          y: 0.48,
          backgroundColor: "rgba(16, 185, 129, 0.9)",
        },
        captionVi: "Thử thách tạo highlight tiếp theo ngay nhé!",
        captionEn: "Ready for the next match highlight!",
      },
    ],
  },
  {
    id: "screen-explainer-24s",
    version: 1,
    nameVi: "Giải thích bằng màn hình 24 giây",
    nameEn: "24s Screen Explainer",
    taglineVi: "Toàn cảnh màn hình, phóng lớn 2 vùng thao tác có chú thích và tổng kết.",
    taglineEn: "Full screen overview, two zoomed callout regions, and crisp takeaway.",
    rhythmLabel: "4 + 8 + 8 + 4s",
    aspectRatio: "9:16",
    accentHex: "#0ea5e9",
    totalDurationSec: 24,
    slots: [
      {
        id: "overview",
        roleVi: "Toàn cảnh màn hình",
        roleEn: "Full Overview",
        durationSec: 4,
        transform: { fit: "contain", scale: 1 },
        transitionIn: { type: "fade", durationUs: 300_000 },
        fallbackColor: "#082f49",
        overlay: {
          defaultTextVi: "Hướng dẫn nhanh trên giao diện thật",
          defaultTextEn: "Quick walkthrough on the real UI",
          badge: "MÀN HÌNH",
          fontSize: 44,
          y: 0.16,
          backgroundColor: "rgba(2, 132, 199, 0.9)",
        },
        captionVi: "Nhìn tổng thể giao diện trước khi đi vào từng vùng.",
        captionEn: "First, take in the full screen overview.",
      },
      {
        id: "zoom-area-1",
        roleVi: "Phóng vùng thao tác 1",
        roleEn: "Zoom Region 1",
        durationSec: 8,
        transform: { fit: "contain", scale: 1.48, x: 0.14, y: 0.08 },
        transitionIn: { type: "zoom", durationUs: 400_000 },
        fallbackColor: "#0c4a6e",
        overlay: {
          defaultTextVi: "Vùng 1 · Chọn tham số đầu vào tại đây",
          defaultTextEn: "Zone 1 · Configure input parameters here",
          badge: "CHÚ THÍCH 1",
          fontSize: 40,
          align: "left",
          x: 0.48,
          y: 0.16,
          backgroundColor: "rgba(15, 23, 42, 0.88)",
        },
        captionVi: "Phóng lớn góc trái để thấy rõ thanh công cụ cần bấm.",
        captionEn: "Zooming into the primary controls on the left.",
      },
      {
        id: "zoom-area-2",
        roleVi: "Phóng vùng thao tác 2",
        roleEn: "Zoom Region 2",
        durationSec: 8,
        transform: { fit: "contain", scale: 1.48, x: -0.14, y: -0.06 },
        transitionIn: { type: "wipe-left", durationUs: 350_000 },
        fallbackColor: "#0f172a",
        overlay: {
          defaultTextVi: "Vùng 2 · Đối chiếu kết quả & xác nhận",
          defaultTextEn: "Zone 2 · Verify output & confirm",
          badge: "CHÚ THÍCH 2",
          fontSize: 40,
          align: "right",
          x: 0.52,
          y: 0.16,
          backgroundColor: "rgba(15, 23, 42, 0.88)",
        },
        captionVi: "Chuyển sang vùng kết quả để kiểm tra độ chính xác.",
        captionEn: "Inspecting the result pane for accuracy.",
      },
      {
        id: "recap",
        roleVi: "Tổng kết",
        roleEn: "Summary",
        durationSec: 4,
        transform: { fit: "contain", scale: 1 },
        transitionIn: { type: "fade", durationUs: 300_000 },
        fallbackColor: "#020617",
        overlay: {
          defaultTextVi: "Tóm tắt: Chọn → Chạy thử → Kiểm chứng",
          defaultTextEn: "Recap: Pick → Test → Verify",
          badge: "TỔNG KẾT",
          fontSize: 46,
          y: 0.48,
          backgroundColor: "rgba(6, 182, 212, 0.9)",
        },
        captionVi: "Ghi nhớ 3 bước để áp dụng ngay vào bài của bạn.",
        captionEn: "Remember these three steps for your own workflow.",
      },
    ],
  },
] as const;

export function getTemplateById(id: string): VideoTemplateSpec | undefined {
  return VIDEO_TEMPLATES.find((t) => t.id === id);
}

export interface InstantiateTemplateOptions {
  projectName?: string;
  aspectRatio?: AspectRatio;
  lang?: "vi" | "en";
  headlineOverride?: string;
  ctaOverride?: string;
  shortMediaPolicy?: ShortMediaPolicy;
  overlapTransitions?: boolean;
  audioAsset?: MediaAsset | null;
}

/**
 * Instantiates a VideoProject from one of the 6 templates and user assets.
 * - Preserves extra user assets in `project.assets`
 * - Applies `shortMediaPolicy` cleanly when a video asset is shorter than its slot (never pitch-stretches audio!)
 * - Recalculates duration accurately if overlap transitions are enabled
 */
export function instantiateTemplate(
  template: VideoTemplateSpec,
  visualAssets: MediaAsset[],
  options?: InstantiateTemplateOptions,
): VideoProject {
  const lang = options?.lang ?? "vi";
  const aspectRatio = options?.aspectRatio ?? template.aspectRatio;
  const shortMediaPolicy = options?.shortMediaPolicy ?? "hold-last-frame";

  const project = createEmptyProject({
    name: options?.projectName ?? (lang === "en" ? template.nameEn : template.nameVi),
    aspectRatio,
    fps: 30,
    templateId: template.id,
  });

  const allAssets: MediaAsset[] = [...visualAssets];
  if (options?.audioAsset && !allAssets.some((a) => a.id === options.audioAsset!.id)) {
    allAssets.push(options.audioAsset);
  }
  project.assets = allAssets;

  const videoTrack = project.tracks[0];
  const overlayTrack = project.tracks[1];
  const audioTrack = project.tracks[2];

  let cursorUs = 0;

  template.slots.forEach((slot, index) => {
    // Before/After reveal slot compares asset[0] and asset[1]
    const assignedAsset = slot.isBeforeAfterReveal
      ? (visualAssets[1] ?? visualAssets[0] ?? null)
      : (visualAssets[index] ?? null);
    const compareAsset = slot.isBeforeAfterReveal
      ? (visualAssets[0] ?? null)
      : null;

    let slotDurationUs = Math.round(slot.durationSec * US_PER_SECOND);
    if (
      assignedAsset &&
      assignedAsset.kind === "video" &&
      typeof assignedAsset.durationUs === "number" &&
      assignedAsset.durationUs > 0 &&
      assignedAsset.durationUs < slotDurationUs &&
      shortMediaPolicy === "trim-slot"
    ) {
      slotDurationUs = Math.max(100_000, assignedAsset.durationUs);
    }

    const visualClip: TimelineClip = {
      id: `clip_${slot.id}_${index + 1}`,
      trackId: videoTrack.id,
      assetId: assignedAsset?.id ?? null,
      compareAssetId: compareAsset?.id ?? null,
      kind: assignedAsset ? assignedAsset.kind : "color",
      label: assignedAsset
        ? `${lang === "en" ? slot.roleEn : slot.roleVi} · ${assignedAsset.name}`
        : `${lang === "en" ? slot.roleEn : slot.roleVi} (Chưa có tệp)`,
      startUs: cursorUs,
      inUs: 0,
      durationUs: slotDurationUs,
      transform: createDefaultTransform(slot.transform),
      gain: 1,
      opacity: 1,
      speed: slot.speed ?? 1,
      fadeInUs: index === 0 ? 150_000 : 0,
      fadeOutUs: index === template.slots.length - 1 ? 250_000 : 0,
      muted: false,
      transitionIn: slot.transitionIn,
      color: slot.fallbackColor,
      slotId: slot.id,
      shortMediaPolicy,
    };
    videoTrack.clips.push(visualClip);

    if (slot.overlay) {
      let textContent =
        lang === "en" ? slot.overlay.defaultTextEn : slot.overlay.defaultTextVi;
      if (index === 0 && options?.headlineOverride?.trim()) {
        textContent = options.headlineOverride.trim();
      }
      if (
        index === template.slots.length - 1 &&
        options?.ctaOverride?.trim()
      ) {
        textContent = options.ctaOverride.trim();
      }

      overlayTrack.clips.push({
        id: `txt_${slot.id}_${index + 1}`,
        trackId: overlayTrack.id,
        assetId: null,
        kind: "text",
        label: textContent.slice(0, 32),
        startUs: cursorUs,
        inUs: 0,
        durationUs: slotDurationUs,
        transform: createDefaultTransform(),
        gain: 1,
        opacity: 1,
        speed: 1,
        fadeInUs: 120_000,
        fadeOutUs: 120_000,
        muted: false,
        transitionIn: { type: "fade", durationUs: 150_000 },
        text: {
          content: textContent,
          fontSize: slot.overlay.fontSize ?? 46,
          fontFamily: "Inter, 'Segoe UI', 'Noto Sans', Arial, sans-serif",
          color: slot.overlay.color ?? "#ffffff",
          backgroundColor:
            slot.overlay.backgroundColor ?? "rgba(8, 15, 32, 0.78)",
          strokeColor: slot.overlay.strokeColor ?? "#020617",
          strokeWidth: slot.overlay.strokeWidth ?? 3,
          align: slot.overlay.align ?? "center",
          x: slot.overlay.x ?? 0.5,
          y: slot.overlay.y ?? 0.18,
          maxWidthPct: slot.overlay.maxWidthPct ?? 0.84,
          bold: slot.overlay.bold ?? true,
          badge: slot.overlay.badge,
        },
        slotId: slot.id,
        shortMediaPolicy: "hold-last-frame",
      });
    }

    project.captions.push({
      id: `cap_${slot.id}_${index + 1}`,
      startUs: cursorUs + 80_000,
      endUs: Math.max(cursorUs + 200_000, cursorUs + slotDurationUs - 80_000),
      text: lang === "en" ? slot.captionEn : slot.captionVi,
    });

    cursorUs += slotDurationUs;
  });

  let finalProject = project;
  if (options?.overlapTransitions) {
    finalProject = packTrackWithOverlapTransitions(project, videoTrack.id);
    // Re-align overlays & captions to packed visual clips
    const packedVideoClips = finalProject.tracks[0].clips;
    finalProject.tracks[1].clips = finalProject.tracks[1].clips.map((txt, idx) => {
      const ref = packedVideoClips[idx];
      return ref ? { ...txt, startUs: ref.startUs, durationUs: ref.durationUs } : txt;
    });
    finalProject.captions = finalProject.captions.map((cap, idx) => {
      const ref = packedVideoClips[idx];
      return ref
        ? {
            ...cap,
            startUs: ref.startUs + 80_000,
            endUs: Math.max(ref.startUs + 200_000, ref.startUs + ref.durationUs - 80_000),
          }
        : cap;
    });
  }

  // Add background audio trimmed to project total duration (never stretched!)
  if (options?.audioAsset) {
    const totalUs =
      finalProject.tracks[0].clips.reduce(
        (m, c) => Math.max(m, c.startUs + c.durationUs),
        0,
      ) || US_PER_SECOND * template.totalDurationSec;
    const audioDur = options.audioAsset.durationUs
      ? Math.min(totalUs, options.audioAsset.durationUs)
      : totalUs;
    audioTrack.clips.push({
      id: `aud_bg_1`,
      trackId: audioTrack.id,
      assetId: options.audioAsset.id,
      kind: "audio",
      label: options.audioAsset.name,
      startUs: 0,
      inUs: 0,
      durationUs: Math.max(100_000, audioDur),
      transform: createDefaultTransform(),
      gain: 0.75,
      opacity: 1,
      speed: 1,
      fadeInUs: 300_000,
      fadeOutUs: 600_000,
      muted: false,
      transitionIn: { type: "none", durationUs: 0 },
      shortMediaPolicy: "trim-slot",
    });
  }

  return finalProject;
}
