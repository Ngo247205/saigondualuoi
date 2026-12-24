"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

async function requireAdminSession() {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: aal }] = await Promise.all([
    supabase.from("profiles").select("id, is_admin").eq("id", user.id).maybeSingle(),
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
  ]);

  if (!profile?.is_admin || aal?.currentLevel !== "aal2") return null;
  return { supabase, adminId: user.id };
}

const setPlanSchema = z.object({
  targetUserId: z.string().uuid(),
  planCode: z.enum(["free", "slide_pro", "creator_plus"]),
  billingCycle: z.enum(["monthly", "yearly", "lifetime"]),
  notes: z.string().trim().max(500).default(""),
});

export async function adminSetUserPlanAction(input: {
  targetUserId: string;
  planCode: "free" | "slide_pro" | "creator_plus";
  billingCycle: "monthly" | "yearly" | "lifetime";
  notes?: string;
}): Promise<ActionResult> {
  const ctx = await requireAdminSession();
  if (!ctx) return { ok: false, error: "Bạn không có quyền quản trị." };

  const parsed = setPlanSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Thông tin gói không hợp lệ." };

  const { targetUserId, planCode, billingCycle, notes } = parsed.data;
  const now = new Date();
  let expiresAt: string | null = null;
  if (planCode !== "free" && billingCycle === "monthly") {
    expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
  } else if (planCode !== "free" && billingCycle === "yearly") {
    expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();
  }

  const { error } = await ctx.supabase.from("user_subscriptions").upsert(
    {
      user_id: targetUserId,
      plan_code: planCode,
      status: "active",
      billing_cycle: planCode === "free" ? "monthly" : billingCycle,
      started_at: now.toISOString(),
      expires_at: expiresAt,
      updated_by: ctx.adminId,
      notes,
    },
    { onConflict: "user_id" },
  );

  if (error) return { ok: false, error: "Không thể cập nhật gói người dùng." };

  await ctx.supabase.from("admin_audit_logs").insert({
    admin_id: ctx.adminId,
    action: "set_user_plan",
    target_type: "subscription",
    target_id: targetUserId,
    details: { planCode, billingCycle, expiresAt, notes },
  });

  revalidatePath("/admin");
  revalidatePath("/pricing");
  revalidatePath("/studio");
  return { ok: true, message: `Đã cập nhật gói ${planCode} cho người dùng.` };
}

const reviewRequestSchema = z.object({
  requestId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  adminNote: z.string().trim().max(500).default(""),
});

export async function adminReviewUpgradeRequestAction(input: {
  requestId: string;
  decision: "approved" | "rejected";
  adminNote?: string;
}): Promise<ActionResult> {
  const ctx = await requireAdminSession();
  if (!ctx) return { ok: false, error: "Bạn không có quyền quản trị." };

  const parsed = reviewRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Dữ liệu xét duyệt không hợp lệ." };

  const { requestId, decision, adminNote } = parsed.data;
  const { error } = await ctx.supabase.rpc("admin_review_upgrade_request", {
    p_request_id: requestId,
    p_decision: decision,
    p_admin_note: adminNote,
  });

  if (error) {
    if (error.message.includes("request_not_found")) {
      return { ok: false, error: "Không tìm thấy yêu cầu nâng hạng." };
    }
    if (error.message.includes("request_already_processed")) {
      return { ok: false, error: "Yêu cầu này đã được xử lý trước đó." };
    }
    if (error.message.includes("forbidden")) {
      return { ok: false, error: "Bạn không có quyền quản trị." };
    }
    return { ok: false, error: "Không thể xét duyệt yêu cầu nâng hạng lúc này." };
  }

  revalidatePath("/admin");
  revalidatePath("/pricing");
  revalidatePath("/studio");
  return {
    ok: true,
    message:
      decision === "approved"
        ? "Đã duyệt và kích hoạt gói Premium cho người dùng."
        : "Đã từ chối yêu cầu nâng hạng.",
  };
}

export async function adminToggleAdminRoleAction(input: {
  targetUserId: string;
  isAdmin: boolean;
}): Promise<ActionResult> {
  const ctx = await requireAdminSession();
  if (!ctx) return { ok: false, error: "Bạn không có quyền quản trị." };

  const idCheck = z.string().uuid().safeParse(input.targetUserId);
  if (!idCheck.success) return { ok: false, error: "Mã người dùng không hợp lệ." };
  if (input.targetUserId === ctx.adminId) {
    return { ok: false, error: "Không thể tự thay đổi quyền quản trị của chính mình." };
  }

  const { error } = await ctx.supabase.rpc("admin_set_user_admin", {
    p_target_user: input.targetUserId,
    p_is_admin: input.isAdmin,
  });

  if (error) return { ok: false, error: "Không thể cập nhật quyền quản trị." };

  revalidatePath("/admin");
  return {
    ok: true,
    message: input.isAdmin ? "Đã cấp quyền quản trị viên." : "Đã thu hồi quyền quản trị viên.",
  };
}

export async function adminUpdateReportStatusAction(input: {
  reportId: string;
  status: "reviewing" | "resolved" | "dismissed";
}): Promise<ActionResult> {
  const ctx = await requireAdminSession();
  if (!ctx) return { ok: false, error: "Bạn không có quyền quản trị." };

  const idCheck = z.string().uuid().safeParse(input.reportId);
  if (!idCheck.success) return { ok: false, error: "Mã báo cáo không hợp lệ." };

  const { error } = await ctx.supabase
    .from("reports")
    .update({
      status: input.status,
      resolved_by: ctx.adminId,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", input.reportId);

  if (error) return { ok: false, error: "Không thể cập nhật trạng thái báo cáo." };

  await ctx.supabase.from("admin_audit_logs").insert({
    admin_id: ctx.adminId,
    action: "update_report_status",
    target_type: "report",
    target_id: input.reportId,
    details: { status: input.status },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/reports");
  return { ok: true, message: "Đã cập nhật trạng thái báo cáo." };
}

const updatePlanSchema = z.object({
  code: z.enum(["free", "slide_pro", "creator_plus"]),
  priceMonthlyVnd: z.coerce.number().int().min(0).max(100_000_000),
  priceYearlyVnd: z.coerce.number().int().min(0).max(1_000_000_000),
  maxSlides: z.coerce.number().int().min(5).max(200),
  maxCloudDocs: z.coerce.number().int().min(0).max(10000),
});

export async function adminUpdatePlanAction(input: {
  code: "free" | "slide_pro" | "creator_plus";
  priceMonthlyVnd: number;
  priceYearlyVnd: number;
  maxSlides: number;
  maxCloudDocs: number;
}): Promise<ActionResult> {
  const ctx = await requireAdminSession();
  if (!ctx) return { ok: false, error: "Bạn không có quyền quản trị." };

  const parsed = updatePlanSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Giá hoặc hạn mức gói không hợp lệ." };

  const { code, priceMonthlyVnd, priceYearlyVnd, maxSlides, maxCloudDocs } = parsed.data;
  const { error } = await ctx.supabase
    .from("subscription_plans")
    .update({
      price_monthly_vnd: priceMonthlyVnd,
      price_yearly_vnd: priceYearlyVnd,
      max_slides: maxSlides,
      max_cloud_docs: maxCloudDocs,
    })
    .eq("code", code);

  if (error) return { ok: false, error: "Không thể cập nhật cấu hình gói." };

  await ctx.supabase.from("admin_audit_logs").insert({
    admin_id: ctx.adminId,
    action: "update_subscription_plan",
    target_type: "plan",
    target_id: code,
    details: { priceMonthlyVnd, priceYearlyVnd, maxSlides, maxCloudDocs },
  });

  revalidatePath("/admin");
  revalidatePath("/pricing");
  revalidatePath("/studio");
  return { ok: true, message: `Đã lưu cấu hình gói ${code}.` };
}

export async function adminCleanupRateLimitsAction(
  olderThanHours = 24,
): Promise<ActionResult<{ deleted: number }>> {
  const ctx = await requireAdminSession();
  if (!ctx) return { ok: false, error: "Bạn không có quyền quản trị." };

  const safeHours = Math.min(Math.max(1, Math.trunc(olderThanHours)), 720);
  const { data, error } = await ctx.supabase.rpc("cleanup_old_rate_limits", {
    p_older_than_hours: safeHours,
  });

  if (error) return { ok: false, error: "Không thể dọn dữ liệu giới hạn tần suất lúc này." };
  const deleted = Number(data ?? 0);
  return {
    ok: true,
    data: { deleted },
    message: `Đã dọn ${deleted} bản ghi rate-limit cũ hơn ${safeHours} giờ.`,
  };
}
