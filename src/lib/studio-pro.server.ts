import "server-only";

import {
  createStudioProject,
  type StudioProject,
  type StudioTemplate,
} from "@/lib/studio-model";
import {
  getTemplateById,
  studioCategories,
  studioStyleTags,
  studioTemplates,
} from "@/lib/studio-templates";
import type { ButterflyShowcaseItem } from "@/components/studio/butterfly-slide-stage";

const PRO_TEMPLATE_ID_SET: ReadonlySet<string> = (() => {
  const proIds = new Set<string>();
  const byCategory = new Map<string, StudioTemplate[]>();
  for (const tpl of studioTemplates) {
    const list = byCategory.get(tpl.category) ?? [];
    list.push(tpl);
    byCategory.set(tpl.category, list);
  }
  for (const list of byCategory.values()) {
    const ranked = [...list].sort((a, b) => {
      const score = (t: StudioTemplate) =>
        (t.style === "executive" ? 3 : t.style === "visual" ? 3 : t.style === "bold" ? 2 : 0) +
        (t.sections.length >= 5 ? 2 : 0) +
        (t.styleTag === "Nền tối" || t.styleTag === "Nhiều ảnh" ? 2 : 0);
      return score(b) - score(a);
    });
    const take = Math.min(Math.floor(list.length / 2), 3);
    for (let i = 0; i < take && proIds.size < 24; i += 1) {
      if (ranked[i]) proIds.add(ranked[i].id);
    }
  }
  return proIds;
})();

export interface StudioCatalogDTO {
  templates: StudioTemplate[];
  proTemplateIds: string[];
  categories: string[];
  styleTags: string[];
  totalCount: number;
  freeCount: number;
  proCount: number;
}

export function isProTemplateServer(templateId: string): boolean {
  return PRO_TEMPLATE_ID_SET.has(templateId);
}

/**
 * Returns the template catalog tailored to the viewer's verified server entitlement.
 * When `unlocksProTemplates` is false, all 24 Pro templates are stripped to cover-only
 * stubs so inner slide layouts and copy are NEVER transmitted to guests or free users.
 */
export function getStudioCatalogForViewer(unlocksProTemplates: boolean): StudioCatalogDTO {
  const templates = studioTemplates.map((tpl): StudioTemplate => {
    if (unlocksProTemplates || !PRO_TEMPLATE_ID_SET.has(tpl.id)) {
      return tpl;
    }
    // Strip inner slides completely for non-Pro viewers: cover-only preview card.
    return {
      ...tpl,
      sections: [
        {
          layout: "bullets",
          title: `Nội dung chuyên sâu thuộc gói Slide Pro (${tpl.sections.length + 2} trang)`,
          subtitle: "Nâng hạng Slide Pro để mở khóa toàn bộ bố cục & xuất tệp gốc",
          body: "Bố cục chi tiết của mẫu cao cấp này được bảo vệ ở máy chủ và mở khóa ngay khi tài khoản nâng hạng Slide Pro.",
        },
      ],
    };
  });

  return {
    templates,
    proTemplateIds: [...PRO_TEMPLATE_ID_SET],
    categories: [...studioCategories],
    styleTags: [...studioStyleTags],
    totalCount: studioTemplates.length,
    freeCount: studioTemplates.length - PRO_TEMPLATE_ID_SET.size,
    proCount: PRO_TEMPLATE_ID_SET.size,
  };
}

export function getFullProTemplateProjectServer(templateId: string): StudioProject | null {
  const tpl = getTemplateById(templateId);
  if (!tpl) return null;
  return createStudioProject(tpl);
}

const SHOWCASE_JEWELS = [
  { label: "Đỏ Ruby", accent: "#f43f5e", accent2: "#fb923c" },
  { label: "Xanh Sapphire", accent: "#38bdf8", accent2: "#6366f1" },
  { label: "Tím Hoàng Gia", accent: "#a855f7", accent2: "#ec4899" },
  { label: "Lục Bảo", accent: "#10b981", accent2: "#06b6d4" },
  { label: "Vàng Hoàng Kim", accent: "#f59e0b", accent2: "#f43f5e" },
];

/**
 * Cover-only showcase items for /pricing (zero Pro inner slide bodies leaked).
 */
export function getProShowcaseItemsServer(): ButterflyShowcaseItem[] {
  const proSlides = studioTemplates
    .filter((t) => t.kind === "slides" && PRO_TEMPLATE_ID_SET.has(t.id))
    .slice(0, 5);

  return proSlides.map((tpl, idx) => {
    const coverOnly: StudioTemplate = { ...tpl, sections: [] };
    const proj = createStudioProject(coverOnly);
    const jewel = SHOWCASE_JEWELS[idx % SHOWCASE_JEWELS.length];
    return {
      project: { ...proj, slides: [proj.slides[0]] },
      slide: proj.slides[0],
      index: 0,
      label: `${tpl.name} — ${jewel.label}`,
      accentHex: jewel.accent,
      accent2Hex: jewel.accent2,
    };
  });
}
