export type ActionSuccess<T> = T extends undefined
  ? { ok: true; message?: string }
  : { ok: true; message?: string; data: T };

export type ActionResult<T = undefined> = ActionSuccess<T> | { ok: false; error: string };

export function actionError(error: unknown, fallback = "Có lỗi xảy ra, vui lòng thử lại."): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message: unknown }).message);
    if (message && message.length < 200) return message;
  }
  return fallback;
}
