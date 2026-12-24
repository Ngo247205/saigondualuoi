"use client";

import * as React from "react";
import Link from "next/link";
import { Mail, Phone, ArrowRight, ShieldCheck, Github, MessageCircle, Globe } from "lucide-react";
import { startOAuthAction } from "@/app/actions/auth";
import { oauthMethods, phoneAuthEnabled } from "@/lib/auth-methods-config";
import { isSupabaseConfigured } from "@/lib/env";
import { PhoneCodeForm } from "@/components/auth/phone-code-form";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";

export function AuthMethods({children, demo, mode = "login", next = "/learn"}: {
  children: React.ReactNode; demo: boolean; mode?: "login" | "signup"; next?: string;
}) {
  const [method, setMethod] = React.useState("email");
  const [pending, setPending] = React.useState("");
  const [error, setError] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const busy = React.useRef(false);
  const enabledOAuth = oauthMethods.filter(item => item.enabled);

  async function oauth(key: string) {
    if (busy.current) return;
    if (mode === "signup" && !consent) {setError("Đồng ý với điều khoản trước khi tạo tài khoản bằng ứng dụng khác.");return;}
    busy.current = true; setPending(key); setError("");
    try {
      const result = await startOAuthAction(key,next);
      if (!result.ok) setError(result.error);
      else if (result.data) window.location.assign(result.data.url);
    } catch { setError("Không thể kết nối. Vui lòng thử lại sau."); }
    finally { busy.current = false; setPending(""); }
  }

  return <div className="space-y-5">
    <div><p className="text-sm font-medium text-teal-700 dark:text-teal-300">Tài khoản học tập saigondualuoi</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Tiếp tục hành trình CNTT.</h2><p className="mt-2 text-sm text-muted-foreground">Đồng bộ tiến độ phòng thực hành, ghi chú, Slide &amp; Word Studio và bảo mật hai bước.</p></div>
    {demo && <div className="rounded-2xl border border-teal-500/25 bg-teal-500/5 p-4"><p className="font-semibold">Học thử ngay không cần tài khoản</p><p className="mt-1 text-sm text-muted-foreground">Dịch vụ tài khoản chưa được kết nối. Bạn vẫn có thể mở 3 phòng học mẫu và luyện cục bộ trên thiết bị này.</p><Link href="/learn" className={buttonVariants({className:"mt-4 w-full bg-teal-600 text-white hover:bg-teal-700"})}>Vào Học tập<ArrowRight className="h-4 w-4"/></Link></div>}
    {enabledOAuth.length > 0 && <div className="space-y-2" aria-label="Đăng nhập bằng ứng dụng khác">
      {mode === "signup" && <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-violet-600"/><span>Để tiếp tục bằng ứng dụng khác, tôi đồng ý với <Link href="/policies/terms" className="text-primary underline">Điều khoản sử dụng</Link> và đã đọc <Link href="/policies/privacy" className="text-primary underline">Chính sách quyền riêng tư</Link>.</span></label>}
      {enabledOAuth.map(item => {
        const Icon = item.key === "github" ? Github : item.key === "wechat" ? MessageCircle : Globe;
        return <Button key={item.key} type="button" variant="outline" className="w-full justify-start" disabled={Boolean(pending)} onClick={()=>void oauth(item.key)}><Icon className="h-4 w-4 shrink-0"/><span className="flex-1 text-left">{pending === item.key ? "Đang kết nối…" : `Tiếp tục với ${item.label}`}</span></Button>;
      })}
    </div>}
    {error && <FormAlert tone="error">{error}</FormAlert>}
    {phoneAuthEnabled && <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1" aria-label="Chọn phương thức tài khoản">{([{key:"email",label:"Email",Icon:Mail},{key:"phone",label:"Điện thoại",Icon:Phone}]).map(({key,label,Icon})=><Button key={key} type="button" variant={method===key?"outline":"ghost"} aria-pressed={method===key} disabled={Boolean(pending)} onClick={()=>{setMethod(key);setError("");}}><Icon className="h-4 w-4"/>{label}</Button>)}</div>}
    {method === "email" || !phoneAuthEnabled ? <div className="auth-fields">{!isSupabaseConfigured && <p className="mb-4 text-xs text-muted-foreground">Email chưa được kích hoạt. Bạn có thể trải nghiệm bằng hồ sơ mẫu bên trên.</p>}<fieldset disabled={!isSupabaseConfigured || Boolean(pending)} className="min-w-0">{children}</fieldset></div> : <PhoneCodeForm mode={mode} next={next}/>}
    <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0"/>Không chia sẻ mật khẩu hoặc mã xác nhận với bất kỳ ai.</p>
  </div>;
}
