"use server";

/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ActionResult } from "@/lib/action-result";
import type { CommentDTO, PostDTO, Visibility } from "@/lib/types";

const PAUSED = {
  ok: false as const,
  error:
    "Tính năng bảng tin và video mạng xã hội đã tạm ngừng trên nền tảng học tập saigondualuoi. Dữ liệu cũ vẫn được bảo toàn.",
};

export async function createPostAction(
  _formData: FormData,
): Promise<ActionResult<{ postId: string }>> {
  return PAUSED;
}

export async function createPostShellAction(
  _content: string,
  _visibility: Visibility,
  _hasMedia: boolean,
): Promise<ActionResult<{ postId: string }>> {
  return PAUSED;
}

export async function attachPostMediaAction(
  _postId: string,
  _items: Array<{ storagePath: string; type: "image" | "video" }>,
): Promise<ActionResult> {
  return PAUSED;
}

export async function updatePostAction(
  _postId: string,
  _content: string,
  _visibility: Visibility,
): Promise<ActionResult> {
  return PAUSED;
}

export async function deletePostAction(_postId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function toggleLikeAction(
  _postId: string,
): Promise<ActionResult<{ liked: boolean; count: number }>> {
  return PAUSED;
}

export async function toggleBookmarkAction(
  _postId: string,
): Promise<ActionResult<{ bookmarked: boolean }>> {
  return PAUSED;
}

export async function addCommentAction(
  _postId: string,
  _content: string,
): Promise<ActionResult<{ comment: CommentDTO }>> {
  return PAUSED;
}

export async function deleteCommentAction(_commentId: string): Promise<ActionResult> {
  return PAUSED;
}

export async function loadMoreFeedAction(
  _cursor: string | null,
  _options: { authorId?: string; onlyVideos?: boolean } = {},
): Promise<{ posts: PostDTO[]; nextCursor: string | null }> {
  return { posts: [], nextCursor: null };
}

export async function refreshPostAction(_postId: string): Promise<PostDTO | null> {
  return null;
}
