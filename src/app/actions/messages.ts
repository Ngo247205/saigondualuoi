"use server";

/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ActionResult } from "@/lib/action-result";
import type { MessageDTO } from "@/lib/types";

const PAUSED = {
  ok: false as const,
  error:
    "Tính năng tin nhắn xã hội đã tạm ngừng trên nền tảng học tập saigondualuoi. Dữ liệu cũ vẫn được bảo toàn.",
};

export async function sendMessageAction(
  _conversationId: string,
  _formData: FormData,
): Promise<ActionResult<{ message: MessageDTO }>> {
  return PAUSED;
}

export async function editMessageAction(
  _messageId: string,
  _content: string,
): Promise<ActionResult<{ message: MessageDTO }>> {
  return PAUSED;
}

export async function recallMessageAction(
  _messageId: string,
): Promise<ActionResult<{ message: MessageDTO }>> {
  return PAUSED;
}

export async function searchConversationMessagesAction(
  _conversationId: string,
  _queryText: string,
  _limit = 40,
): Promise<ActionResult<{ messages: MessageDTO[] }>> {
  return PAUSED;
}

export async function renameGroupConversationAction(
  _conversationId: string,
  _title: string,
): Promise<ActionResult<{ title: string }>> {
  return PAUSED;
}

export async function addGroupMemberAction(
  _conversationId: string,
  _userId: string,
): Promise<ActionResult> {
  return PAUSED;
}

export async function removeGroupMemberAction(
  _conversationId: string,
  _userId: string,
): Promise<ActionResult> {
  return PAUSED;
}

export async function transferGroupOwnershipAction(
  _conversationId: string,
  _newOwnerId: string,
): Promise<ActionResult> {
  return PAUSED;
}

export async function leaveGroupConversationAction(_conversationId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function loadOlderMessagesAction(
  _conversationId: string,
  _before: string | null,
): Promise<{ messages: MessageDTO[]; nextCursor: string | null; hasMore: boolean }> {
  return { messages: [], nextCursor: null, hasMore: false };
}

export async function getRealtimeMessageAction(_messageId: string): Promise<MessageDTO | null> {
  return null;
}
