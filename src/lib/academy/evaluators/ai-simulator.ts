import type { CriterionResult, EvaluationSummary } from "@/lib/academy/types";

export type AiSplitChoice = "100_0_0" | "70_15_15" | "80_10_10" | "40_30_30";
export type AiScalerOrder = "fit_all_before_split" | "fit_train_only";
export type AiLearningRate = "0.0001" | "0.01" | "0.5";
export type AiEpochs = 3 | 15 | 80;
export type AiEvalMetric = "accuracy_only" | "f1_precision_recall";

export interface AiTrainingConfig {
  split: AiSplitChoice;
  scalerOrder: AiScalerOrder;
  learningRate: AiLearningRate;
  epochs: AiEpochs;
  evalMetric: AiEvalMetric;
  diagnosisNote: string;
}

export interface AiEpochPoint {
  epoch: number;
  trainLoss: number;
  valLoss: number;
}

export interface AiTrainingSimOutput {
  curve: AiEpochPoint[];
  trainLossFinal: number;
  valLossFinal: number;
  realTestF1: number;
  reportedValF1: number;
  precision: number;
  recall: number;
  statusTag: "optimal" | "leakage" | "overfitting" | "underfitting" | "diverging" | "no_val";
  statusTitle: string;
  statusDetail: string;
  evaluation: EvaluationSummary;
}

/**
 * Deterministic, mathematically realistic ML pipeline simulator for AI1-01.
 * Models a 2,000-sample imbalanced classification dataset (90% clean / 10% suspicious).
 * Demonstrates Train/Val/Test split, Data Leakage, Learning Rate, Overfitting/Underfitting, and F1 vs Accuracy.
 */
export function runAi101Simulation(cfg: AiTrainingConfig): AiTrainingSimOutput {
  const curve: AiEpochPoint[] = [];
  const totalPoints = 10;

  let trainLossFinal = 0.24;
  let valLossFinal = 0.27;
  let reportedValF1 = 0.88;
  let realTestF1 = 0.87;
  let precision = 0.89;
  let recall = 0.86;
  let statusTag: AiTrainingSimOutput["statusTag"] = "optimal";
  let statusTitle = "Hội tụ ổn định · Tổng quát hóa tốt";
  let statusDetail =
    "Train Loss và Validation Loss cùng giảm đều và bám sát nhau, không rò rỉ dữ liệu, F1 trên tập Test đạt chuẩn.";

  const hasValSplit = cfg.split !== "100_0_0";
  const goodSplit = cfg.split === "70_15_15" || cfg.split === "80_10_10";
  const noLeakage = cfg.scalerOrder === "fit_train_only";

  if (!hasValSplit) {
    statusTag = "no_val";
    statusTitle = "Thiếu tập Validation/Test — Mù chất lượng mô hình";
    statusDetail =
      "Dùng 100% dữ liệu để train khiến không đo được độ tổng quát. Mô hình học thuộc lòng nhưng tụt F1 mạnh khi gặp dữ liệu mới.";
    trainLossFinal = 0.12;
    valLossFinal = 0.89;
    reportedValF1 = 0.0;
    realTestF1 = 0.46;
    precision = 0.51;
    recall = 0.42;
  } else if (cfg.learningRate === "0.5") {
    statusTag = "diverging";
    statusTitle = "Learning Rate quá lớn (0.5) — Phân kỳ / Loss dao động mạnh";
    statusDetail =
      "Bước cập nhật trọng số quá lớn làm mô hình nhảy qua điểm cực tiểu, Loss tăng vọt thay vì hội tụ.";
    trainLossFinal = 1.48;
    valLossFinal = 1.62;
    reportedValF1 = 0.29;
    realTestF1 = 0.27;
    precision = 0.31;
    recall = 0.25;
  } else if (cfg.learningRate === "0.0001" || cfg.epochs === 3) {
    statusTag = "underfitting";
    statusTitle = "Underfitting (Chưa đủ học) — Loss còn rất cao";
    statusDetail =
      cfg.learningRate === "0.0001"
        ? "Learning rate 0.0001 quá nhỏ nên trọng số cập nhật quá chậm trong số vòng hiện tại."
        : "Chỉ chạy 3 epochs chưa đủ để mô hình học đặc trưng phân loại.";
    trainLossFinal = 0.64;
    valLossFinal = 0.67;
    reportedValF1 = 0.52;
    realTestF1 = 0.51;
    precision = 0.58;
    recall = 0.46;
  } else if (cfg.epochs === 80) {
    statusTag = "overfitting";
    statusTitle = "Overfitting (Học vẹt) — Train Loss thấp nhưng Val Loss bật tăng";
    statusDetail =
      "Huấn luyện tới 80 epochs làm mô hình ghi nhớ nhiễu của tập Train: Train Loss về 0.05 nhưng Val Loss vọt lên 0.68.";
    trainLossFinal = 0.05;
    valLossFinal = 0.68;
    reportedValF1 = 0.63;
    realTestF1 = 0.59;
    precision = 0.66;
    recall = 0.54;
  } else if (!noLeakage) {
    statusTag = "leakage";
    statusTitle = "Phát hiện Rò rỉ Dữ liệu (Data Leakage)!";
    statusDetail =
      "Fit scaler trên toàn bộ dữ liệu TRƯỚC khi chia làm tập Validation thấy trước phân phối Test: điểm Val ảo 0.94 nhưng chạy Test thực tế tụt xuống 0.68!";
    trainLossFinal = 0.18;
    valLossFinal = 0.2;
    reportedValF1 = 0.94;
    realTestF1 = 0.68;
    precision = 0.71;
    recall = 0.65;
  } else if (!goodSplit) {
    statusTag = "underfitting";
    statusTitle = "Tập Train quá nhỏ (40%) — Thiếu dữ liệu học";
    statusDetail =
      "Chỉ dành 40% dữ liệu cho Train khiến mô hình không đủ mẫu học lớp thiểu số (10%), F1 dừng ở 0.72.";
    trainLossFinal = 0.41;
    valLossFinal = 0.46;
    reportedValF1 = 0.73;
    realTestF1 = 0.72;
    precision = 0.75;
    recall = 0.69;
  }

  // Generate 10 deterministic curve points across [1..epochs]
  for (let i = 0; i < totalPoints; i += 1) {
    const t = i / (totalPoints - 1);
    const epoch = Math.max(1, Math.round(1 + t * (cfg.epochs - 1)));
    let tr: number;
    let va: number;
    if (statusTag === "diverging") {
      tr = Number((0.85 + 0.55 * t + (i % 2 === 0 ? 0.18 : -0.1)).toFixed(2));
      va = Number((0.92 + 0.65 * t + (i % 2 === 0 ? 0.22 : -0.08)).toFixed(2));
    } else if (statusTag === "overfitting") {
      tr = Number((0.92 * Math.exp(-3.1 * t) + 0.04).toFixed(2));
      va = Number(
        (t < 0.35 ? 0.95 - 1.55 * t : 0.4 + 0.43 * ((t - 0.35) / 0.65)).toFixed(2),
      );
    } else if (statusTag === "underfitting") {
      tr = Number((0.95 - (0.95 - trainLossFinal) * t).toFixed(2));
      va = Number((0.98 - (0.98 - valLossFinal) * t).toFixed(2));
    } else {
      tr = Number((0.92 * Math.exp(-1.9 * t) + trainLossFinal * 0.65).toFixed(2));
      va = Number((0.95 * Math.exp(-1.75 * t) + valLossFinal * 0.68).toFixed(2));
    }
    curve.push({ epoch, trainLoss: tr, valLoss: va });
  }

  const c1Passed = goodSplit;
  const c2Passed = noLeakage;
  const c3Passed = cfg.learningRate === "0.01" && cfg.epochs === 15;
  const c4Passed = cfg.evalMetric === "f1_precision_recall";
  const cleanNote = cfg.diagnosisNote.trim();
  const c5Passed = cleanNote.length >= 20;

  const criteria: CriterionResult[] = [
    {
      id: "dataset-split",
      label: "1. Tách tập Train / Validation / Test hợp lý (70/15/15 hoặc 80/10/10)",
      passed: c1Passed,
      mandatory: true,
      points: c1Passed ? 20 : 0,
      maxPoints: 20,
      feedback: c1Passed
        ? `Đạt: Tỷ lệ ${cfg.split.replace(/_/g, "/")} đủ dữ liệu huấn luyện và giữ tập Val/Test độc lập.`
        : cfg.split === "100_0_0"
          ? "Chưa đạt: Tuyệt đối không dùng 100% dữ liệu để Train mà không có tập Val/Test độc lập."
          : "Chưa đạt: 40% Train là quá ít cho bộ 2.000 mẫu lệch lớp. Chọn 70/15/15 hoặc 80/10/10.",
    },
    {
      id: "no-data-leakage",
      label: "2. Chống rò rỉ dữ liệu (chỉ fit scaler trên Train sau khi tách)",
      passed: c2Passed,
      mandatory: true,
      points: c2Passed ? 25 : 0,
      maxPoints: 25,
      feedback: c2Passed
        ? "Đạt: Fit bộ chuẩn hóa chỉ trên tập Train rồi áp transform sang Val/Test — kết quả đánh giá trung thực."
        : "Chưa đạt (Data Leakage): Fit scaler trên cả tập trước khi tách làm thông tin của Test lọt vào Train, gây điểm ảo.",
    },
    {
      id: "hyperparams",
      label: "3. Chọn Learning Rate & Epochs hội tụ tốt (tránh Underfitting/Overfitting)",
      passed: c3Passed,
      mandatory: true,
      points: c3Passed ? 25 : 0,
      maxPoints: 25,
      feedback: c3Passed
        ? "Đạt: Learning Rate 0.01 và 15 epochs giúp Train/Val Loss giảm đều, đạt Real Test F1 = 0.87."
        : `${statusTitle}. ${statusDetail}`,
    },
    {
      id: "imbalanced-metric",
      label: "4. Chọn đúng chỉ số đánh giá cho dữ liệu mất cân bằng (90/10)",
      passed: c4Passed,
      mandatory: true,
      points: c4Passed ? 15 : 0,
      maxPoints: 15,
      feedback: c4Passed
        ? "Đạt: Dùng Precision, Recall & F1-score giúp phát hiện chính xác lớp thiểu số 10%."
        : "Chưa đạt: Với dữ liệu 90% sạch / 10% bất thường, một mô hình đoán toàn bộ 'sạch' vẫn đạt 90% Accuracy nhưng bỏ sót 100% cảnh báo! Hãy chọn Precision / Recall / F1.",
    },
    {
      id: "diagnosis-note",
      label: "5. Ghi chú chẩn đoán chất lượng mô hình",
      passed: c5Passed,
      mandatory: false,
      points: c5Passed ? 15 : 0,
      maxPoints: 15,
      pendingManualReview: true,
      feedback: c5Passed
        ? "Đã ghi nhận phân tích mô hình của bạn (chấm luyện tập cục bộ M1)."
        : "Viết ngắn (≥ 20 ký tự) giải thích vì sao phải tách Train/Val/Test trước khi chuẩn hóa hoặc vì sao Accuracy gây hiểu nhầm.",
    },
  ];

  const score = criteria.reduce((s, c) => s + c.points, 0);
  const mandatoryPassed = criteria.filter((c) => c.mandatory).every((c) => c.passed);
  const passed = mandatoryPassed && score >= 80;

  return {
    curve,
    trainLossFinal,
    valLossFinal,
    realTestF1,
    reportedValF1,
    precision,
    recall,
    statusTag,
    statusTitle,
    statusDetail,
    evaluation: {
      roomId: "AI1-01",
      passed,
      score,
      maxScore: 100,
      mandatoryPassed,
      criteria,
      warnings: !noLeakage
        ? ["Cảnh báo rò rỉ dữ liệu: Điểm Val hiển thị cao giả (0.94) nhưng Test thực tế tụt mạnh (0.68)."]
        : [],
      summary: passed
        ? `Đạt mức luyện tập (${score}/100)! Mô hình hội tụ sạch, không rò rỉ dữ liệu, Real Test F1 = ${realTestF1}.`
        : `Chưa đạt (${score}/100). Quan sát biểu đồ Loss và điều chỉnh lại cấu hình huấn luyện.`,
      evaluatedAt: new Date().toISOString(),
      mode: "local_practice",
    },
  };
}
