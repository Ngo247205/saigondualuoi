"use client";

import * as React from "react";
import Link from "next/link";
import { Mail, Phone, ArrowRight, ShieldCheck, Github, MessageCircle, Globe } from "lucide-react";
import { startOAuthAction } from "@/app/actions/auth";
import { oauthMethods } from "@/lib/auth-methods-config";
import { isSupabaseConfigured } from "@/lib/env";
import { PhoneCodeForm } from "@/components/auth/phone-code-form";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";

export function AuthMethods({children, demo, mode = "login", next = "/feed"}: {
  children: React.ReactNode; demo: boolean; mode?: "login" | "signup"; next?: string;
}) {
  const [method, setMethod] = React.useState("email");
  const [pending, setPending] = React.useState("");
  const [error, setError] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const busy = React.useRef(false);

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
    <div><p className="text-sm font-medium text-primary">Không gian của những kết nối</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Gặp nhau trên saigondualuoi.</h2><p className="mt-2 text-sm text-muted-foreground">Chia sẻ một câu chuyện. Nghe một bài nhạc. Chơi một ván vui.</p></div>
    {demo && <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4"><p className="font-semibold">Khám phá trước, đăng ký sau</p><p className="mt-1 text-sm text-muted-foreground">Dịch vụ tài khoản chưa được kết nối. Bản xem thử dùng dữ liệu mẫu và không gửi email hoặc SMS.</p><Link href="/demo/feed" className={buttonVariants({className:"mt-4 w-full"})}>Vào trải nghiệm<ArrowRight className="h-4 w-4"/></Link></div>}
    <div className="space-y-2" aria-label="Đăng nhập bằng ứng dụng khác">
      {mode === "signup" && <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)} className="mt-1 h-4 w-4 shrink-0"/><span>Để tiếp tục bằng ứng dụng khác, tôi đồng ý với <Link href="/policies/terms" className="text-primary underline">Điều khoản sử dụng</Link> và đã đọc <Link href="/policies/privacy" className="text-primary underline">Chính sách quyền riêng tư</Link>.</span></label>}
      {oauthMethods.map(item => {
        const Icon = item.key === "github" ? Github : item.key === "wechat" ? MessageCircle : Globe;
        return <Button key={item.key} type="button" variant="outline" className="w-full justify-start" disabled={!item.enabled || Boolean(pending)} onClick={()=>void oauth(item.key)}><Icon className="h-4 w-4 shrink-0"/><span className="flex-1 text-left">{pending === item.key ? "Đang kết nối…" : `Tiếp tục với ${item.label}`}</span>{!item.enabled && <span className="text-xs text-muted-foreground">Chưa kết nối</span>}</Button>;
      })}
      {!oauthMethods.find(item=>item.key === "wechat")?.enabled && <p className="text-xs leading-relaxed text-muted-foreground">WeChat sẽ mở sau khi kết nối nhà cung cấp đăng nhập tương thích.</p>}
    </div>
    {error && <FormAlert tone="error">{error}</FormAlert>}
    <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1" aria-label="Chọn phương thức tài khoản">{([{key:"email",label:"Email",Icon:Mail},{key:"phone",label:"Điện thoại",Icon:Phone}]).map(({key,label,Icon})=><Button key={key} type="button" variant={method===key?"outline":"ghost"} aria-pressed={method===key} disabled={Boolean(pending)} onClick={()=>{setMethod(key);setError("");}}><Icon className="h-4 w-4"/>{label}</Button>)}</div>
    {method === "email" ? <div className="auth-fields">{!isSupabaseConfigured && <p className="mb-4 text-xs text-muted-foreground">Email chưa được kích hoạt. Bạn có thể trải nghiệm bằng hồ sơ mẫu bên trên.</p>}<fieldset disabled={!isSupabaseConfigured || Boolean(pending)} className="min-w-0">{children}</fieldset></div> : <PhoneCodeForm mode={mode} next={next}/>}
    <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0"/>Không chia sẻ mật khẩu hoặc mã xác nhận với bất kỳ ai.</p>
  </div>;
}
