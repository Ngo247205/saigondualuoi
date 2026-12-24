"use client";

import * as React from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { requestPasswordResetAction, verifyRecoveryCodeAction } from "@/app/actions/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { emailSchema } from "@/lib/validation";
import { PhoneCodeForm } from "@/components/auth/phone-code-form";
import { Captcha } from "@/components/auth/captcha";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const [method,setMethod] = React.useState("email");
  const [email,setEmail] = React.useState("");
  const [sentTo,setSentTo] = React.useState("");
  const [code,setCode] = React.useState("");
  const [error,setError] = React.useState("");
  const [message,setMessage] = React.useState("");
  const [pending,setPending] = React.useState(false);
  const [cooldown,setCooldown] = React.useState(0);
  const [captchaToken,setCaptchaToken] = React.useState("");
  const [captchaReset,setCaptchaReset] = React.useState(0);
  const busy = React.useRef(false);
  const captchaWaiting = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) && !captchaToken;
  React.useEffect(()=>{
    if (!cooldown) return;
    const timer = setTimeout(()=>setCooldown(value=>Math.max(0,value-1)),1000);
    return ()=>clearTimeout(timer);
  },[cooldown]);

  async function submit(verify: boolean) {
    if (busy.current || !isSupabaseConfigured || (!verify && cooldown > 0)) return;
    const parsed = emailSchema.safeParse(sentTo || email);
    if (!parsed.success) {setError(parsed.error.issues[0].message);return;}
    if (verify && !/^\d{6,10}$/.test(code)) {setError("Nhập mã khôi phục gồm 6–10 chữ số.");return;}
    busy.current = true; setPending(true); setError("");
    const form = new FormData();
    form.set("email",parsed.data);form.set("code",code);form.set("captchaToken",captchaToken);
    try {
      if (verify) {
        const result = await verifyRecoveryCodeAction(form);
        if (!result.ok) setError(result.error);
      } else {
        const result = await requestPasswordResetAction(form);
        if (!result.ok) setError(result.error);
        else {setSentTo(parsed.data);setCode("");setMessage(result.message??"Kiểm tra hộp thư của bạn.");setCooldown(60);}
      }
    } catch (caught) { unstable_rethrow(caught); setError("Kết nối bị gián đoạn. Vui lòng thử lại."); }
    finally {busy.current=false;setPending(false);setCaptchaReset(value=>value+1);}
  }

  return <div className="space-y-5">
    <div className="space-y-1.5"><h1 className="text-2xl font-bold tracking-tight">Khôi phục tài khoản</h1><p className="text-sm text-muted-foreground">Chọn email hoặc số điện thoại đã dùng cho tài khoản của bạn.</p></div>
    <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1" aria-label="Chọn cách khôi phục">{[{key:"email",name:"Email",Icon:Mail},{key:"phone",name:"Điện thoại",Icon:Phone}].map(({key,name,Icon})=><Button key={key} type="button" variant={method===key?"outline":"ghost"} aria-pressed={method===key} disabled={pending} onClick={()=>{setMethod(key);setError("");}}><Icon className="h-4 w-4"/>{name}</Button>)}</div>
    {method === "phone" ? <PhoneCodeForm mode="recovery"/> : <>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {message && <FormAlert tone="success">{message}</FormAlert>}
      {!isSupabaseConfigured && <FormAlert tone="info">Email chưa được kích hoạt. Bản demo không gửi thư hoặc mã khôi phục.</FormAlert>}
      <form className="space-y-4" onSubmit={event=>{event.preventDefault();void submit(Boolean(sentTo));}} noValidate>
        <div className="space-y-1.5"><Label htmlFor="recovery-email">Email tài khoản</Label><Input id="recovery-email" type="email" autoComplete="email" placeholder="ban@example.com" maxLength={254} value={email} disabled={pending || Boolean(sentTo)} onChange={event=>setEmail(event.target.value)}/></div>
        {sentTo && <div className="space-y-1.5"><Label htmlFor="recovery-code">Mã khôi phục trong email</Label><Input id="recovery-code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} disabled={pending} value={code} onChange={event=>{setCode(event.target.value.replace(/\D/g,""));}}/><p className="text-xs text-muted-foreground">Gửi đến {sentTo}. Nếu thư chỉ có liên kết, hãy mở liên kết đó để đặt mật khẩu mới. Kiểm tra cả mục thư rác.</p></div>}
        <Captcha onToken={setCaptchaToken} reset={captchaReset}/>
        <Button type="submit" className="w-full" disabled={!isSupabaseConfigured || pending || captchaWaiting || (!sentTo && cooldown>0)}>{pending ? "Đang xử lý…" : sentTo ? "Xác nhận mã khôi phục" : "Gửi email khôi phục"}</Button>
        {sentTo && <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={pending || cooldown>0 || captchaWaiting} onClick={()=>void submit(false)}>{cooldown ? `Gửi lại sau ${cooldown}s` : "Gửi lại email"}</Button><Button type="button" variant="ghost" disabled={pending} onClick={()=>{setSentTo("");setCode("");setMessage("");setError("");setCaptchaReset(value=>value+1);}}>Đổi email</Button></div>}
      </form>
    </>}
    <p className="text-xs leading-relaxed text-muted-foreground">Số điện thoại phải được xác minh trước đó. Nhập một số mới không khôi phục được tài khoản email. Với tài khoản chỉ dùng GitHub, Google hoặc WeChat, bạn có thể khôi phục tại ứng dụng đó.</p>
    <p className="text-center text-sm"><Link href="/login" className="font-semibold text-primary hover:underline">Quay lại đăng nhập</Link></p>
  </div>;
}
