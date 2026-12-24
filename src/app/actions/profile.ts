"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validateMediaFile } from "@/lib/media";
import { isSafeStorageObjectPath } from "@/lib/storage-upload";
import { profileSchema, usernameSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/action-result";

function dbMessage(message: string): string {
  if (message.includes("rate_limit_exceeded")) return "Bạn thao tác quá nhanh. Vui lòng thử lại sau.";
  if (message.includes("duplicate key")) return "Dữ liệu đã tồn tại.";
  return "Không thể lưu thay đổi. Vui lòng thử lại.";
}

export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"),
    bio: formData.get("bio"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  const usernameRaw = String(formData.get("username") ?? "").toLowerCase().trim();
  const usernameParsed = usernameSchema.safeParse(usernameRaw);
  if (!usernameParsed.success) {
    return { ok: false, error: usernameParsed.error.issues[0]?.message ?? "Tên người dùng không hợp lệ." };
  }

  const { data: available } = await supabase.rpc("username_available", {
    p_username: usernameParsed.data,
  });
  if (available === false) {
    return { ok: false, error: "Tên người dùng đã được sử dụng." };
  }

  const { data: current } = await supabase
    .from("profiles")
    .select("username, avatar_url, cover_url")
    .eq("id", user.id)
    .single();

  let avatarUrl: string | undefined;
  let coverUrl: string | undefined;
  const uploadedPaths: string[] = [];

  const directAvatarPath = String(formData.get("avatarPath") ?? "").trim();
  const avatar = formData.get("avatar");
  if (directAvatarPath) {
    if (!isSafeStorageObjectPath(directAvatarPath, user.id, ["jpg", "png", "webp", "gif"])) {
      return { ok: false, error: "Đường dẫn ảnh đại diện không hợp lệ." };
    }
    uploadedPaths.push(`avatars/${directAvatarPath}`);
    avatarUrl = supabase.storage.from("avatars").getPublicUrl(directAvatarPath).data.publicUrl;
  } else if (avatar instanceof File && avatar.size > 0) {
    const bytes = new Uint8Array(await avatar.arrayBuffer());
    const check = validateMediaFile(bytes, avatar.size, "image");
    if (!check.ok) return { ok: false, error: check.error };

    const path = `${user.id}/avatar-${Date.now()}.${check.media.extension}`;
    const { error } = await supabase.storage.from("avatars").upload(path, bytes, {
      contentType: check.media.contentType,
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) return { ok: false, error: "Không thể tải ảnh đại diện lên." };
    uploadedPaths.push(`avatars/${path}`);
    avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  }

  const directCoverPath = String(formData.get("coverPath") ?? "").trim();
  const cover = formData.get("cover");
  if (directCoverPath) {
    if (!isSafeStorageObjectPath(directCoverPath, user.id, ["jpg", "png", "webp", "gif"])) {
      return { ok: false, error: "Đường dẫn ảnh bìa không hợp lệ." };
    }
    uploadedPaths.push(`covers/${directCoverPath}`);
    coverUrl = supabase.storage.from("covers").getPublicUrl(directCoverPath).data.publicUrl;
  } else if (cover instanceof File && cover.size > 0) {
    const bytes = new Uint8Array(await cover.arrayBuffer());
    const check = validateMediaFile(bytes, cover.size, "image");
    if (!check.ok) return { ok: false, error: check.error };

    const path = `${user.id}/cover-${Date.now()}.${check.media.extension}`;
    const { error } = await supabase.storage.from("covers").upload(path, bytes, {
      contentType: check.media.contentType,
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) return { ok: false, error: "Không thể tải ảnh bìa lên." };
    uploadedPaths.push(`covers/${path}`);
    coverUrl = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl;
  }

  const update: Record<string, unknown> = {
    display_name: parsed.data.displayName,
    bio: parsed.data.bio ?? "",
    username: usernameParsed.data,
  };
  if (avatarUrl) update.avatar_url = avatarUrl;
  if (coverUrl) update.cover_url = coverUrl;

  const { error } = await supabase.from("profiles").update(update).eq("id", user.id);
  if (error) {
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("avatars").remove(uploadedPaths.filter((p) => p.startsWith("avatars/")).map((p) => p.slice(8)));
      await supabase.storage.from("covers").remove(uploadedPaths.filter((p) => p.startsWith("covers/")).map((p) => p.slice(7)));
    }
    return { ok: false, error: dbMessage(error.message) };
  }

  revalidatePath("/feed");
  revalidatePath("/settings/profile");
  revalidatePath(`/profile/${usernameParsed.data}`);
  if (current?.username && current.username !== usernameParsed.data) {
    revalidatePath(`/profile/${current.username}`);
  }

  return { ok: true, message: "Đã lưu hồ sơ." };
}
