"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getUserEntitlement } from "@/lib/subscriptions";
import {
  getFullProTemplateProjectServer,
  isProTemplateServer,
} from "@/lib/studio-pro.server";
import { projectSchema, type StudioProject } from "@/lib/studio-model";
import type { StudioCloudDocSummary, UpgradeRequestDTO } from "@/lib/types";

const upgradeRequestSchema = z.object({
  planCode: z.enum(["slide_pro", "creator_plus"]),
  billingCycle: z.enum(["monthly", "yearly"]),
  contactNote: z
    .string()
    .trim()
    .max(500, "Ghi chú liên hệ tối đa 500 ký tự.")
    .default(""),
});

export async function submitUpgradeRequestAction(
  formData: FormData,
): Promise<ActionResult<UpgradeRequestDTO>> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Hệ thống dữ liệu chưa được kết nối." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Vui lòng đăng nhập để gửi yêu cầu nâng hạng." };
  }

  const parsed = upgradeRequestSchema.safeParse({
    planCode: formData.get("planCode"),
    billingCycle: formData.get("billingCycle"),
    contactNote: String(formData.get("contactNote") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu yêu cầu không hợp lệ." };
  }

  const { data: existing } = await supabase
    .from("upgrade_requests")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "pending")
    .limit(1);

  if (existing && existing.length > 0) {
    return {
      ok: false,
      error: "Bạn đang có một yêu cầu nâng hạng chờ duyệt. Hãy đợi quản trị viên xử lý hoặc hủy yêu cầu cũ trước.",
    };
  }

  const { data, error } = await supabase
    .from("upgrade_requests")
    .insert({
      user_id: user.id,
      plan_code: parsed.data.planCode,
      billing_cycle: parsed.data.billingCycle,
      contact_note: parsed.data.contactNote,
    })
    .select(
      "id, user_id, plan_code, billing_cycle, contact_note, status, admin_note, reviewed_by, reviewed_at, created_at",
    )
    .single();

  if (error || !data) {
    return { ok: false, error: "Không thể gửi yêu cầu nâng hạng lúc này. Vui lòng thử lại." };
  }

  revalidatePath("/pricing");
  revalidatePath("/admin");
  return {
    ok: true,
    data: data as UpgradeRequestDTO,
    message: "Đã gửi yêu cầu nâng hạng. Quản trị viên sẽ kiểm tra và kích hoạt gói cho bạn.",
  };
}

export async function cancelUpgradeRequestAction(requestId: string): Promise<ActionResult> {
  if (!isSupabaseConfigured) return { ok: false, error: "Hệ thống chưa kết nối." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Vui lòng đăng nhập." };

  const { data, error } = await supabase
    .from("upgrade_requests")
    .update({ status: "cancelled" })
    .eq("id", requestId)
    .eq("user_id", user.id)
    .eq("status", "pending")
    .select("id");

  if (error || !data || data.length === 0) {
    return { ok: false, error: "Không thể hủy yêu cầu này." };
  }

  revalidatePath("/pricing");
  revalidatePath("/admin");
  return { ok: true, message: "Đã hủy yêu cầu nâng hạng." };
}

export async function saveStudioCloudDocAction(input: {
  docId?: string | null;
  expectedRevision?: number | null;
  forceOverwrite?: boolean;
  templateId?: string;
  project: StudioProject;
}): Promise<ActionResult<StudioCloudDocSummary>> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Dịch vụ đám mây chưa được kết nối." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Đăng nhập để lưu tài liệu Studio lên đám mây." };
  }

  const parsed = projectSchema.safeParse(input.project);
  if (!parsed.success) {
    return { ok: false, error: "Dữ liệu tài liệu không hợp lệ, không thể lưu lên đám mây." };
  }
  const project = parsed.data;

  const [{ data: profile }, { data: aal }] = await Promise.all([
    supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle(),
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
  ]);
  const verifiedAdmin = Boolean(profile?.is_admin && aal?.currentLevel === "aal2");
  const entitlement = await getUserEntitlement(user.id, verifiedAdmin);

  if (project.slides.length > entitlement.maxSlides) {
    return {
      ok: false,
      error: `Gói ${entitlement.planName} hỗ trợ tối đa ${entitlement.maxSlides} trang/tài liệu. Hãy rút gọn hoặc nâng cấp Slide Pro.`,
    };
  }

  const safeTemplateId = (input.templateId ?? "").slice(0, 80);
  if (safeTemplateId && isProTemplateServer(safeTemplateId) && !entitlement.unlocksProTemplates) {
    return {
      ok: false,
      error: "Mẫu này thuộc gói Slide Pro. Vui lòng nâng cấp tại trang Gói Slide Pro để lưu lên đám mây.",
    };
  }

  const serializedBytes = new TextEncoder().encode(JSON.stringify(project)).length;
  if (serializedBytes > 4 * 1024 * 1024) {
    return {
      ok: false,
      error: "Tài liệu vượt giới hạn 4 MB cho lưu đám mây (hãy giảm dung lượng ảnh chèn).",
    };
  }

  const cleanTitle = project.name.trim().slice(0, 140) || "Tài liệu Studio chưa đặt tên";
  const dbKind: "slides" | "word" = project.kind === "document" ? "word" : "slides";

  if (input.docId) {
    let updateQuery = supabase
      .from("studio_documents")
      .update({
        title: cleanTitle,
        kind: dbKind,
        template_id: safeTemplateId,
        slide_count: project.slides.length,
        payload: project,
      })
      .eq("id", input.docId)
      .eq("user_id", user.id);

    const checkRevision =
      !input.forceOverwrite &&
      typeof input.expectedRevision === "number" &&
      Number.isInteger(input.expectedRevision) &&
      input.expectedRevision > 0;

    if (checkRevision) {
      updateQuery = updateQuery.eq("revision", input.expectedRevision as number);
    }

    const { data, error } = await updateQuery
      .select("id, title, kind, template_id, slide_count, revision, created_at, updated_at")
      .maybeSingle();

    if (!error && !data && checkRevision) {
      const { data: currentRow } = await supabase
        .from("studio_documents")
        .select("id, revision")
        .eq("id", input.docId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (currentRow && Number(currentRow.revision ?? 1) !== input.expectedRevision) {
        return {
          ok: false,
          error:
            "CLOUD_REVISION_CONFLICT: Tài liệu đã được cập nhật ở tab hoặc thiết bị khác. Hãy tải bản mới nhất hoặc xác nhận lưu đè.",
        };
      }
    }

    if (error || !data) {
      return { ok: false, error: "Không thể cập nhật tài liệu trên đám mây." };
    }
    revalidatePath("/studio");
    return {
      ok: true,
      data: { ...data, revision: Number(data.revision ?? 1) } as StudioCloudDocSummary,
      message: "Đã cập nhật tài liệu lên đám mây.",
    };
  }

  if (entitlement.cloudDocCount >= entitlement.maxCloudDocs) {
    return {
      ok: false,
      error: `Bạn đã dùng hết ${entitlement.cloudDocCount}/${entitlement.maxCloudDocs} tài liệu đám mây của gói ${entitlement.planName}. Hãy xóa bớt hoặc nâng cấp Slide Pro.`,
    };
  }

  const { data, error } = await supabase
    .from("studio_documents")
    .insert({
      user_id: user.id,
      title: cleanTitle,
      kind: dbKind,
      template_id: safeTemplateId,
      slide_count: project.slides.length,
      payload: project,
    })
    .select("id, title, kind, template_id, slide_count, revision, created_at, updated_at")
    .single();

  if (error || !data) {
    if (error?.message?.includes("studio_cloud_quota_exceeded")) {
      return {
        ok: false,
        error: `Đã đạt giới hạn lưu trữ đám mây của gói ${entitlement.planName}. Nâng cấp Slide Pro để mở rộng.`,
      };
    }
    return { ok: false, error: "Không thể lưu tài liệu lên đám mây lúc này." };
  }

  revalidatePath("/studio");
  return {
    ok: true,
    data: { ...data, revision: Number(data.revision ?? 1) } as StudioCloudDocSummary,
    message: "Đã lưu tài liệu lên đám mây thành công.",
  };
}

export async function loadStudioCloudDocAction(
  docId: string,
): Promise<ActionResult<{ id: string; revision: number; project: StudioProject }>> {
  if (!isSupabaseConfigured) return { ok: false, error: "Dịch vụ đám mây chưa kết nối." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Vui lòng đăng nhập." };

  const { data, error } = await supabase
    .from("studio_documents")
    .select("id, revision, payload")
    .eq("id", docId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !data) {
    return { ok: false, error: "Không tìm thấy tài liệu đám mây này." };
  }

  const parsed = projectSchema.safeParse(data.payload);
  if (!parsed.success) {
    return { ok: false, error: "Cấu trúc tài liệu đám mây không tương thích." };
  }

  return {
    ok: true,
    data: { id: data.id, revision: Number(data.revision ?? 1), project: parsed.data },
  };
}

export async function deleteStudioCloudDocAction(docId: string): Promise<ActionResult> {
  if (!isSupabaseConfigured) return { ok: false, error: "Dịch vụ đám mây chưa kết nối." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Vui lòng đăng nhập." };

  const { data, error } = await supabase
    .from("studio_documents")
    .delete()
    .eq("id", docId)
    .eq("user_id", user.id)
    .select("id");

  if (error || !data || data.length === 0) {
    return { ok: false, error: "Không thể xóa tài liệu này." };
  }

  revalidatePath("/studio");
  return { ok: true, message: "Đã xóa tài liệu khỏi đám mây." };
}

/**
 * Server-side gated delivery of the 44 Slide Pro templates.
 * Free users and guests are rejected after live database entitlement verification.
 */
export async function getProTemplateProjectAction(
  templateId: string,
): Promise<ActionResult<StudioProject>> {
  const safeId = String(templateId ?? "").trim().slice(0, 80);
  if (!safeId) return { ok: false, error: "Mã mẫu không hợp lệ." };

  if (!isProTemplateServer(safeId)) {
    const project = getFullProTemplateProjectServer(safeId);
    if (!project) return { ok: false, error: "Không tìm thấy mẫu thiết kế." };
    return { ok: true, data: project };
  }

  if (!isSupabaseConfigured) {
    return { ok: false, error: "Dịch vụ tài khoản chưa kết nối." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Đăng nhập và nâng hạng gói Slide Pro để mở mẫu cao cấp này." };
  }

  const [{ data: profile }, { data: aal }] = await Promise.all([
    supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle(),
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
  ]);
  const verifiedAdmin = Boolean(profile?.is_admin && aal?.currentLevel === "aal2");
  const entitlement = await getUserEntitlement(user.id, verifiedAdmin);

  if (!entitlement.unlocksProTemplates) {
    return {
      ok: false,
      error: "Mẫu này dành riêng cho gói Slide Pro hoặc Creator Plus.",
    };
  }

  const project = getFullProTemplateProjectServer(safeId);
  if (!project) return { ok: false, error: "Không tìm thấy mẫu Slide Pro." };
  return { ok: true, data: project };
}
