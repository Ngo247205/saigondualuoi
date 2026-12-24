"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { reportSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/action-result";

export async function markNotificationReadAction(notificationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", notificationId)
    .eq("user_id", user.id);

  if (error) return { ok: false, error: "Không thể cập nhật thông báo." };

  revalidatePath("/notifications");
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null);

  if (error) return { ok: false, error: "Không thể cập nhật thông báo." };

  revalidatePath("/notifications");
  return { ok: true, message: "Đã đánh dấu tất cả là đã đọc." };
}

export async function deleteNotificationAction(notificationId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const { data, error } = await supabase
    .from("notifications")
    .delete()
    .eq("id", notificationId)
    .eq("user_id", user.id)
    .select("id");

  if (error || !data || data.length === 0) {
    return { ok: false, error: "Không thể xóa thông báo." };
  }

  revalidatePath("/notifications");
  return { ok: true, message: "Đã xóa thông báo." };
}

export async function reportContentAction(
  targetType: "post" | "user" | "comment" | "message",
  targetId: string,
  reason: string,
  details: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const parsed = reportSchema.safeParse({ reason, details });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Báo cáo không hợp lệ." };
  }

  const table =
    targetType === "post"
      ? "posts"
      : targetType === "user"
        ? "profiles"
        : targetType === "comment"
          ? "comments"
          : "messages";

  const { data: target } = await supabase.from(table).select("id").eq("id", targetId).maybeSingle();
  if (!target) {
    return { ok: false, error: "Không tìm thấy nội dung hoặc bạn không có quyền báo cáo." };
  }

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    target_type: targetType,
    target_id: targetId,
    reason: parsed.data.reason,
    details: parsed.data.details ?? "",
  });

  if (error) {
    if (error.message.includes("rate_limit_exceeded")) {
      return { ok: false, error: "Bạn gửi báo cáo quá nhanh. Vui lòng thử lại sau." };
    }
    return { ok: false, error: "Không thể gửi báo cáo. Vui lòng thử lại." };
  }

  return { ok: true, message: "Đã gửi báo cáo. Cảm ơn bạn đã giúp cộng đồng an toàn." };
}
