"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { MAX_POST_IMAGES, validateMediaFile, type DetectedMedia } from "@/lib/media";
import { isSafeStorageObjectPath } from "@/lib/storage-upload";
import { commentSchema, postSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/action-result";
import type { CommentDTO, PostDTO } from "@/lib/types";
import { getPostById } from "@/lib/queries";

function friendlyError(message: string): string {
  if (message.includes("rate_limit_exceeded")) return "Bạn thao tác quá nhanh. Vui lòng thử lại sau.";
  if (message.includes("row-level security") || message.includes("permission"))
    return "Bạn không có quyền thực hiện thao tác này.";
  return "Không thể hoàn tất thao tác. Vui lòng thử lại.";
}

type PreparedFile = { file: File; bytes: Uint8Array; media: DetectedMedia };

export async function createPostAction(
  formData: FormData,
): Promise<ActionResult<{ postId: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const parsed = postSchema.safeParse({
    content: String(formData.get("content") ?? ""),
    visibility: formData.get("visibility") ?? "public",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  const content = parsed.data.content.trim();
  const rawFiles = formData
    .getAll("media")
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (!content && rawFiles.length === 0) {
    return { ok: false, error: "Nhập nội dung hoặc chọn ảnh/video." };
  }

  const prepared: PreparedFile[] = [];
  for (const file of rawFiles) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind: "image" | "video" = file.type.startsWith("video/") ? "video" : "image";
    const check = validateMediaFile(bytes, file.size, kind);
    if (!check.ok) return { ok: false, error: check.error };
    prepared.push({ file, bytes, media: check.media });
  }

  const videos = prepared.filter((item) => item.media.kind === "video");
  const images = prepared.filter((item) => item.media.kind === "image");

  if (videos.length > 1) return { ok: false, error: "Mỗi bài viết chỉ được có một video." };
  if (videos.length === 1 && images.length > 0) {
    return { ok: false, error: "Không thể trộn ảnh và video trong cùng một bài viết." };
  }
  if (images.length > MAX_POST_IMAGES) {
    return { ok: false, error: `Tối đa ${MAX_POST_IMAGES} ảnh cho mỗi bài viết.` };
  }

  const { data: post, error: postError } = await supabase
    .from("posts")
    .insert({
      author_id: user.id,
      content,
      visibility: parsed.data.visibility,
    })
    .select("id")
    .single();

  if (postError || !post) {
    return { ok: false, error: friendlyError(postError?.message ?? "") };
  }

  const uploaded: string[] = [];

  try {
    let position = 0;
    for (const item of prepared) {
      const path = `${post.id}/${randomUUID()}.${item.media.extension}`;
      const { error: uploadError } = await supabase.storage
        .from("post-media")
        .upload(path, item.bytes, {
          contentType: item.media.contentType,
          cacheControl: "3600",
          upsert: false,
        });
      if (uploadError) throw new Error("upload_failed");
      uploaded.push(path);

      const { error: mediaError } = await supabase.from("post_media").insert({
        post_id: post.id,
        type: item.media.kind,
        storage_path: path,
        position: position++,
      });
      if (mediaError) throw new Error("media_failed");
    }
  } catch {
    if (uploaded.length > 0) {
      await supabase.storage.from("post-media").remove(uploaded);
    }
    await supabase.from("posts").delete().eq("id", post.id);
    return { ok: false, error: "Không thể tải tệp lên. Bài viết chưa được tạo." };
  }

  revalidatePath("/feed");
  revalidatePath("/videos");
  revalidatePath("/profile/[username]", "page");

  return { ok: true, message: "Đã đăng bài viết.", data: { postId: post.id } };
}

/**
 * Step 1 of direct-to-Storage post creation (bypasses Vercel/Netlify body limits).
 * Creates the post row so Storage RLS `post_media_author_insert` permits browser upload
 * into `${postId}/...`.
 */
export async function createPostShellAction(
  contentInput: string,
  visibilityInput: string,
  hasPendingMedia: boolean,
): Promise<ActionResult<{ postId: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const parsed = postSchema.safeParse({
    content: contentInput,
    visibility: visibilityInput,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  const content = parsed.data.content.trim();
  if (!content && !hasPendingMedia) {
    return { ok: false, error: "Nhập nội dung hoặc chọn ảnh/video." };
  }

  const { data: post, error: postError } = await supabase
    .from("posts")
    .insert({
      author_id: user.id,
      content,
      visibility: parsed.data.visibility,
    })
    .select("id")
    .single();

  if (postError || !post) {
    return { ok: false, error: friendlyError(postError?.message ?? "") };
  }

  if (!hasPendingMedia) {
    revalidatePath("/feed");
    revalidatePath("/videos");
    revalidatePath("/profile/[username]", "page");
  }

  return { ok: true, data: { postId: post.id } };
}

/**
 * Step 2 of direct-to-Storage post creation: registers media paths uploaded
 * directly by the browser into `post-media/${postId}/...`.
 */
export async function attachPostMediaAction(
  postId: string,
  items: Array<{ storagePath: string; type: "image" | "video" }>,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  if (items.length === 0) return { ok: false, error: "Thiếu tệp media." };
  const videos = items.filter((item) => item.type === "video");
  const images = items.filter((item) => item.type === "image");
  if (videos.length > 1) return { ok: false, error: "Mỗi bài viết chỉ được có một video." };
  if (videos.length === 1 && images.length > 0) {
    return { ok: false, error: "Không thể trộn ảnh và video trong cùng một bài viết." };
  }
  if (images.length > MAX_POST_IMAGES) {
    return { ok: false, error: `Tối đa ${MAX_POST_IMAGES} ảnh cho mỗi bài viết.` };
  }

  for (const item of items) {
    const allowed = item.type === "video" ? ["mp4", "webm"] : ["jpg", "png", "webp", "gif"];
    if (!isSafeStorageObjectPath(item.storagePath, postId, allowed)) {
      return { ok: false, error: "Đường dẫn media không hợp lệ." };
    }
  }

  const { data: ownedPost } = await supabase
    .from("posts")
    .select("id")
    .eq("id", postId)
    .eq("author_id", user.id)
    .maybeSingle();
  if (!ownedPost) {
    return { ok: false, error: "Bạn không có quyền gắn media vào bài viết này." };
  }

  const rows = items.map((item, position) => ({
    post_id: postId,
    type: item.type,
    storage_path: item.storagePath,
    position,
  }));

  const { error } = await supabase.from("post_media").insert(rows);
  if (error) {
    return { ok: false, error: friendlyError(error.message) };
  }

  revalidatePath("/feed");
  revalidatePath("/videos");
  revalidatePath("/profile/[username]", "page");
  return { ok: true, message: "Đã đăng bài viết." };
}

export async function updatePostAction(
  postId: string,
  content: string,
  visibility: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const parsed = postSchema.safeParse({ content, visibility });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  const { count } = await supabase
    .from("post_media")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId);

  if (!parsed.data.content.trim() && (count ?? 0) === 0) {
    return { ok: false, error: "Bài viết cần có nội dung hoặc media." };
  }

  const { error } = await supabase
    .from("posts")
    .update({
      content: parsed.data.content.trim(),
      visibility: parsed.data.visibility,
    })
    .eq("id", postId)
    .eq("author_id", user.id);

  if (error) return { ok: false, error: friendlyError(error.message) };

  revalidatePath("/feed");
  revalidatePath(`/posts/${postId}`);
  revalidatePath("/videos");
  return { ok: true, message: "Đã cập nhật bài viết." };
}

export async function deletePostAction(postId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const { data: media } = await supabase
    .from("post_media")
    .select("storage_path")
    .eq("post_id", postId);

  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .eq("author_id", user.id);

  if (error) return { ok: false, error: friendlyError(error.message) };

  const paths = (media ?? []).map((item: any) => item.storage_path).filter(Boolean);
  if (paths.length > 0) {
    await supabase.storage.from("post-media").remove(paths);
  }

  revalidatePath("/feed");
  revalidatePath("/videos");
  revalidatePath("/profile/[username]", "page");
  return { ok: true, message: "Đã xóa bài viết." };
}

export async function toggleLikeAction(
  postId: string,
): Promise<ActionResult<{ liked: boolean; count: number }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const { data: existing } = await supabase
    .from("post_likes")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("post_likes")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", user.id);
    if (error) return { ok: false, error: friendlyError(error.message) };
  } else {
    const { error } = await supabase
      .from("post_likes")
      .insert({ post_id: postId, user_id: user.id });
    if (error && error.code !== "23505") {
      return { ok: false, error: friendlyError(error.message) };
    }
  }

  const { count } = await supabase
    .from("post_likes")
    .select("post_id", { count: "exact", head: true })
    .eq("post_id", postId);

  revalidatePath("/feed");
  revalidatePath(`/posts/${postId}`);
  return { ok: true, data: { liked: !existing, count: count ?? 0 } };
}

export async function toggleBookmarkAction(
  postId: string,
): Promise<ActionResult<{ bookmarked: boolean }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const { data: existing } = await supabase
    .from("bookmarks")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", user.id);
    if (error) return { ok: false, error: friendlyError(error.message) };
  } else {
    const { error } = await supabase
      .from("bookmarks")
      .insert({ post_id: postId, user_id: user.id });
    if (error && error.code !== "23505") {
      return { ok: false, error: friendlyError(error.message) };
    }
  }

  return { ok: true, data: { bookmarked: !existing } };
}

export async function addCommentAction(
  postId: string,
  content: string,
): Promise<ActionResult<{ comment: CommentDTO }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const parsed = commentSchema.safeParse({ content });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Bình luận không hợp lệ." };
  }

  // Prevent accidental duplicate comments when the submit button is clicked rapidly.
  const fiveSecondsAgo = new Date(Date.now() - 5000).toISOString();
  const { data: recentDuplicate } = await supabase
    .from("comments")
    .select("id")
    .eq("post_id", postId)
    .eq("author_id", user.id)
    .eq("content", parsed.data.content)
    .gte("created_at", fiveSecondsAgo)
    .maybeSingle();
  if (recentDuplicate) {
    return { ok: false, error: "Bình luận này vừa được gửi. Vui lòng chờ vài giây." };
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      post_id: postId,
      author_id: user.id,
      content: parsed.data.content,
    })
    .select(
      "id, content, created_at, author:profiles!comments_author_id_fkey(id, username, display_name, avatar_url)",
    )
    .single();

  if (error || !data) return { ok: false, error: friendlyError(error?.message ?? "") };

  revalidatePath(`/posts/${postId}`);
  revalidatePath("/feed");
  return {
    ok: true,
    data: {
      comment: {
        id: data.id,
        content: data.content,
        created_at: data.created_at,
        author: data.author as unknown as CommentDTO["author"],
        can_delete: true,
      },
    },
  };
}

export async function deleteCommentAction(commentId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Bạn cần đăng nhập." };

  const { error } = await supabase.from("comments").delete().eq("id", commentId);
  if (error) return { ok: false, error: friendlyError(error.message) };

  revalidatePath("/feed");
  return { ok: true, message: "Đã xóa bình luận." };
}

export async function loadMoreFeedAction(
  cursor: string | null,
  options: { authorId?: string; onlyVideos?: boolean } = {},
): Promise<{ posts: PostDTO[]; nextCursor: string | null }> {
  const { fetchPosts } = await import("@/lib/queries");
  return fetchPosts({
    cursor,
    authorId: options.authorId,
    onlyVideos: options.onlyVideos,
  });
}

export async function refreshPostAction(postId: string): Promise<PostDTO | null> {
  return getPostById(postId);
}
