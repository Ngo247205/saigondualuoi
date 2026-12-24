"use client";

import * as React from "react";
import Link from "next/link";
import { requestPhoneCodeAction, verifyPhoneCodeAction } from "@/app/actions/auth";
import { phoneAuthEnabled } from "@/lib/auth-methods-config";
import { phoneSchema, type PhoneMode } from "@/lib/phone-auth";
import { Captcha } from "@/components/auth/captcha";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PhoneCodeForm({mode, next = "/learn"}: {mode: PhoneMode; next?: string}) {
  const [phone, setPhone] = React.useState("");
  const [displayName, setDisplayName] = React.useState("");
  const [acceptedTerms, setAcceptedTerms] = React.useState(false);
  const [sentTo, setSentTo] = React.useState("");
  const [code, setCode] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [error, setError] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [cooldown, setCooldown] = React.useState(0);
  const [captchaToken, setCaptchaToken] = React.useState("");
  const [captchaReset, setCaptchaReset] = React.useState(0);
  const busy = React.useRef(false);
  const captchaWaiting = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) && !captchaToken;
  const prefix = `phone-${mode}`;

  React.useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(value => Math.max(0,value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function submit(verify: boolean) {
    if (!phoneAuthEnabled || busy.current || (!verify && cooldown > 0)) return;
    const parsed = phoneSchema.safeParse(sentTo || phone);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    if (verify && !/^\d{6,10}$/.test(code)) { setError("Nhập mã xác nhận gồm 6–10 chữ số."); return; }
    if (mode === "signup" && (displayName.trim().length < 2 || !acceptedTerms)) {
      setError("Nhập tên hiển thị và đồng ý với điều khoản để tạo tài khoản."); return;
    }
    busy.current = true; setPending(true); setError("");
    const form = new FormData();
    form.set("phone", parsed.data); form.set("mode", mode); form.set("code", code);
    form.set("displayName", displayName); form.set("acceptedTerms", String(acceptedTerms));
    form.set("captchaToken", captchaToken); form.set("next", next);
    try {
      if (verify) {
        const result = await verifyPhoneCodeAction(form);
        if (!result.ok) setError(result.error);
        else if (result.data) window.location.assign(result.data.next);
      } else {
        const result = await requestPhoneCodeAction(form);
        if (!result.ok) setError(result.error);
        else if (result.data) {
          setSentTo(result.data.phone); setCode(""); setMessage(result.message ?? "Kiểm tra tin nhắn SMS của bạn."); setCooldown(60);
        }
      }
    } catch { setError("Kết nối bị gián đoạn. Vui lòng thử lại."); }
    finally { busy.current = false; setPending(false); setCaptchaReset(value => value + 1); }
  }

  return <form className="space-y-4" onSubmit={event => { event.preventDefault(); void submit(Boolean(sentTo)); }} noValidate>
    <p className="text-sm text-muted-foreground">{mode === "recovery"
      ? "Dùng số điện thoại đã được xác minh cho tài khoản. Sau khi nhập đúng mã SMS, bạn có thể đặt mật khẩu mới."
      : mode === "signup" ? "Tạo tài khoản bằng số điện thoại và mã xác nhận SMS. Không cần đặt mật khẩu để đăng nhập bằng OTP."
      : "Nhận mã SMS để đăng nhập vào tài khoản đã đăng ký."}</p>
    {!phoneAuthEnabled && <FormAlert tone="info">SMS chưa được kích hoạt. Bạn có thể dùng email khi dịch vụ tài khoản được kết nối.</FormAlert>}
    {error && <FormAlert tone="error">{error}</FormAlert>}
    {message && <FormAlert tone="success">{message}</FormAlert>}
    {mode === "signup" && <div className="space-y-1.5"><Label htmlFor={`${prefix}-name`}>Tên hiển thị</Label><Input id={`${prefix}-name`} autoComplete="name" maxLength={50} value={displayName} disabled={pending || Boolean(sentTo)} onChange={event => setDisplayName(event.target.value)}/></div>}
    <div className="space-y-1.5"><Label htmlFor={`${prefix}-number`}>Số điện thoại</Label><Input id={`${prefix}-number`} type="tel" autoComplete="tel" placeholder="0912 345 678 hoặc +84…" maxLength={40} value={phone} disabled={pending || Boolean(sentTo)} onChange={event => setPhone(event.target.value)}/></div>
    {mode === "signup" && <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><input type="checkbox" checked={acceptedTerms} disabled={pending || Boolean(sentTo)} onChange={event => setAcceptedTerms(event.target.checked)} className="mt-1 h-4 w-4 shrink-0"/><span>Tôi đồng ý với <Link href="/policies/terms" className="text-primary underline">Điều khoản sử dụng</Link> và đã đọc <Link href="/policies/privacy" className="text-primary underline">Chính sách quyền riêng tư</Link>.</span></label>}
    {sentTo && <div className="space-y-1.5"><Label htmlFor={`${prefix}-code`}>Mã SMS gửi đến {sentTo}</Label><Input id={`${prefix}-code`} inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={code} disabled={pending} onChange={event => { setCode(event.target.value.replace(/\D/g,"")); }}/><p className="text-xs text-muted-foreground">Mã chỉ dùng một lần. Không chia sẻ mã với bất kỳ ai.</p></div>}
    <Captcha onToken={setCaptchaToken} reset={captchaReset}/>
    <Button type="submit" className="w-full" disabled={!phoneAuthEnabled || pending || captchaWaiting || (!sentTo && cooldown > 0)}>{pending ? "Đang xử lý…" : sentTo ? mode === "recovery" ? "Xác nhận để đặt mật khẩu mới" : "Xác nhận và tiếp tục" : "Gửi mã SMS"}</Button>
    {sentTo && <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={pending || cooldown > 0 || captchaWaiting} onClick={() => void submit(false)}>{cooldown ? `Gửi lại sau ${cooldown}s` : "Gửi lại mã SMS"}</Button><Button type="button" variant="ghost" disabled={pending} onClick={() => {setSentTo("");setCode("");setMessage("");setError("");setCaptchaReset(value=>value+1);}}>Đổi số điện thoại</Button></div>}
    {mode === "login" && <p className="text-center text-sm text-muted-foreground">Chưa có tài khoản? <Link href="/register" className="font-semibold text-primary hover:underline">Đăng ký ngay</Link></p>}
    {mode === "signup" && <p className="text-center text-sm text-muted-foreground">Đã có tài khoản? <Link href="/login" className="font-semibold text-primary hover:underline">Đăng nhập</Link></p>}
  </form>;
}
