"use client";
import * as React from "react";
import {
  AlertTriangle,
  Check,
  FileText,
  Layers,
  Presentation,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SlidePreview } from "@/components/studio/slide-preview";
import {
  generateProjectFromContent,
  studioPurposes,
  type GenerateDocumentResult,
  type StudioPurposeId,
} from "@/lib/studio-generator";
import {
  getStudioTheme,
  studioFontMeta,
  studioFonts,
  studioStyleMeta,
  studioStyles,
  studioThemes,
  type StudioFont,
  type StudioProject,
  type StudioStyle,
  type StudioThemeId,
} from "@/lib/studio-model";

export interface QuickCreatePresetStyle {
  label: string;
  kind: StudioProject["kind"];
  themeId: StudioThemeId;
  style: StudioStyle;
  font: StudioFont;
}

interface StudioQuickCreateProps {
  maxPages: number;
  appliedStyle?: QuickCreatePresetStyle | null;
  onCreateProject: (project: StudioProject, notice?: string) => void;
}

export function StudioQuickCreate({ appliedStyle, onCreateProject, maxPages }: StudioQuickCreateProps) {
  const [topic, setTopic] = React.useState("");
  const [content, setContent] = React.useState("");
  const [purpose, setPurpose] = React.useState<StudioPurposeId>("presentation");
  const [audience, setAudience] = React.useState("");
  const [slideCountMode, setSlideCountMode] = React.useState<"auto" | "custom">("auto");
  const [targetSlides, setTargetSlides] = React.useState(6);
  const [kind, setKind] = React.useState<StudioProject["kind"]>("slides");
  const [themeId, setThemeId] = React.useState<StudioThemeId>("indigo");
  const [style, setStyle] = React.useState<StudioStyle>("modern");
  const [font, setFont] = React.useState<StudioFont>("Arial");
  const [feedback, setFeedback] = React.useState<GenerateDocumentResult | null>(null);
  const contentRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (!appliedStyle) return;
    setKind(appliedStyle.kind);
    setThemeId(appliedStyle.themeId);
    setStyle(appliedStyle.style);
    setFont(appliedStyle.font);
  }, [appliedStyle]);

  const currentPurpose = studioPurposes.find((item) => item.id === purpose) ?? studioPurposes[0];
  const currentTheme = getStudioTheme(themeId);

  const previewProject = React.useMemo<StudioProject>(
    () => ({
      version: 1,
      name: topic.trim() || "Tài liệu của bạn",
      author: audience.trim() ? `Dành cho ${audience.trim()}` : "",
      kind,
      themeId,
      style,
      font,
      slides: [
        {
          id: "quick-preview-cover",
          layout: "cover",
          title: topic.trim() || "Ý tưởng chính của tài liệu",
          subtitle: `${currentPurpose.label}${audience.trim() ? ` · ${audience.trim()}` : ""}`,
          body: "",
          notes: "",
          hidden: false,
          image: "",
        },
      ],
    }),
    [topic, audience, kind, themeId, style, font, currentPurpose.label],
  );

  const runGenerate = (allowOutlineOnly = false) => {
    const result = generateProjectFromContent({
      topic,
      content,
      purpose,
      audience,
      slideCountMode,
      targetSlides,
      maxPages,
      kind,
      themeId,
      style,
      font,
      allowOutlineOnly,
    });

    if (result.status === "ready") {
      setFeedback(null);
      onCreateProject(result.project, result.notice);
      return;
    }

    setFeedback(result);
  };

  return (
    <div className="studio-quick-card" id="studio-quick-create">
      <div className="studio-quick-header">
        <div>
          <span className="studio-quick-badge">
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            Tạo nhanh từ nội dung có sẵn
          </span>
          <h2>Nhập chủ đề và nội dung để tạo ngay tài liệu hoàn chỉnh</h2>
          <p>
            Hệ thống tự phân tích tiêu đề, đoạn văn và gạch đầu dòng của bạn để chia trang, chọn bố cục phù hợp và giữ nguyên thông tin — hoạt động trực tiếp trên trình duyệt, không cần khóa API.
          </p>
        </div>
        {appliedStyle && (
          <div className="studio-applied-pill">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Đang áp dụng phong cách: <strong>{appliedStyle.label}</strong>
          </div>
        )}
      </div>

      <div className="studio-quick-grid">
        {/* Left: Content & Audience inputs */}
        <div className="studio-quick-col">
          <div className="studio-field">
            <Label htmlFor="quick-topic">1. Chủ đề / Tên tài liệu</Label>
            <Input
              id="quick-topic"
              value={topic}
              onChange={(event) => {
                setTopic(event.target.value);
                if (feedback) setFeedback(null);
              }}
              placeholder="Ví dụ: Kế hoạch ra mắt sản phẩm quý 3, Bài giảng Kỹ năng thuyết trình…"
              maxLength={100}
            />
          </div>

          <div className="studio-field">
            <Label htmlFor="quick-content">2. Nội dung bạn muốn trình bày</Label>
            <Textarea
              ref={contentRef}
              id="quick-content"
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                if (feedback) setFeedback(null);
              }}
              rows={8}
              placeholder={
                "Dán nhiều đoạn văn, tiêu đề hoặc gạch đầu dòng tại đây…\n\nVí dụ:\n1. Mục tiêu dự án:\n- Rút ngắn thời gian chuẩn bị tài liệu\n- Thống nhất phong cách trình bày\n\n2. Lộ trình triển khai:\n- Tháng 1: Khảo sát nhu cầu\n- Tháng 2: Xây dựng bản thử\n- Tháng 3: Triển khai chính thức"
              }
            />
            <small className="studio-help-text">
              Mẹo: Dùng tiêu đề theo số (1. / # ), dấu gạch đầu dòng (- ) cho các ý, hoặc ngăn bằng <code>---</code> khi muốn tạo bố cục So sánh hai cột.
            </small>
          </div>

          <div className="studio-quick-row-2">
            <div className="studio-field">
              <Label htmlFor="quick-purpose">3. Mục đích</Label>
              <select
                id="quick-purpose"
                className="studio-select"
                value={purpose}
                onChange={(event) => setPurpose(event.target.value as StudioPurposeId)}
              >
                {studioPurposes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <small className="studio-help-text">{currentPurpose.hint}</small>
            </div>

            <div className="studio-field">
              <Label htmlFor="quick-audience">4. Đối tượng người xem</Label>
              <Input
                id="quick-audience"
                value={audience}
                onChange={(event) => setAudience(event.target.value)}
                placeholder="Ví dụ: Khách hàng, Ban lãnh đạo, Sinh viên…"
                maxLength={80}
              />
              <small className="studio-help-text">Giúp lời mở đầu và cấu trúc trang phù hợp hơn.</small>
            </div>
          </div>
        </div>

        {/* Right: Output, Page Count, Style & Live Preview */}
        <div className="studio-quick-col studio-quick-options">
          <div className="studio-field">
            <Label>5. Định dạng đầu ra</Label>
            <div className="studio-segment" role="group" aria-label="Chọn định dạng đầu ra">
              <button
                type="button"
                aria-pressed={kind === "slides"}
                onClick={() => setKind("slides")}
              >
                <Presentation className="h-4 w-4" aria-hidden="true" />
                PowerPoint (.pptx)
              </button>
              <button
                type="button"
                aria-pressed={kind === "document"}
                onClick={() => setKind("document")}
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Word (.docx)
              </button>
            </div>
            <small className="studio-help-text">
              Bạn vẫn có thể xuất cả hai định dạng .pptx và .docx sau khi vào trình chỉnh sửa.
            </small>
          </div>

          <div className="studio-field">
            <Label>6. Số trang / slide</Label>
            <div className="studio-slide-count-row">
              <div className="studio-segment" role="group" aria-label="Chế độ chọn số trang">
                <button
                  type="button"
                  aria-pressed={slideCountMode === "auto"}
                  onClick={() => {
                    setSlideCountMode("auto");
                    if (feedback) setFeedback(null);
                  }}
                >
                  Tự động chia
                </button>
                <button
                  type="button"
                  aria-pressed={slideCountMode === "custom"}
                  onClick={() => {
                    setSlideCountMode("custom");
                    if (feedback) setFeedback(null);
                  }}
                >
                  Chọn số trang
                </button>
              </div>
              {slideCountMode === "custom" && (
                <div className="studio-number-input">
                  <Label htmlFor="quick-slide-count" className="sr-only">
                    Số trang mong muốn
                  </Label>
                  <Input
                    id="quick-slide-count"
                    type="number"
                    min={3}
                    max={maxPages}
                    value={targetSlides}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      if (!Number.isNaN(next)) setTargetSlides(Math.max(3, Math.min(maxPages, next)));
                      if (feedback) setFeedback(null);
                    }}
                  />
                  <span>trang (3–{maxPages})</span>
                </div>
              )}
            </div>
            <small className="studio-help-text">
              Nếu nội dung dài hơn số trang bạn chọn, Studio sẽ báo rõ thay vì tự cắt mất chữ.
            </small>
          </div>

          <div className="studio-quick-row-2">
            <div className="studio-field">
              <Label htmlFor="quick-style">7. Phong cách thiết kế</Label>
              <select
                id="quick-style"
                className="studio-select"
                value={style}
                onChange={(event) => setStyle(event.target.value as StudioStyle)}
              >
                {studioStyles.map((item) => (
                  <option key={item} value={item}>
                    {studioStyleMeta[item].name}
                  </option>
                ))}
              </select>
              <small className="studio-help-text">{studioStyleMeta[style].description}</small>
            </div>

            <div className="studio-field">
              <Label htmlFor="quick-font">Phông chữ</Label>
              <select
                id="quick-font"
                className="studio-select"
                value={font}
                onChange={(event) => setFont(event.target.value as StudioFont)}
              >
                {studioFonts.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <small className="studio-help-text">{studioFontMeta[font]}</small>
            </div>
          </div>

          <div className="studio-field">
            <Label>Bảng màu ({currentTheme.name})</Label>
            <div className="studio-palette-strip" role="group" aria-label="Chọn bảng màu">
              {studioThemes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.name}
                  aria-label={`Chọn bảng màu ${item.name}`}
                  aria-pressed={themeId === item.id}
                  onClick={() => setThemeId(item.id)}
                  style={{ background: `#${item.soft}`, borderColor: `#${item.accent}` }}
                >
                  <i style={{ background: `#${item.accent}` }} />
                  {themeId === item.id && <Check className="h-3 w-3" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>

          <div className="studio-quick-live-preview">
            <div className="studio-quick-live-label">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Xem nhanh phong cách đã chọn
            </div>
            {kind === "slides" ? (
              <div className="studio-quick-preview-frame">
                <SlidePreview
                  project={previewProject}
                  slide={previewProject.slides[0]}
                  index={0}
                  label="Xem nhanh phong cách bìa"
                />
              </div>
            ) : (
              <div
                className="studio-quick-word-mini"
                style={{ borderTopColor: `#${currentTheme.accent}`, fontFamily: font }}
              >
                <span style={{ color: `#${currentTheme.accent}` }}>TÀI LIỆU WORD (.DOCX)</span>
                <strong style={{ color: `#${currentTheme.ink}` }}>
                  {topic.trim() || "Tên tài liệu của bạn"}
                </strong>
                <p>
                  {currentPurpose.label}
                  {audience.trim() ? ` · Dành cho ${audience.trim()}` : ""}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inline Feedback / Decisions (Empty, Topic-Only, Exceeds Page Budget) */}
      {feedback && feedback.status === "empty" && (
        <div className="studio-quick-alert" role="alert">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{feedback.message}</p>
        </div>
      )}

      {feedback && feedback.status === "needs_content" && (
        <div className="studio-quick-decision" role="status">
          <div className="studio-quick-decision-copy">
            <strong>Bạn chưa nhập nội dung chi tiết cho chủ đề “{feedback.topic}”</strong>
            <p>
              Studio không tự bịa số liệu hay giả vờ đã nghiên cứu thay bạn. Bạn có thể bổ sung nội dung thật ngay bây giờ, hoặc tạo trước một bộ đề cương khung (có ghi chú rõ phần cần điền).
            </p>
          </div>
          <div className="studio-quick-decision-actions">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setFeedback(null);
                contentRef.current?.focus();
              }}
            >
              Bổ sung nội dung
            </Button>
            <Button type="button" size="sm" onClick={() => runGenerate(true)}>
              Tạo đề cương cần hoàn thiện
            </Button>
          </div>
        </div>
      )}

      {feedback && feedback.status === "exceeds_limit" && (
        <div className="studio-quick-decision" role="status">
          <div className="studio-quick-decision-copy">
            <strong>Nội dung dài hơn số trang đang chọn ({feedback.targetSlides} trang)</strong>
            <p>{feedback.message}</p>
          </div>
          <div className="studio-quick-decision-actions">
            {feedback.naturalProject && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const chosen = feedback.naturalProject!;
                  setFeedback(null);
                  onCreateProject(
                    chosen,
                    `Đã tăng lên ${chosen.slides.length} trang để giữ đủ toàn bộ nội dung của bạn.`,
                  );
                }}
              >
                Tăng lên {feedback.requiredSlides} trang (giữ đủ nội dung)
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const chosen = feedback.notesCondensedProject;
                setFeedback(null);
                onCreateProject(
                  chosen,
                  `Đã gói gọn trong ${chosen.slides.length} trang và lưu nguyên văn nội dung chi tiết vào Ghi chú thuyết trình.`,
                );
              }}
            >
              Giữ {feedback.targetSlides} trang (lưu chi tiết vào Ghi chú)
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setFeedback(null);
                contentRef.current?.focus();
              }}
            >
              Quay lại tự rút gọn
            </Button>
          </div>
        </div>
      )}

      <div className="studio-quick-footer">
        <span className="studio-quick-footnote">
          Không cần nhập từng slide trước · Tạo xong mở ngay trình chỉnh sửa để tùy biến và tải tệp thật.
        </span>
        <Button type="button" size="lg" className="studio-primary-cta" onClick={() => runGenerate(false)}>
          <Wand2 className="h-4 w-4" aria-hidden="true" />
          Tạo tài liệu
        </Button>
      </div>
    </div>
  );
}
