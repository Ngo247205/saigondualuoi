"use server";

import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { validateMediaFile } from "@/lib/media";
import { isSafeStorageObjectPath } from "@/lib/storage-upload";
import { messageSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/action-result";
import type { MessageDTO } from "@/lib/types";
import { getMessageById, getMessagesPage, signStoragePaths } from "@/lib/queries";

function friendlyError(message: string): string {
  if (message.includes("rate_limit_exceeded")) return "Bạn gửi tin quá nhanh. Vui lòng thử lại sau.";
  if (message.includes("blocked")) return "Không thể nhắn tin cho người dùng này.";
  if (message.includes("row-level security") || message.includes("permission"))
    return "Bạn không có quyền thực hiện thao tác này.";
  return "Không thể gửi tin nhắn. Vui lòng thử lại.";
}

export async function sendMessageAction(
  conversationId: string,
  formData: FormData,
): Promise<ActionResult<{ message: MessageDTO }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const { data: membership } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) return { ok: false, error: "Bạn không phải thành viên cuộc trò chuyện." };

  const parsed = messageSchema.safeParse({
    content: String(formData.get("content") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Tin nhắn không hợp lệ." };
  }

  const content = parsed.data.content.trim();
  const directImagePathRaw = String(formData.get("imagePath") ?? "").trim();
  const image = formData.get("image");
  const hasDirectPath = directImagePathRaw.length > 0;
  const hasImageFile = !hasDirectPath && image instanceof File && image.size > 0;

  if (!content && !hasDirectPath && !hasImageFile) {
    return { ok: false, error: "Nhập nội dung hoặc chọn ảnh." };
  }

  let imagePath: string | null = null;
  if (hasDirectPath) {
    if (!isSafeStorageObjectPath(directImagePathRaw, conversationId, ["jpg", "png", "webp", "gif"])) {
      return { ok: false, error: "Đường dẫn ảnh tin nhắn không hợp lệ." };
    }
    imagePath = directImagePathRaw;
  } else if (hasImageFile && image instanceof File) {
    const bytes = new Uint8Array(await image.arrayBuffer());
    const check = validateMediaFile(bytes, image.size, "image");
    if (!check.ok) return { ok: false, error: check.error };

    const path = `${conversationId}/${randomUUID()}.${check.media.extension}`;
    const { error: uploadError } = await supabase.storage.from("chat-media").upload(path, bytes, {
      contentType: check.media.contentType,
      cacheControl: "3600",
      upsert: false,
    });
    if (uploadError) return { ok: false, error: "Không thể tải ảnh lên." };
    imagePath = path;
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      content,
      image_path: imagePath,
    })
    .select(
      "id, conversation_id, sender_id, content, image_path, created_at, sender:profiles!messages_sender_id_fkey(id, username, display_name, avatar_url)",
    )
    .single();

  if (error || !data) {
    if (imagePath) await supabase.storage.from("chat-media").remove([imagePath]);
    return { ok: false, error: friendlyError(error?.message ?? "") };
  }

  let imageUrl: string | null = null;
  if (data.image_path) {
    const urls = await signStoragePaths(supabase, "chat-media", [data.image_path]);
    imageUrl = urls.get(data.image_path) ?? null;
  }

  return {
    ok: true,
    data: {
      message: {
        id: data.id,
        conversation_id: data.conversation_id,
        sender_id: data.sender_id,
        content: data.content ?? "",
        image_url: imageUrl,
        created_at: data.created_at,
        sender: data.sender as unknown as MessageDTO["sender"],
      },
    },
  };
}

export async function loadOlderMessagesAction(
  conversationId: string,
  before: string | null,
): Promise<{ messages: MessageDTO[]; nextCursor: string | null; hasMore: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { messages: [], nextCursor: null, hasMore: false };

  const { data: membership } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!membership) return { messages: [], nextCursor: null, hasMore: false };

  const page = await getMessagesPage(conversationId, { before });
  return {
    messages: page.messages,
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  };
}

export async function getRealtimeMessageAction(
  messageId: string,
): Promise<MessageDTO | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return getMessageById(messageId);
}
