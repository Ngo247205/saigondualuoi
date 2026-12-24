"use client";

import * as React from "react";
import Link from "next/link";
import { resendConfirmationAction } from "@/app/actions/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { emailSchema } from "@/lib/validation";
import { Captcha } from "@/components/auth/captcha";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ConfirmEmailForm() {
  const [email,setEmail]=React.useState("");
  const [error,setError]=React.useState("");
  const [message,setMessage]=React.useState("");
  const [pending,setPending]=React.useState(false);
  const [cooldown,setCooldown]=React.useState(0);
  const [captchaToken,setCaptchaToken]=React.useState("");
  const [captchaReset,setCaptchaReset]=React.useState(0);
  const busy=React.useRef(false);
  React.useEffect(()=>{if(!cooldown)return;const timer=setTimeout(()=>setCooldown(value=>Math.max(0,value-1)),1000);return()=>clearTimeout(timer);},[cooldown]);

  async function submit() {
    if(busy.current || cooldown || !isSupabaseConfigured)return;
    const parsed=emailSchema.safeParse(email);
    if(!parsed.success){setError(parsed.error.issues[0].message);return;}
    busy.current=true;setPending(true);setError("");setMessage("");
    const form=new FormData();form.set("email",parsed.data);form.set("captchaToken",captchaToken);
    try{const result=await resendConfirmationAction(form);if(!result.ok)setError(result.error);else{setMessage(result.message??"Kiểm tra hộp thư của bạn.");setCooldown(60);}}
    catch{setError("Không thể kết nối. Vui lòng thử lại sau.");}
    finally{busy.current=false;setPending(false);setCaptchaReset(value=>value+1);}
  }

  return <div className="space-y-5">
    <div className="space-y-1.5"><h1 className="text-2xl font-bold tracking-tight">Xác nhận địa chỉ email</h1><p className="text-sm text-muted-foreground">Chưa nhận được thư sau khi đăng ký? Nhập email để yêu cầu liên kết xác nhận mới.</p></div>
    {!isSupabaseConfigured&&<FormAlert tone="info">Dịch vụ email chưa được kết nối. Bản demo không gửi thư.</FormAlert>}
    {error&&<FormAlert tone="error">{error}</FormAlert>}{message&&<FormAlert tone="success">{message}</FormAlert>}
    <form className="space-y-4" onSubmit={event=>{event.preventDefault();void submit();}} noValidate>
      <div className="space-y-1.5"><Label htmlFor="confirm-email">Email đã đăng ký</Label><Input id="confirm-email" type="email" autoComplete="email" maxLength={254} placeholder="ban@example.com" value={email} disabled={pending} onChange={event=>setEmail(event.target.value)}/></div>
      <Captcha onToken={setCaptchaToken} reset={captchaReset}/>
      <Button type="submit" className="w-full" disabled={!isSupabaseConfigured||pending||cooldown>0||(Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)&&!captchaToken)}>{pending?"Đang gửi…":cooldown?`Gửi lại sau ${cooldown}s`:"Gửi lại email xác nhận"}</Button>
    </form>
    <p className="text-xs text-muted-foreground">Kiểm tra cả mục thư rác. Liên kết cũ có thể hết hạn sau khi yêu cầu thư mới.</p>
    <p className="text-center text-sm"><Link href="/login" className="font-semibold text-primary hover:underline">Quay lại đăng nhập</Link></p>
  </div>;
}
