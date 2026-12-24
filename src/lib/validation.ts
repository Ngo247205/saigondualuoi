import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(3, "Tên người dùng phải có ít nhất 3 ký tự.")
  .max(24, "Tên người dùng tối đa 24 ký tự.")
  .regex(/^[a-z0-9_]+$/, "Chỉ dùng chữ thường, số và dấu gạch dưới.");

export const emailSchema = z.string().trim().max(254, "Email quá dài.").email("Email không hợp lệ.").toLowerCase();

export const passwordSchema = z
  .string()
  .min(12, "Mật khẩu phải có ít nhất 12 ký tự.")
  .max(72, "Mật khẩu tối đa 72 ký tự.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Nhập mật khẩu."),
});

export const registerSchema = z
  .object({
    username: usernameSchema,
    displayName: z
      .string()
      .trim()
      .min(2, "Tên hiển thị phải có ít nhất 2 ký tự.")
      .max(50, "Tên hiển thị tối đa 50 ký tự."),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    acceptedTerms: z.boolean().refine(value => value, "Bạn cần đồng ý với điều khoản để tạo tài khoản."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Tên hiển thị phải có ít nhất 2 ký tự.")
    .max(50, "Tên hiển thị tối đa 50 ký tự."),
  bio: z.string().trim().max(300, "Giới thiệu tối đa 300 ký tự.").optional(),
});

export const postSchema = z.object({
  content: z.string().max(5000, "Bài viết tối đa 5000 ký tự."),
  visibility: z.enum(["public", "friends", "private"]),
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Bình luận không được để trống.")
    .max(1000, "Bình luận tối đa 1000 ký tự."),
});

export const messageSchema = z.object({
  content: z.string().max(2000, "Tin nhắn tối đa 2000 ký tự."),
});

export const reportSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Vui lòng chọn hoặc nhập lý do.")
    .max(80, "Lý do tối đa 80 ký tự."),
  details: z.string().trim().max(1000, "Chi tiết tối đa 1000 ký tự.").optional(),
});

export const groupSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Tên nhóm phải có ít nhất 2 ký tự.")
    .max(80, "Tên nhóm tối đa 80 ký tự."),
  memberIds: z
    .array(z.string().uuid())
    .min(1, "Chọn ít nhất một thành viên.")
    .max(50, "Nhóm tối đa 50 thành viên."),
});
