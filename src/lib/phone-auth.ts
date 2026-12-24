import { z } from "zod";

export function normalizePhone(value: string): string {
  const cleaned = value.trim().replace(/[ ()-]/g, "");
  return /^0\d{9}$/.test(cleaned) ? `+84${cleaned.slice(1)}` : cleaned;
}

export const phoneSchema = z.string().max(40).transform(normalizePhone).pipe(
  z.string().regex(/^\+[1-9]\d{7,14}$/, "Nhập số điện thoại hợp lệ, ví dụ 0912345678 hoặc +84912345678."),
);
export const phoneModeSchema = z.enum(["login", "signup", "recovery"]);
export type PhoneMode = z.infer<typeof phoneModeSchema>;
export const phoneRequestSchema = z.object({
  phone: phoneSchema,
  mode: phoneModeSchema,
  displayName: z.string().trim().max(50).default(""),
  acceptedTerms: z.boolean().default(false),
}).superRefine((value, context) => {
  if (value.mode !== "signup") return;
  if (value.displayName.length < 2) context.addIssue({ code: "custom", path: ["displayName"], message: "Nhập tên hiển thị từ 2 đến 50 ký tự." });
  if (!value.acceptedTerms) context.addIssue({ code: "custom", path: ["acceptedTerms"], message: "Bạn cần đồng ý với điều khoản để tạo tài khoản." });
});
export const phoneVerifySchema = z.object({
  phone: phoneSchema,
  mode: phoneModeSchema,
  code: z.string().regex(/^\d{6,10}$/, "Nhập mã xác nhận gồm 6–10 chữ số."),
});
