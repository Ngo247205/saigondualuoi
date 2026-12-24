import { z } from "zod";

export const studioThemes = [
  { id: "indigo", name: "Chàm hiện đại", bg: "F5F5FB", ink: "21213D", accent: "6554C0", soft: "E8E5F5", dark: "1F1B3A" },
  { id: "ocean", name: "Xanh đại dương", bg: "F4F8FA", ink: "163746", accent: "147D92", soft: "DCEFF0", dark: "102B38" },
  { id: "forest", name: "Xanh lá tự nhiên", bg: "F5F8F3", ink: "263C2D", accent: "3E7E57", soft: "DFEBDF", dark: "183125" },
  { id: "coral", name: "Cam san hô", bg: "FFFAF5", ink: "492E2A", accent: "D56548", soft: "F9E7DE", dark: "3F2422" },
  { id: "rose", name: "Hồng sáng tạo", bg: "FFF7FA", ink: "492C40", accent: "B54278", soft: "F7E0EB", dark: "3C1D32" },
  { id: "gold", name: "Vàng cổ điển", bg: "FBF8EF", ink: "403725", accent: "A27C31", soft: "EEE5CC", dark: "332D1F" },
  { id: "slate", name: "Xám chuyên nghiệp", bg: "F5F6F8", ink: "243142", accent: "4A637F", soft: "E1E7ED", dark: "192433" },
  { id: "violet", name: "Tím đêm", bg: "F5F0FF", ink: "33274B", accent: "8650B6", soft: "E9DBF8", dark: "241B36" },
  { id: "emerald", name: "Ngọc lục bảo", bg: "F2FBF8", ink: "163B32", accent: "0F8A6C", soft: "D8F1E8", dark: "102E27" },
  { id: "crimson", name: "Đỏ biên tập", bg: "FDF6F6", ink: "3E1E22", accent: "B83748", soft: "F7E1E4", dark: "34171C" },
  { id: "amber", name: "Hổ phách ấm", bg: "FEF9F1", ink: "3F2C18", accent: "C26D1F", soft: "F6E6CF", dark: "332312" },
  { id: "midnight", name: "Xanh đêm công nghệ", bg: "F3F6FC", ink: "1A2640", accent: "2B5FD9", soft: "DFE8FA", dark: "121B2E" },
] as const;

export type StudioTheme = (typeof studioThemes)[number];
export type StudioThemeId = StudioTheme["id"];

export const studioThemeIds = studioThemes.map((theme) => theme.id) as [StudioThemeId, ...StudioThemeId[]];

export const studioStyles = [
  "minimal",
  "split",
  "editorial",
  "bold",
  "modern",
  "creative",
  "executive",
  "visual",
  "cinema",
  "folio",
  "press",
  "poster",
] as const;

export type StudioStyle = (typeof studioStyles)[number];

export const studioStyleMeta: Record<StudioStyle, { name: string; tag: string; description: string }> = {
  cinema: {
    name: "Toàn cảnh",
    tag: "Điện ảnh",
    description: "Ảnh tràn trang, tiêu đề lớn ở giữa, phù hợp kể chuyện bằng hình ảnh.",
  },
  folio: {
    name: "Tạp chí",
    tag: "Tạp chí",
    description: "Khung ảnh dọc trên nền giấy sáng với tiêu đề lệch trái.",
  },
  press: {
    name: "Ấn bản đêm",
    tag: "Ấn bản đêm",
    description: "Ảnh toàn chiều cao và mảng chữ tương phản trên nền đậm.",
  },
  poster: {
    name: "Áp phích",
    tag: "Áp phích",
    description: "Hàng chữ lớn phía trên dải ảnh ngang dành cho sản phẩm và sự kiện.",
  },
  minimal: {
    name: "Tối giản tinh gọn",
    tag: "Tối giản",
    description: "Nền sáng thoáng mắt, nhấn vào tiêu đề và nội dung chính.",
  },
  split: {
    name: "Bìa chia đôi hiện đại",
    tag: "Hiện đại",
    description: "Chia bố cục hai mảng cân đối, phù hợp thuyết trình sản phẩm.",
  },
  editorial: {
    name: "Biên tập học thuật",
    tag: "Học thuật",
    description: "Đường kẻ biên tập thanh lịch, chữ có chân dễ đọc báo cáo.",
  },
  bold: {
    name: "Nền tối nổi bật",
    tag: "Nền tối",
    description: "Nền tối tương phản cao, nổi bật trong phòng họp và sự kiện.",
  },
  modern: {
    name: "Thẻ hiện đại",
    tag: "Hiện đại",
    description: "Thanh nhấn bên trái kết hợp thẻ nội dung rõ ràng theo khối.",
  },
  creative: {
    name: "Sáng tạo hình khối",
    tag: "Sáng tạo",
    description: "Điểm nhấn hình học năng động cho marketing, sự kiện và portfolio.",
  },
  executive: {
    name: "Chuyên nghiệp doanh nghiệp",
    tag: "Chuyên nghiệp",
    description: "Thanh đầu trang đậm, khung trình bày chuẩn mực cho lãnh đạo.",
  },
  visual: {
    name: "Trực quan nhiều ảnh",
    tag: "Nhiều ảnh",
    description: "Ưu tiên khung ảnh lớn đi kèm chữ dễ đọc, hợp du lịch và sản phẩm.",
  },
};

export const studioFonts = [
  "Arial",
  "Calibri",
  "Times New Roman",
  "Georgia",
  "Verdana",
] as const;

export type StudioFont = (typeof studioFonts)[number];

export const studioFontMeta: Record<StudioFont, string> = {
  Arial: "Không chân, hiện đại và hiển thị ổn định trên hầu hết máy tính.",
  Calibri: "Gọn nhẹ, quen thuộc trong PowerPoint và Word văn phòng.",
  "Times New Roman": "Có chân cổ điển, phù hợp báo cáo, đề xuất và học thuật.",
  Georgia: "Có chân mềm mại, dễ đọc cho bài giảng và tài liệu biên tập.",
  Verdana: "Nét chữ thoáng rộng, dễ nhìn khi trình chiếu từ xa.",
};

export const layouts = [
  "cover",
  "toc",
  "bullets",
  "columns",
  "comparison",
  "process",
  "timeline",
  "table",
  "quote",
  "image",
  "closing",
] as const;

export type StudioLayout = (typeof layouts)[number];

export const layoutNames: Record<StudioLayout, string> = {
  cover: "Trang bìa",
  toc: "Mục lục",
  bullets: "Nội dung chính",
  columns: "Hai cột",
  comparison: "So sánh",
  process: "Quy trình",
  timeline: "Lộ trình",
  table: "Bảng dữ liệu",
  quote: "Thông điệp",
  image: "Ảnh và nội dung",
  closing: "Kết thúc",
};

export const layoutDescriptions: Record<StudioLayout, string> = {
  cover: "Mở đầu tài liệu với tiêu đề chính, mô tả ngắn và tác giả.",
  toc: "Liệt kê các phần chính có đánh số rõ ràng.",
  bullets: "Trình bày tối đa 6 ý chính ngắn gọn, mỗi ý một dòng.",
  columns: "Chia danh sách ý thành 2 cột cân đối.",
  comparison: "Đối chiếu 2 phương án hoặc ưu – nhược điểm thành hai bảng song song.",
  process: "Trình bày 2–4 bước thực hiện nối tiếp nhau theo thẻ.",
  timeline: "Hiển thị tối đa 5 mốc thời gian theo trục ngang.",
  table: "Hiển thị bảng dữ liệu chỉnh sửa được trong cả PowerPoint và Word (tách cột bằng dấu |).",
  quote: "Làm nổi bật một thông điệp cốt lõi hoặc nhận định quan trọng.",
  image: "Kết hợp hình ảnh minh họa bên phải với nội dung bên trái.",
  closing: "Khép lại bài trình bày với lời cảm ơn hoặc bước tiếp theo.",
};

/**
 * Local photographs with verified Unsplash license documented in public/photos/SOURCES.md.
 * No AI-generated imagery or unstable external hotlinks are used.
 */
export const studioStockPhotos = [
  { id: "friends", label: "Nhóm cộng đồng", path: "/photos/friends.jpg" },
  { id: "headphones", label: "Thiết bị âm thanh", path: "/photos/headphones.jpg" },
  { id: "watch", label: "Đồng hồ tối giản", path: "/photos/watch.jpg" },
  { id: "shoes", label: "Sản phẩm thời trang", path: "/photos/shoes.jpg" },
  { id: "bag", label: "Phụ kiện sáng tạo", path: "/photos/bag.jpg" },
  { id: "shirt", label: "Trang phục tối giản", path: "/photos/shirt.jpg" },
  { id: "bakery", label: "Bánh mì", path: "/photos/bakery.jpg" },
  { id: "beans", label: "Hạt cà phê", path: "/photos/beans.jpg" },
  { id: "bike", label: "Xe đạp", path: "/photos/bike.jpg" },
  { id: "bloom", label: "Hoa nắng", path: "/photos/bloom.jpg" },
  { id: "camera", label: "Máy ảnh", path: "/photos/camera.jpg" },
  { id: "city", label: "Đại lộ", path: "/photos/city.jpg" },
  { id: "clay", label: "Gốm", path: "/photos/clay.jpg" },
  { id: "coast", label: "Bờ biển", path: "/photos/coast.jpg" },
  { id: "coffee", label: "Quán cà phê", path: "/photos/coffee.jpg" },
  { id: "desk", label: "Văn phòng", path: "/photos/desk.jpg" },
  { id: "earth", label: "Trái Đất", path: "/photos/earth.jpg" },
  { id: "fashion", label: "Thời trang", path: "/photos/fashion.jpg" },
  { id: "field", label: "Đồi sương", path: "/photos/field.jpg" },
  { id: "food", label: "Ẩm thực", path: "/photos/food.jpg" },
  { id: "garden", label: "Làm vườn", path: "/photos/garden.jpg" },
  { id: "house", label: "Phòng khách", path: "/photos/house.jpg" },
  { id: "lake", label: "Hồ trên núi", path: "/photos/lake.jpg" },
  { id: "leaves", label: "Chồi non", path: "/photos/leaves.jpg" },
  { id: "library", label: "Thư viện", path: "/photos/library.jpg" },
  { id: "night", label: "Phố đêm", path: "/photos/night.jpg" },
  { id: "ocean", label: "Sóng biển", path: "/photos/ocean.jpg" },
  { id: "paint", label: "Mực màu", path: "/photos/paint.jpg" },
  { id: "paper", label: "Bút mực", path: "/photos/paper.jpg" },
  { id: "rail", label: "Đường sắt", path: "/photos/rail.jpg" },
  { id: "stars", label: "Dải Ngân Hà", path: "/photos/stars.jpg" },
  { id: "studio", label: "Phòng họp", path: "/photos/studio.jpg" },
  { id: "summit", label: "Dãy núi", path: "/photos/summit.jpg" },
  { id: "tech", label: "Vi mạch", path: "/photos/tech.jpg" },
  { id: "tower", label: "Cao ốc", path: "/photos/tower.jpg" },
  { id: "venue", label: "Sân khấu", path: "/photos/venue.jpg" },
  { id: "woods", label: "Rừng cây", path: "/photos/woods.jpg" },
  { id: "island", label: "Biển đảo", path: "/photos/island.jpg" },
  { id: "sky", label: "Trời sao", path: "/photos/sky.jpg" },
  { id: "canyon", label: "Hẻm núi", path: "/photos/canyon.jpg" },
  { id: "road", label: "Đường dài", path: "/photos/road.jpg" },
] as const;

const SAFE_LOCAL_PHOTO_RE = /^\/photos\/[a-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i;
const SAFE_DATA_IMAGE_RE = /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/=]+$/;

export function isValidStudioImage(value: string): boolean {
  if (!value) return true;
  return SAFE_DATA_IMAGE_RE.test(value) || SAFE_LOCAL_PHOTO_RE.test(value);
}

export const slideSchema = z.object({
  id: z.string().min(1).max(80),
  layout: z.enum(layouts),
  title: z.string().max(110),
  subtitle: z.string().max(180),
  body: z.string().max(1400),
  notes: z.string().max(2500),
  hidden: z.boolean().optional().default(false),
  image: z
    .string()
    .max(4200000)
    .refine(isValidStudioImage, "Ảnh không hợp lệ hoặc không thuộc định dạng được hỗ trợ.")
    .default(""),
});

export const MAX_STUDIO_PAGES = 100;

export const projectSchema = z
  .object({
    version: z.literal(1),
    name: z.string().min(1).max(110),
    author: z.string().max(80),
    kind: z.enum(["slides", "document"]),
    themeId: z.enum(studioThemeIds),
    style: z.enum(studioStyles),
    font: z.enum(studioFonts),
    slides: z.array(slideSchema).min(1).max(MAX_STUDIO_PAGES),
  })
  .refine(
    (project) =>
      project.slides.reduce(
        (size, slide) => size + (slide.image.startsWith("data:") ? slide.image.length : 0),
        0,
      ) <= 12000000,
    "Tổng dung lượng ảnh tải lên tối đa 12 MB.",
  )
  .refine(
    (project) => new Set(project.slides.map((slide) => slide.id)).size === project.slides.length,
    "Mã trang bị trùng. Hãy dùng bản nháp hợp lệ.",
  )
  .refine(
    (project) =>
      ![
        project.name,
        project.author,
        ...project.slides.flatMap((slide) => [slide.title, slide.subtitle, slide.body, slide.notes]),
      ].some((value) => /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(value)),
    "Nội dung có ký tự điều khiển không được hỗ trợ.",
  );

export type StudioSlide = z.infer<typeof slideSchema>;
export type StudioProject = z.infer<typeof projectSchema>;

export interface StudioTemplateSection {
  layout: StudioLayout;
  title: string;
  subtitle?: string;
  body: string;
  notes?: string;
  image?: string;
}

export interface StudioTemplate {
  id: string;
  name: string;
  category: string;
  kind: StudioProject["kind"];
  themeId: StudioThemeId;
  style: StudioStyle;
  font: StudioFont;
  styleTag: string;
  title: string;
  description: string;
  coverImage?: string;
  edition?: "free" | "pro";
  /** Original page count, including any pages omitted from a locked preview. */
  pageCount?: number;
  coverOnly?: boolean;
  sections: StudioTemplateSection[];
  closingTitle?: string;
  closingSubtitle?: string;
}

export function getStudioTheme(themeId: StudioThemeId): StudioTheme {
  return studioThemes.find((theme) => theme.id === themeId) ?? studioThemes[0];
}

export function createStudioProject(template: StudioTemplate): StudioProject {
  const pages: StudioSlide[] = [
    {
      id: "cover",
      layout: "cover",
      title: template.title,
      subtitle: template.description,
      body: "",
      notes: "",
      hidden: false,
      image: template.coverImage ?? "",
    },
    ...template.sections.map((section, index) => ({
      id: `section-${index + 1}`,
      layout: section.layout,
      title: section.title,
      subtitle: section.subtitle ?? "",
      body: section.body,
      notes: section.notes ?? "",
      hidden: false,
      image: section.image ?? "",
    })),
  ];

  if (template.kind === "slides" && !template.coverOnly && !pages.some((page) => page.layout === "closing")) {
    pages.push({
      id: "closing",
      layout: "closing",
      title: template.closingTitle ?? "Cảm ơn bạn đã lắng nghe",
      subtitle: template.closingSubtitle ?? "Sẵn sàng trao đổi và thống nhất các bước tiếp theo.",
      body: "",
      notes: "",
      hidden: false,
      image: "",
    });
  }

  return {
    version: 1,
    name: template.name,
    author: "",
    kind: template.kind,
    themeId: template.themeId,
    style: template.style,
    font: template.font,
    slides: pages,
  };
}

export function applyTemplateDesignKeepingContent(
  project: StudioProject,
  template: Pick<StudioTemplate, "themeId" | "style" | "font">,
): StudioProject {
  return {
    ...project,
    themeId: template.themeId,
    style: template.style,
    font: template.font,
  };
}
