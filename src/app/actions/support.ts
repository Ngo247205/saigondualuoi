"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import {
  allowAuthAttempt,
  captchaInput,
  captchaRequired,
  clientIpFromHeaders,
} from "@/lib/auth-security";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

const supportTicketSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên của bạn.")
    .max(80, "Tên tối đa 80 ký tự."),
  contact: z
    .string()
    .trim()
    .min(3, "Nhập email, số điện thoại hoặc Zalo để đội ngũ liên hệ lại.")
    .max(140, "Thông tin liên hệ tối đa 140 ký tự."),
  category: z.enum(["account", "studio", "slide_pro", "bug", "general"]).default("general"),
  subject: z
    .string()
    .trim()
    .min(2, "Vui lòng nhập tiêu đề ngắn (ít nhất 2 ký tự).")
    .max(140, "Tiêu đề tối đa 140 ký tự."),
  message: z
    .string()
    .trim()
    .min(5, "Mô tả ngắn vấn đề bạn cần hỗ trợ (ít nhất 5 ký tự).")
    .max(2000, "Nội dung tối đa 2.000 ký tự."),
  pageUrl: z.string().trim().max(240).default(""),
});

export interface SupportTicketItem {
  id: string;
  sender_name: string;
  contact: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string;
  replied_at: string | null;
  created_at: string;
}

export async function submitSupportTicketAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Hệ thống hỗ trợ chưa kết nối cơ sở dữ liệu." };
  }

  const ip = clientIpFromHeaders(await headers());
  if (!allowAuthAttempt("support-ticket", ip, 8)) {
    return {
      ok: false,
      error: "Bạn vừa gửi nhiều yêu cầu liên tiếp. Vui lòng đợi ít phút trước khi gửi tiếp.",
    };
  }

  const token = captchaInput(formData);
  if (captchaRequired() && (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || !process.env.TURNSTILE_SECRET_KEY)) {
    return { ok: false, error: "Dịch vụ xác minh hỗ trợ chưa được cấu hình đầy đủ." };
  }
  if (captchaRequired() && !token) {
    return {
      ok: false,
      error: "Hoàn thành bước xác minh chống bot trước khi gửi yêu cầu hỗ trợ.",
    };
  }
  if (token && process.env.TURNSTILE_SECRET_KEY) {
    try {
      const verifyBody = new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: token,
        ...(ip && ip !== "unknown" ? { remoteip: ip } : {}),
      });
      const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: verifyBody,
      });
      const verifyJson = (await verifyRes.json()) as { success?: boolean };
      if (!verifyJson.success) {
        return { ok: false, error: "Xác minh chống bot không hợp lệ hoặc đã hết hạn." };
      }
    } catch {
      return { ok: false, error: "Không thể xác minh chống bot lúc này. Vui lòng thử lại." };
    }
  }

  const parsed = supportTicketSchema.safeParse({
    senderName: String(formData.get("senderName") ?? ""),
    contact: String(formData.get("contact") ?? ""),
    category: String(formData.get("category") ?? "general"),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
    pageUrl: String(formData.get("pageUrl") ?? "").slice(0, 240),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Thông tin chưa hợp lệ." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const row = {
    ...(user ? { user_id: user.id } : {}),
    sender_name: parsed.data.senderName,
    contact: parsed.data.contact,
    category: parsed.data.category,
    subject: parsed.data.subject,
    message: parsed.data.message,
    page_url: parsed.data.pageUrl,
  };

  // Guests don't have SELECT permission on support_tickets, so insert without returning for anon.
  if (!user) {
    const { error } = await supabase.from("support_tickets").insert(row);
    if (error) {
      return { ok: false, error: "Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau." };
    }
    revalidatePath("/admin");
    return {
      ok: true,
      data: { id: "guest" },
      message: "Đã gửi yêu cầu hỗ trợ! Đội ngũ saigondualuoi sẽ liên hệ qua thông tin bạn cung cấp.",
    };
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .insert(row)
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: "Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau." };
  }

  revalidatePath("/admin");
  return {
    ok: true,
    data: { id: data.id },
    message: "Đã gửi yêu cầu hỗ trợ thành công! Bạn có thể theo dõi phản hồi ngay tại mục Hỗ trợ.",
  };
}

export async function getMySupportTicketsAction(): Promise<ActionResult<SupportTicketItem[]>> {
  if (!isSupabaseConfigured) return { ok: true, data: [] };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: true, data: [] };

  const { data, error } = await supabase
    .from("support_tickets")
    .select("id, sender_name, contact, category, subject, message, status, admin_reply, replied_at, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) return { ok: false, error: "Không thể tải lịch sử hỗ trợ." };
  return { ok: true, data: (data ?? []) as SupportTicketItem[] };
}

const adminReplySchema = z.object({
  ticketId: z.string().uuid(),
  status: z.enum(["open", "in_progress", "resolved", "closed"]),
  adminReply: z.string().trim().max(2000).default(""),
});

export async function adminReplySupportTicketAction(input: {
  ticketId: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  adminReply: string;
}): Promise<ActionResult> {
  if (!isSupabaseConfigured) return { ok: false, error: "Chưa kết nối Supabase." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Cần đăng nhập quản trị." };

  const [{ data: profile }, { data: aal }] = await Promise.all([
    supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle(),
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
  ]);
  if (!profile?.is_admin || aal?.currentLevel !== "aal2") {
    return { ok: false, error: "Tài khoản quản trị bắt buộc xác minh 2 bước (2FA) trước khi thao tác." };
  }

  const parsed = adminReplySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Nội dung phản hồi không hợp lệ." };

  const { error } = await supabase
    .from("support_tickets")
    .update({
      status: parsed.data.status,
      admin_reply: parsed.data.adminReply,
      replied_by: user.id,
      replied_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.ticketId);

  if (error) return { ok: false, error: "Không thể cập nhật yêu cầu hỗ trợ." };

  await supabase.from("admin_audit_logs").insert({
    admin_id: user.id,
    action: "reply_support_ticket",
    target_type: "support_ticket",
    target_id: parsed.data.ticketId,
    details: { status: parsed.data.status, hasReply: Boolean(parsed.data.adminReply) },
  });

  revalidatePath("/admin");
  return { ok: true, message: "Đã gửi phản hồi hỗ trợ cho người dùng." };
}
