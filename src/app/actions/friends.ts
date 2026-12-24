"use server";

/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ActionResult } from "@/lib/action-result";

const PAUSED = {
  ok: false as const,
  error:
    "Tính năng kết bạn, chặn và nhắn tin xã hội đã tạm ngừng trên nền tảng học tập saigondualuoi. Dữ liệu cũ vẫn được bảo toàn.",
};

export async function sendFriendRequestAction(_targetId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function acceptFriendRequestAction(_friendshipId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function deleteFriendshipAction(_friendshipId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function blockUserAction(_targetId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function unblockUserAction(_targetId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function startDirectConversationAction(
  _targetId: string,
): Promise<ActionResult<{ conversationId: string }>> {
  return PAUSED;
}

export async function createGroupConversationAction(
  _title: string,
  _memberIds: string[],
): Promise<ActionResult<{ conversationId: string }>> {
  return PAUSED;
}

export async function markConversationReadAction(_conversationId: string): Promise<ActionResult> {
  return PAUSED;
}
