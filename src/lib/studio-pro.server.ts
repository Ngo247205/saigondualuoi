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

// Pin the original tiers so adding a design never reclassifies an existing free template.
const PRO_TEMPLATE_ID_SET: ReadonlySet<string> = new Set([
  "biz-company-profile",
  "biz-brand-showcase",
  "biz-annual-strategy",
  "startup-pitch-deck",
  "startup-product-launch",
  "startup-mvp-roadmap",
  "mkt-lookbook-visual",
  "mkt-channel-audit",
  "mkt-campaign-plan",
  "edu-stem-visual",
  "edu-classroom-lesson",
  "edu-academic-seminar",
  "res-executive-summary",
  "res-market-report",
  "word-analysis-report",
  "tech-system-architecture",
  "tech-security-briefing",
  "tech-sprint-review",
  "travel-trip-itinerary",
  "travel-group-tour",
  "travel-food-guide",
  "event-recap-visual",
  "event-conference-agenda",
  "event-sponsorship-deck",
  ...studioTemplates.filter((template) => template.edition === "pro").map(({ id }) => id),
]);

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
 * Locked projects contain public cover fields and a count, never slide or closing copy.
 */
export function getStudioCatalogForViewer(unlocksProTemplates: boolean): StudioCatalogDTO {
  const templates = studioTemplates.map((tpl): StudioTemplate => {
    const pageCount = createStudioProject(tpl).slides.length;
    if (unlocksProTemplates || !PRO_TEMPLATE_ID_SET.has(tpl.id)) return { ...tpl, pageCount };
    const { id, name, category, kind, themeId, style, font, styleTag, title, description, coverImage, edition } = tpl;
    return {
      id, name, category, kind, themeId, style, font, styleTag, title, description, coverImage, edition,
      sections: [], coverOnly: true, pageCount,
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
      label: `${tpl.name} · ${tpl.styleTag}`,
      accentHex: jewel.accent,
      accent2Hex: jewel.accent2,
    };
  });
}
