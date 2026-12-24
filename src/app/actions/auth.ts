"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  allowAuthAttempt,
  authSiteOrigin,
  captchaInput,
  captchaRequired,
  clientIpFromHeaders,
  safeAuthPath,
} from "@/lib/auth-security";
import { createClient } from "@/lib/supabase/server";
import { canResetPassword, needsChallenge } from "@/lib/session-security";
import { isSupabaseConfigured } from "@/lib/env";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  usernameSchema,
  resetPasswordSchema,
} from "@/lib/validation";
import type { ActionResult } from "@/lib/action-result";
import { oauthMethods, phoneAuthEnabled } from "@/lib/auth-methods-config";
import { phoneRequestSchema, phoneVerifySchema } from "@/lib/phone-auth";

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "Email hoặc mật khẩu không đúng.";
  if (lower.includes("email not confirmed"))
    return "Email chưa được xác nhận. Kiểm tra hộp thư của bạn.";
  if (lower.includes("user already registered")) return "Email này đã được sử dụng.";
  if (lower.includes("password should be at least")) return "Mật khẩu chưa đủ mạnh (tối thiểu 12 ký tự).";
  const waitMatch = lower.match(/after\s+(\d+)\s+second/);
  if (waitMatch) {
    return `Vui lòng đợi ${waitMatch[1]} giây trước khi gửi lại yêu cầu.`;
  }
  if (lower.includes("for security purposes") || lower.includes("over_email_send_rate_limit"))
    return "Vui lòng đợi khoảng 1 phút trước khi gửi lại email.";
  if (lower.includes("email rate limit"))
    return "Đã đạt giới hạn gửi email tạm thời. Vui lòng thử lại sau ít phút.";
  if (lower.includes("rate limit") || lower.includes("too many"))
    return "Bạn thao tác quá nhanh. Vui lòng thử lại sau.";
  if (lower.includes("captcha")) return "Xác minh chống bot chưa hợp lệ hoặc đã hết hạn. Vui lòng xác minh lại.";
  if (lower.includes("database error saving new user"))
    return "Không thể tạo tài khoản. Tên người dùng có thể đã tồn tại.";
  return "Không thể xác thực. Vui lòng thử lại.";
}

async function gate(form: FormData, action: string, identity: string, limit = 5): Promise<string | null> {
  const ip = clientIpFromHeaders(await headers());
  // Key by IP + identity so one attacker IP cannot lock out another user's account,
  // while still capping total attempts from a single IP.
  if (!allowAuthAttempt(action, `${ip}:${identity}`, limit) || !allowAuthAttempt(`${action}:ip`, ip, limit * 4)) {
    return "Bạn thao tác quá nhanh. Thử lại sau 10 phút.";
  }
  if (captchaRequired() && (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || !captchaInput(form))) {
    return "Hoàn thành bước xác minh chống bot trước khi tiếp tục.";
  }
  return null;
}

export async function loginAction(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Chưa cấu hình Supabase. Xem README để thiết lập." };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  const supabase = await createClient();
  const protection = await gate(formData, "login", parsed.data.email, 10);
  if (protection) return {ok:false,error:protection};
  const { error } = await supabase.auth.signInWithPassword({...parsed.data, options:{captchaToken:captchaInput(formData) ?? undefined}});
  if (error) return { ok: false, error: translateAuthError(error.message) };

  redirect(safeAuthPath(formData.get("next")));
}

export async function registerAction(formData: FormData): Promise<ActionResult<{ needsConfirmation: boolean }>> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Chưa cấu hình Supabase. Xem README để thiết lập." };
  }

  const parsed = registerSchema.safeParse({
    username: String(formData.get("username") ?? "").toLowerCase(),
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    acceptedTerms: formData.get("acceptedTerms") === "true",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  }

  const protection = await gate(formData, "signup", parsed.data.email);
  if (protection) return {ok:false,error:protection};
  const supabase = await createClient();
  const { data: available, error: availabilityError } = await supabase.rpc("username_available", {
    p_username: parsed.data.username,
  });
  if (availabilityError) return {ok:false,error:"Dịch vụ tài khoản chưa sẵn sàng. Vui lòng thử lại sau."};
  if (available === false) {
    return { ok: false, error: "Tên người dùng đã được sử dụng." };
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      captchaToken:captchaInput(formData) ?? undefined,
      emailRedirectTo: `${authSiteOrigin()}/auth/callback?next=/learn`,
      data: {
        username: parsed.data.username,
        display_name: parsed.data.displayName,
      },
    },
  });

  if (error) return { ok: false, error: translateAuthError(error.message) };

  if (data.session) {
    redirect("/learn");
  }

  return {
    ok: true,
    message:
      "Kiểm tra hộp thư và mục thư rác để xác nhận đăng ký. Nếu email đã có tài khoản, hãy đăng nhập hoặc khôi phục mật khẩu.",
    data: { needsConfirmation: true },
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({scope:"local"});
  if (error) return { ok: false, error: "Không thể đăng xuất. Hãy thử lại." };
  redirect("/login");
}

export async function requestPasswordResetAction(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Chưa cấu hình Supabase. Xem README để thiết lập." };
  }

  const parsed = forgotPasswordSchema.safeParse({
    email: String(formData.get("email") ?? "").trim(),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Email không hợp lệ." };
  }

  const supabase = await createClient();
  const protection = await gate(formData, "recovery", parsed.data.email);
  if (protection) return {ok:false,error:protection};
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    captchaToken:captchaInput(formData) ?? undefined,
    redirectTo: `${authSiteOrigin()}/auth/callback?next=/reset-password`,
  });

  if (error) return { ok: false, error: translateAuthError(error.message) };

  return {
    ok: true,
    message: "Nếu email tồn tại, bạn sẽ nhận được liên kết đặt lại mật khẩu.",
  };
}

export async function updatePasswordAction(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Chưa cấu hình Supabase. Xem README để thiết lập." };
  }

  const parsed = resetPasswordSchema.safeParse({password:formData.get("password"),confirmPassword:formData.get("confirmPassword")});
  if (!parsed.success) return {ok:false,error:parsed.error.issues[0].message};
  const password = parsed.data.password;
  const supabase = await createClient();
  const {data:{user}} = await supabase.auth.getUser();
  if (!user || !await canResetPassword(supabase, user)) {
    return {ok:false,error:"Cần xác minh lại bằng liên kết hoặc mã mới để đổi mật khẩu."};
  }
  if (!allowAuthAttempt("password-update",user.id)) return {ok:false,error:"Thử lại sau 10 phút."};
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: translateAuthError(error.message) };

  const { error: revokeError } = await supabase.auth.signOut({scope:"global"});
  if (revokeError) return {ok:false,error:"Đã đổi mật khẩu nhưng chưa thu hồi được mọi phiên. Mở Bảo mật và chọn đăng xuất tất cả."};
  redirect("/login?message=reset-success");
}

export async function checkUsernameAction(username: string): Promise<boolean> {
  const parsed = usernameSchema.safeParse(username.toLowerCase());
  if (!parsed.success || !isSupabaseConfigured) return false;

  const supabase = await createClient();
  const { data } = await supabase.rpc("username_available", { p_username: parsed.data });
  return data === true;
}

export async function verifyRecoveryCodeAction(formData:FormData):Promise<ActionResult> {
  if(!isSupabaseConfigured) return {ok:false,error:"Dịch vụ tài khoản chưa được kết nối."};
  const parsed=forgotPasswordSchema.safeParse({email:formData.get("email")});
  const token=String(formData.get("code")??"");
  if(!parsed.success||!/^\d{6,10}$/.test(token))return {ok:false,error:"Nhập email và mã khôi phục 6–10 chữ số hợp lệ."};
  const protection = await gate(formData, "verify-recovery", parsed.data.email);
  if(protection)return {ok:false,error:protection};
  const {error}=await (await createClient()).auth.verifyOtp({email:parsed.data.email,token,type:"recovery",options:{captchaToken:captchaInput(formData)??undefined}});
  if(error)return {ok:false,error:"Mã không hợp lệ hoặc đã hết hạn. Yêu cầu mã mới."};
  redirect("/reset-password");
}

export async function revokeSessionsAction(scope: "others" | "global"): Promise<ActionResult> {
  if (scope !== "others" && scope !== "global") return {ok:false,error:"Phạm vi phiên không hợp lệ."};
  if(!isSupabaseConfigured)return {ok:false,error:"Dịch vụ tài khoản chưa kết nối."};
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return {ok:false,error:"Bạn cần đăng nhập."};
  if (await needsChallenge(supabase, user)) return {ok:false,error:"Bạn cần xác minh hai bước."};
  if (!allowAuthAttempt("revoke-sessions", user.id)) return {ok:false,error:"Vui lòng thử lại sau 10 phút."};
  const {error}=await supabase.auth.signOut({scope});
  if(error)return {ok:false,error:"Không thể thu hồi phiên. Vui lòng thử lại."};
  if (scope === "others") return {ok:true,message:"Đã đăng xuất các phiên khác. Bạn vẫn đăng nhập trên trình duyệt này."};
  redirect("/login");
}

export async function startOAuthAction(key: string, next: string): Promise<ActionResult<{ url: string }>> {
  const method = oauthMethods.find(item => item.key === key);
  if (!method?.enabled || !method.provider) return {ok:false,error:"Phương thức đăng nhập này chưa được kết nối."};
  const ip = clientIpFromHeaders(await headers());
  if (!allowAuthAttempt("oauth-start", ip, 20)) return {ok:false,error:"Bạn thao tác quá nhanh. Vui lòng thử lại sau."};
  try {
    const callback = new URL("/auth/callback", authSiteOrigin());
    callback.searchParams.set("next", safeAuthPath(next));
    const {data,error} = await (await createClient()).auth.signInWithOAuth({
      provider: method.provider,
      options: {redirectTo: callback.toString(), skipBrowserRedirect: true},
    });
    if (error || !data.url) return {ok:false,error:`Không thể kết nối ${method.label}. Vui lòng thử lại sau.`};
    return {ok:true,data:{url:data.url}};
  } catch { return {ok:false,error:"Không thể kết nối dịch vụ đăng nhập. Vui lòng thử lại."}; }
}

export async function requestPhoneCodeAction(form: FormData): Promise<ActionResult<{ phone: string }>> {
  if (!phoneAuthEnabled) return {ok:false,error:"Đăng nhập SMS chưa được kết nối. Hãy dùng email hoặc phương thức khác."};
  const parsed = phoneRequestSchema.safeParse({phone:form.get("phone"),mode:form.get("mode"),displayName:String(form.get("displayName")??""),acceptedTerms:form.get("acceptedTerms")==="true"});
  if (!parsed.success) return {ok:false,error:parsed.error.issues[0].message};
  const {phone,mode,displayName} = parsed.data;
  const protection = await gate(form,"phone-send",phone);
  if (protection) return {ok:false,error:protection};
  try {
    const {error} = await (await createClient()).auth.signInWithOtp({phone,options:{
      shouldCreateUser: mode === "signup",
      captchaToken: captchaInput(form) ?? undefined,
      ...(mode === "signup" ? {data:{display_name:displayName}} : {}),
    }});
    // Recovery never creates a new account or discloses whether a phone exists.
    if (error && !(mode === "recovery" && ["user_not_found","signup_disabled","otp_disabled"].includes(error.code??""))) {
      return {ok:false,error:translateAuthError(error.message)};
    }
    return {ok:true,data:{phone},message: mode === "recovery"
      ? "Nếu số điện thoại đã được xác minh cho tài khoản, bạn sẽ nhận được mã khôi phục."
      : "Yêu cầu mã đã được gửi. Kiểm tra tin nhắn SMS của bạn."};
  } catch { return {ok:false,error:"Không thể kết nối dịch vụ SMS. Vui lòng thử lại sau."}; }
}

export async function verifyPhoneCodeAction(form: FormData): Promise<ActionResult<{ next: string }>> {
  if (!phoneAuthEnabled) return {ok:false,error:"Dịch vụ SMS chưa được kết nối."};
  const parsed = phoneVerifySchema.safeParse({phone:form.get("phone"),mode:form.get("mode"),code:form.get("code")});
  if (!parsed.success) return {ok:false,error:parsed.error.issues[0].message};
  const protection = await gate(form,"phone-verify",parsed.data.phone,10);
  if (protection) return {ok:false,error:protection};
  try {
    const {data,error} = await (await createClient()).auth.verifyOtp({phone:parsed.data.phone,token:parsed.data.code,type:"sms",options:{captchaToken:captchaInput(form)??undefined}});
    if (error || !data.user || !data.session) return {ok:false,error:"Mã không hợp lệ hoặc đã hết hạn. Hãy yêu cầu mã mới."};
    return {ok:true,data:{next:parsed.data.mode === "recovery" ? "/reset-password" : safeAuthPath(form.get("next"))}};
  } catch { return {ok:false,error:"Không thể xác nhận mã. Vui lòng thử lại."}; }
}

export async function resendConfirmationAction(form: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured) return {ok:false,error:"Dịch vụ email chưa được kết nối."};
  const parsed = forgotPasswordSchema.safeParse({email:form.get("email")});
  if (!parsed.success) return {ok:false,error:parsed.error.issues[0].message};
  const protection = await gate(form,"resend-confirmation",parsed.data.email);
  if (protection) return {ok:false,error:protection};
  try {
    const {error} = await (await createClient()).auth.resend({type:"signup",email:parsed.data.email,options:{emailRedirectTo:`${authSiteOrigin()}/auth/callback?next=/learn`,captchaToken:captchaInput(form)??undefined}});
    if (error) return {ok:false,error:translateAuthError(error.message)};
    return {ok:true,message:"Nếu tài khoản đang chờ xác nhận, bạn sẽ nhận được email mới. Kiểm tra cả mục thư rác."};
  } catch { return {ok:false,error:"Không thể gửi yêu cầu. Vui lòng thử lại sau."}; }
}
