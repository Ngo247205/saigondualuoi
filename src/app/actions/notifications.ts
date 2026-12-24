"use server";

/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ActionResult } from "@/lib/action-result";

const PAUSED = {
  ok: false as const,
  error:
    "Tính năng thông báo và báo cáo mạng xã hội đã tạm ngừng trên nền tảng học tập saigondualuoi. Hãy dùng nút Hỗ trợ nếu cần liên hệ.",
};

export async function markNotificationReadAction(_notificationId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  return PAUSED;
}

export async function deleteNotificationAction(_notificationId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function reportContentAction(
  _targetType: "post" | "user" | "comment" | "message",
  _targetId: string,
  _reason: string,
  _details: string,
): Promise<ActionResult> {
  return PAUSED;
}
