import { studioTemplates } from "@/lib/studio-templates";
import type { StudioTemplate } from "@/lib/studio-model";

/**
 * Deterministically designates 24 exclusive templates as "Slide Pro"
 * while keeping 40 rich templates completely free across every category & format.
 */
const PRO_TEMPLATE_ID_SET: ReadonlySet<string> = (() => {
  const proIds = new Set<string>();
  const byCategory = new Map<string, StudioTemplate[]>();
  for (const tpl of studioTemplates) {
    const list = byCategory.get(tpl.category) ?? [];
    list.push(tpl);
    byCategory.set(tpl.category, list);
  }
  // Pick the most advanced/executive/visual designs (up to 24 total) while
  // always keeping at least half of every category free.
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

export function isProTemplate(templateId: string): boolean {
  return PRO_TEMPLATE_ID_SET.has(templateId);
}

export const PRO_TEMPLATE_COUNT = PRO_TEMPLATE_ID_SET.size;
export const FREE_TEMPLATE_COUNT = studioTemplates.length - PRO_TEMPLATE_ID_SET.size;

export function formatVnd(amount: number): string {
  if (amount <= 0) return "0đ";
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}
