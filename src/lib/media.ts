export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MAX_VIDEO_DURATION_SECONDS = 90;
export const MAX_POST_IMAGES = 4;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/webm"] as const;

export type DetectedMedia = {
  contentType: string;
  extension: string;
  kind: "image" | "video";
};

function startsWith(bytes: Uint8Array, signature: number[], offset = 0) {
  return signature.every((value, index) => bytes[offset + index] === value);
}

function ascii(bytes: Uint8Array, start: number, length: number) {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

export function detectMediaType(bytes: Uint8Array): DetectedMedia | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return { contentType: "image/jpeg", extension: "jpg", kind: "image" };
  }
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) {
    return { contentType: "image/png", extension: "png", kind: "image" };
  }
  if (startsWith(bytes, [0x47, 0x49, 0x46, 0x38])) {
    return { contentType: "image/gif", extension: "gif", kind: "image" };
  }
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && ascii(bytes, 8, 4) === "WEBP") {
    return { contentType: "image/webp", extension: "webp", kind: "image" };
  }
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) {
    return { contentType: "video/webm", extension: "webm", kind: "video" };
  }
  if (ascii(bytes, 4, 4) === "ftyp") {
    return { contentType: "video/mp4", extension: "mp4", kind: "video" };
  }
  return null;
}

export function validateMediaFile(
  bytes: Uint8Array,
  size: number,
  expected: "image" | "video",
): { ok: true; media: DetectedMedia } | { ok: false; error: string } {
  if (expected === "image" && size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "Ảnh vượt quá giới hạn 8MB." };
  }
  if (expected === "video" && size > MAX_VIDEO_BYTES) {
    return { ok: false, error: "Video vượt quá giới hạn 50MB." };
  }
  const media = detectMediaType(bytes);
  if (!media) {
    return {
      ok: false,
      error:
        expected === "image"
          ? "Định dạng ảnh không hỗ trợ. Dùng JPG, PNG, WEBP hoặc GIF."
          : "Định dạng video không hỗ trợ. MVP chỉ nhận MP4 hoặc WEBM.",
    };
  }
  if (media.kind !== expected) {
    return {
      ok: false,
      error: expected === "image" ? "Tệp tải lên không phải ảnh hợp lệ." : "Tệp tải lên không phải video hợp lệ.",
    };
  }
  return { ok: true, media };
}
