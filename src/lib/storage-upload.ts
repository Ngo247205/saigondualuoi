import { validateMediaFile, type DetectedMedia } from "@/lib/media";
import { createClient } from "@/lib/supabase/client";

export type DirectUploadBucket = "post-media" | "chat-media" | "avatars" | "covers";

export interface DirectUploadResult {
  path: string;
  media: DetectedMedia;
}

const SAFE_SEGMENT_RE = /^[a-z0-9._-]+$/i;

/**
 * Validates that a Storage object path belongs strictly to `expectedFolder`
 * with a single safe filename and allowed extension (no path traversal).
 */
export function isSafeStorageObjectPath(
  path: string,
  expectedFolder: string,
  allowedExtensions: readonly string[],
): boolean {
  if (!path || path.includes("..") || path.includes("\\")) return false;
  const parts = path.split("/");
  if (parts.length !== 2) return false;
  const [folder, filename] = parts;
  if (folder !== expectedFolder) return false;
  if (!filename || filename.length > 120 || !SAFE_SEGMENT_RE.test(filename)) return false;
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return allowedExtensions.includes(ext);
}

/**
 * Validates file magic bytes + size in the browser, then uploads directly
 * from the browser to Supabase Storage (bypassing Vercel ~4.5MB / Netlify ~6MB
 * serverless request body limits).
 *
 * Security note: Bucket MIME & size limits are enforced by Supabase Storage,
 * and folder ownership is enforced by Storage RLS policies. Because binary
 * bytes do not transit Next.js Server Actions, server-side binary inspection
 * would require an async post-upload webhook/Edge Function if needed later.
 */
export async function uploadFileDirectToStorage(
  bucket: DirectUploadBucket,
  folder: string,
  file: File,
  expected: "image" | "video",
  options?: { prefix?: string; cacheControl?: string },
): Promise<{ ok: true; data: DirectUploadResult } | { ok: false; error: string }> {
  const headerSlice = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  const checked = validateMediaFile(headerSlice, file.size, expected);
  if (!checked.ok) return { ok: false, error: checked.error };

  const prefix = options?.prefix ? `${options.prefix}-` : "";
  const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const path = `${folder}/${prefix}${id}.${checked.media.extension}`;

  const supabase = createClient();
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: checked.media.contentType,
    cacheControl: options?.cacheControl ?? "3600",
    upsert: false,
  });

  if (error) {
    return {
      ok: false,
      error:
        error.message.toLowerCase().includes("payload too large") ||
        error.message.toLowerCase().includes("exceeded")
          ? "Tệp vượt quá dung lượng cho phép của kho lưu trữ."
          : "Không thể tải tệp lên kho lưu trữ. Vui lòng thử lại.",
    };
  }

  return { ok: true, data: { path, media: checked.media } };
}

export async function removeDirectUploads(bucket: DirectUploadBucket, paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  try {
    const supabase = createClient();
    await supabase.storage.from(bucket).remove(paths);
  } catch {
    // Best-effort cleanup of orphaned uploads on failure.
  }
}
