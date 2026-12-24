"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/action-result";

function messageFor(error: { code?: string; message?: string } | null): string {
  if (!error) return "Không thể hoàn tất thao tác.";
  if (error.code === "23505" || error.message?.includes("duplicate key"))
    return "Đã có lời mời hoặc hai bạn đã là bạn bè.";
  if (error.message?.includes("rate_limit_exceeded"))
    return "Bạn thao tác quá nhanh. Vui lòng thử lại sau.";
  if (error.message?.includes("blocked")) return "Không thể tương tác với người dùng này.";
  if (error.message?.includes("row-level security") || error.message?.includes("permission"))
    return "Bạn không có quyền thực hiện thao tác này.";
  return "Không thể hoàn tất thao tác. Vui lòng thử lại.";
}

async function currentUserId(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function sendFriendRequestAction(targetId: string): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Bạn cần đăng nhập." };
  if (targetId === userId) return { ok: false, error: "Không thể kết bạn với chính mình." };

  const supabase = await createClient();
  const { error } = await supabase.from("friendships").insert({
    requester_id: userId,
    addressee_id: targetId,
    status: "pending",
  });

  if (error) return { ok: false, error: messageFor(error) };

  revalidatePath("/friends");
  revalidatePath("/notifications");
  return { ok: true, message: "Đã gửi lời mời kết bạn." };
}

export async function acceptFriendRequestAction(friendshipId: string): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Bạn cần đăng nhập." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("friendships")
    .update({ status: "accepted" })
    .eq("id", friendshipId)
    .eq("addressee_id", userId);

  if (error) return { ok: false, error: messageFor(error) };

  revalidatePath("/friends");
  revalidatePath("/notifications");
  revalidatePath("/feed");
  return { ok: true, message: "Đã chấp nhận lời mời kết bạn." };
}

export async function deleteFriendshipAction(friendshipId: string): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Bạn cần đăng nhập." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("friendships")
    .delete()
    .eq("id", friendshipId)
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);
  if (error) return { ok: false, error: messageFor(error) };

  revalidatePath("/friends");
  revalidatePath("/notifications");
  revalidatePath("/feed");
  return { ok: true, message: "Đã cập nhật kết nối." };
}

export async function blockUserAction(targetId: string): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Bạn cần đăng nhập." };
  if (targetId === userId) return { ok: false, error: "Không thể chặn chính mình." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("blocks")
    .insert({ blocker_id: userId, blocked_id: targetId });

  // 23505 = đã chặn trước đó; vẫn tiếp tục dọn friendship.
  if (error && error.code !== "23505") return { ok: false, error: messageFor(error) };

  await supabase
    .from("friendships")
    .delete()
    .or(
      `and(requester_id.eq.${userId},addressee_id.eq.${targetId}),and(requester_id.eq.${targetId},addressee_id.eq.${userId})`,
    );

  revalidatePath("/feed");
  revalidatePath("/friends");
  revalidatePath("/messages");
  return { ok: true, message: "Đã chặn người dùng này." };
}

export async function unblockUserAction(targetId: string): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Bạn cần đăng nhập." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("blocks")
    .delete()
    .eq("blocker_id", userId)
    .eq("blocked_id", targetId);

  if (error) return { ok: false, error: messageFor(error) };

  revalidatePath("/feed");
  revalidatePath("/friends");
  return { ok: true, message: "Đã bỏ chặn người dùng." };
}

export async function startDirectConversationAction(
  targetId: string,
): Promise<ActionResult<{ conversationId: string }>> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Bạn cần đăng nhập." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_or_create_direct_conversation", {
    p_other: targetId,
  });

  if (error || !data) return { ok: false, error: messageFor(error) };

  return { ok: true, data: { conversationId: data as string } };
}

export async function createGroupConversationAction(
  title: string,
  memberIds: string[],
): Promise<ActionResult<{ conversationId: string }>> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Bạn cần đăng nhập." };

  const uniqueMembers = [...new Set(memberIds)].filter((id) => id !== userId);
  if (uniqueMembers.length === 0) {
    return { ok: false, error: "Chọn ít nhất một thành viên." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_group_conversation", {
    p_title: title,
    p_member_ids: uniqueMembers,
  });

  if (error || !data) return { ok: false, error: messageFor(error) };

  revalidatePath("/messages");
  return { ok: true, data: { conversationId: data as string } };
}

export async function markConversationReadAction(conversationId: string): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Bạn cần đăng nhập." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_conversation_read", {
    p_conversation: conversationId,
  });

  if (error) return { ok: false, error: messageFor(error) };
  return { ok: true };
}
