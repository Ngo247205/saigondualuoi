import { validateMediaFile, type DetectedMedia } from "@/lib/media";
import { createClient } from "@/lib/supabase/client";

export type DirectUploadBucket = "post-media" | "chat-media" | "avatars" | "covers";

export interface DirectUploadResult {
  path: string;
  media: DetectedMedia;
}

const SAFE_SEGMENT_RE = /^[a-z0-9._-]+$/i;

const BUCKET_MAX_BYTES: Record<DirectUploadBucket, number> = {
  avatars: 5 * 1024 * 1024,
  covers: 8 * 1024 * 1024,
  "chat-media": 8 * 1024 * 1024,
  "post-media": 50 * 1024 * 1024,
};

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
 * Re-encodes JPEG/PNG/WebP images via offscreen canvas to strip ALL EXIF,
 * GPS location coordinates, camera serials, and embedded metadata before upload.
 */
async function stripImageMetadata(
  file: File,
  targetMime: string,
  maxDimension = 2048,
): Promise<{ blob: Blob; contentType: string; extension: string } | null> {
  if (typeof document === "undefined") return null;
  const safeMime =
    targetMime === "image/png"
      ? "image/png"
      : targetMime === "image/webp"
        ? "image/webp"
        : "image/jpeg";
  const safeExt = safeMime === "image/png" ? "png" : safeMime === "image/webp" ? "webp" : "jpg";

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("image_decode_failed"));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return null;

    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, dstW, dstH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, safeMime, safeMime === "image/png" ? undefined : 0.88),
    );
    if (!blob) return null;

    return { blob, contentType: safeMime, extension: safeExt };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Validates file magic bytes + size, strips EXIF/GPS metadata from images,
 * then uploads directly from the browser to Supabase Storage.
 *
 * Security note: Bucket MIME & size limits are enforced by Supabase Storage,
 * and folder ownership is enforced by Storage RLS policies. Video duration (90s)
 * is checked in the browser; server-side media inspection requires an async worker.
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

  let uploadPayload: Blob | File = file;
  let contentType = checked.media.contentType;
  let extension = checked.media.extension;

  // Strip EXIF & GPS location from all uploaded images before leaving the browser.
  if (expected === "image") {
    const maxDim = bucket === "avatars" ? 1024 : 2048;
    const sanitized = await stripImageMetadata(file, checked.media.contentType, maxDim);
    if (!sanitized) {
      return { ok: false, error: "Không thể xử lý ảnh an toàn (hãy thử tệp JPG, PNG hoặc WebP khác)." };
    }
    uploadPayload = sanitized.blob;
    contentType = sanitized.contentType;
    extension = sanitized.extension;
  }

  const maxBytes = BUCKET_MAX_BYTES[bucket];
  if (uploadPayload.size > maxBytes) {
    return {
      ok: false,
      error: `Tệp vượt giới hạn ${Math.round(maxBytes / (1024 * 1024))} MB của mục này.`,
    };
  }

  const prefix = options?.prefix ? `${options.prefix}-` : "";
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const path = `${folder}/${prefix}${id}.${extension}`;

  const supabase = createClient();
  const { error } = await supabase.storage.from(bucket).upload(path, uploadPayload, {
    contentType,
    cacheControl: options?.cacheControl ?? "3600",
    upsert: false,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    return {
      ok: false,
      error:
        msg.includes("payload too large") || msg.includes("exceeded")
          ? "Tệp vượt quá dung lượng cho phép của kho lưu trữ."
          : msg.includes("row-level security") || msg.includes("unauthorized") || msg.includes("403")
            ? "Bạn không có quyền tải tệp vào mục này (kiểm tra trạng thái đăng nhập hoặc xác thực 2FA)."
            : msg.includes("mime") || msg.includes("content-type")
              ? "Định dạng tệp không được kho lưu trữ chấp nhận."
              : "Không thể tải tệp lên kho lưu trữ. Vui lòng thử lại.",
    };
  }

  return {
    ok: true,
    data: {
      path,
      media: {
        ...checked.media,
        contentType,
        extension,
      },
    },
  };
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
