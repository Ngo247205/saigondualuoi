import "server-only";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { FREE_TEMPLATE_COUNT, PRO_TEMPLATE_COUNT, TOTAL_TEMPLATE_COUNT } from "@/lib/studio-plans";
import type {
  StudioCloudDocSummary,
  SubscriptionPlanDTO,
  UpgradeRequestDTO,
  UserEntitlement,
} from "@/lib/types";

export const FALLBACK_PLANS: SubscriptionPlanDTO[] = [
  {
    code: "free",
    name: "Miễn phí",
    tagline:
      "Trải nghiệm mạng xã hội, tin nhắn realtime và bộ công cụ tạo Slide & Word cơ bản.",
    price_monthly_vnd: 0,
    price_yearly_vnd: 0,
    max_slides: 15,
    max_cloud_docs: 3,
    unlocks_pro_templates: false,
    unlocks_brand_kit: false,
    badge_label: null,
    features: [
      "Đầy đủ mạng xã hội, bảng tin, thước phim và tin nhắn realtime",
      `${FREE_TEMPLATE_COUNT} mẫu Slide và Word có thể chỉnh sửa và xuất tệp`,
      "Tạo nhanh từ nội dung sẵn có, tối đa 15 trang/tài liệu",
      "Lưu tối đa 3 tài liệu trên đám mây + lưu nháp cục bộ không giới hạn",
    ],
    sort_order: 1,
    active: true,
  },
  {
    code: "slide_pro",
    name: "Slide Pro",
    tagline:
      `Mở toàn bộ ${TOTAL_TEMPLATE_COUNT} mẫu và lưu dự án trên đám mây.`,
    price_monthly_vnd: 79000,
    price_yearly_vnd: 750000,
    max_slides: 50,
    max_cloud_docs: 50,
    unlocks_pro_templates: true,
    unlocks_brand_kit: true,
    badge_label: "Slide Pro",
    features: [
      `${TOTAL_TEMPLATE_COUNT} mẫu Slide và Word, gồm ${PRO_TEMPLATE_COUNT} mẫu Pro`,
      "Tạo tài liệu chuyên sâu tới 50 trang/tài liệu, bảng dữ liệu native",
      "Lưu trữ đám mây tới 50 dự án Studio đồng bộ giữa các thiết bị",
      "12 bảng màu, 12 phong cách thiết kế và phông chữ tiếng Việt",
      "Huy hiệu Slide Pro trên trang cá nhân & ưu tiên hỗ trợ",
    ],
    sort_order: 2,
    active: true,
  },
  {
    code: "creator_plus",
    name: "Creator Plus",
    tagline:
      "Dành cho nhà sáng tạo nội dung, giảng viên và đội nhóm cần lưu trữ lớn & mẫu mới liên tục.",
    price_monthly_vnd: 149000,
    price_yearly_vnd: 1420000,
    max_slides: 100,
    max_cloud_docs: 1000,
    unlocks_pro_templates: true,
    unlocks_brand_kit: true,
    badge_label: "Creator+",
    features: [
      "Toàn bộ quyền lợi của gói Slide Pro",
      "Tạo tài liệu lớn tới 100 trang/tài liệu",
      "Lưu trữ đám mây lên tới 1.000 tài liệu Studio",
      "Huy hiệu Creator+ nổi bật trên bảng tin & trang cá nhân",
      "Ưu tiên trải nghiệm bộ mẫu mới và tính năng Studio nâng cao",
    ],
    sort_order: 3,
    active: true,
  },
];

export const GUEST_ENTITLEMENT: UserEntitlement = {
  planCode: "free",
  planName: "Khách trải nghiệm",
  badgeLabel: null,
  maxSlides: 15,
  maxCloudDocs: 0,
  unlocksProTemplates: false,
  unlocksBrandKit: false,
  status: "active",
  billingCycle: "monthly",
  expiresAt: null,
  cloudDocCount: 0,
  isAuthenticated: false,
  isAdmin: false,
};

// Existing installations can still have the original catalog figures in plan copy.
function refreshCatalogCopy(value: string) {
  return value
    .replace(/\b40 mẫu Slide/g, FREE_TEMPLATE_COUNT + " mẫu Slide")
    .replace(/\b64(?:\/64)? mẫu/g, TOTAL_TEMPLATE_COUNT + " mẫu")
    .replace(/\b24 mẫu Slide Pro/g, PRO_TEMPLATE_COUNT + " mẫu Slide Pro")
    .replace(/12 bảng màu, 8 phong cách/g, "12 bảng màu, 12 phong cách");
}

function normalizePlan(row: any): SubscriptionPlanDTO {
  return {
    code: String(row.code),
    name: String(row.name),
    tagline: refreshCatalogCopy(String(row.tagline ?? "")),
    price_monthly_vnd: Number(row.price_monthly_vnd ?? 0),
    price_yearly_vnd: Number(row.price_yearly_vnd ?? 0),
    max_slides: Number(row.max_slides ?? 15),
    max_cloud_docs: Number(row.max_cloud_docs ?? 3),
    unlocks_pro_templates: Boolean(row.unlocks_pro_templates),
    unlocks_brand_kit: Boolean(row.unlocks_brand_kit),
    badge_label: row.badge_label ? String(row.badge_label) : null,
    features: Array.isArray(row.features) ? row.features.map((item: unknown) => refreshCatalogCopy(String(item))) : [],
    sort_order: Number(row.sort_order ?? 0),
    active: Boolean(row.active ?? true),
  };
}

export async function getSubscriptionPlans(): Promise<SubscriptionPlanDTO[]> {
  if (!isSupabaseConfigured) return FALLBACK_PLANS;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return FALLBACK_PLANS;
  return data.map(normalizePlan);
}

export async function getUserEntitlement(
  userId: string | null,
  isAdmin = false,
): Promise<UserEntitlement> {
  if (!userId || !isSupabaseConfigured) return GUEST_ENTITLEMENT;

  const supabase = await createClient();
  const [{ data: sub }, { count: docCount }, plans] = await Promise.all([
    supabase
      .from("user_subscriptions")
      .select("plan_code, status, billing_cycle, expires_at")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("studio_documents")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    getSubscriptionPlans(),
  ]);

  const now = Date.now();
  const subExpired = sub?.expires_at ? new Date(sub.expires_at).getTime() < now : false;
  const subValid =
    Boolean(sub) &&
    (sub?.status === "active" || sub?.status === "trialing") &&
    !subExpired;

  const effectiveCode = subValid && sub?.plan_code ? String(sub.plan_code) : "free";
  const plan =
    plans.find((item) => item.code === effectiveCode) ??
    plans.find((item) => item.code === "free") ??
    FALLBACK_PLANS[0];

  return {
    planCode: plan.code,
    planName: plan.name,
    badgeLabel: plan.badge_label,
    maxSlides: plan.max_slides,
    maxCloudDocs: plan.max_cloud_docs,
    unlocksProTemplates: plan.unlocks_pro_templates || isAdmin,
    unlocksBrandKit: plan.unlocks_brand_kit || isAdmin,
    status: subExpired ? "expired" : ((sub?.status as UserEntitlement["status"]) ?? "active"),
    billingCycle: (sub?.billing_cycle as UserEntitlement["billingCycle"]) ?? "monthly",
    expiresAt: sub?.expires_at ?? null,
    cloudDocCount: docCount ?? 0,
    isAuthenticated: true,
    isAdmin,
  };
}

export async function getMyUpgradeRequests(userId: string): Promise<UpgradeRequestDTO[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("upgrade_requests")
    .select("id, user_id, plan_code, billing_cycle, contact_note, status, admin_note, reviewed_by, reviewed_at, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);
  return (data ?? []) as UpgradeRequestDTO[];
}

export async function getMyStudioCloudDocs(userId: string): Promise<StudioCloudDocSummary[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("studio_documents")
    .select("id, title, kind, template_id, slide_count, revision, created_at, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(100);
  return (data ?? []).map((row: any) => ({
    ...row,
    revision: Number(row.revision ?? 1),
  })) as StudioCloudDocSummary[];
}
