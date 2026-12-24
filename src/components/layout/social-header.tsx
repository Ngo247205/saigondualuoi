"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, MessageCircle, Grid3X3, Search, ChevronRight, ArrowLeft, Settings, Globe2, LockKeyhole, ShieldCheck, ListChecks, SlidersHorizontal, HelpCircle, LogOut, Moon, Home, Video, Gamepad2, Music2, ShoppingBag } from "lucide-react";
import { Brand } from "@/components/brand";
import { Avatar } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { logoutAction } from "@/app/actions/auth";
import type { Profile } from "@/lib/types";

export function SocialHeader({profile,demo,active}: {profile:Profile;demo:boolean;active:string}) {
  const [open,setOpen]=React.useState(false);
  const [panel,setPanel]=React.useState("root");
  const [search,setSearch]=React.useState("");
  const router=useRouter();
  const href=(path:string)=>demo?`/demo${path}`:path;
  const row=(label:string,Icon:typeof Settings,target?:string,subpanel?:string)=>target?
    <Link key={label} href={target} onClick={()=>setOpen(false)} className="account-row"><span className="account-icon"><Icon /></span><span>{label}</span><ChevronRight className="ml-auto h-5 w-5 opacity-50" /></Link>:
    <button key={label} className="account-row w-full" onClick={()=>setPanel(subpanel??"settings")}><span className="account-icon"><Icon /></span><span>{label}</span><ChevronRight className="ml-auto h-5 w-5 opacity-50" /></button>;
  const titles:Record<string,string>={root:"Tài khoản của bạn",settings:"Cài đặt và quyền riêng tư",language:"Ngôn ngữ",review:"Kiểm tra quyền riêng tư",help:"Trợ giúp và điều khoản",appearance:"Màn hình và giao diện",content:"Tùy chọn về nội dung"};

  return <>
    <header className="social-header">
      <div className="flex min-w-0 items-center gap-4"><Link href={href("/feed")} aria-label="saigondualuoi — bảng tin"><Brand /></Link>
        <form className="social-search hidden lg:flex" onSubmit={event=>{event.preventDefault();router.push(href(`/friends?tab=search&q=${encodeURIComponent(search)}`));}}><Search className="h-5 w-5"/><input aria-label="Tìm kiếm trên saigondualuoi" placeholder="Tìm kiếm trên saigondualuoi" value={search} onChange={event=>setSearch(event.target.value)}/></form></div>
      <nav aria-label="Điều hướng trên cùng" className="hidden h-full items-center gap-2 md:flex">{[["/feed",Home,"Bảng tin"],["/videos",Video,"Thước phim"],["/music",Music2,"Âm nhạc"],["/shop",ShoppingBag,"Mua sắm"],["/games",Gamepad2,"Chơi game"]].map(([path,Icon,label])=>{const Glyph=Icon as typeof Home;return <Link key={String(path)} title={String(label)} aria-label={String(label)} aria-current={active===path?"page":undefined} href={href(String(path))} className={`top-nav-item ${active===path?"active":""}`}><Glyph className="h-6 w-6"/></Link>;})}</nav>
      <div className="flex items-center gap-2"><button className="round-action hidden sm:flex" aria-label="Mở menu ứng dụng" onClick={()=>{setPanel("root");setOpen(true);}}><Grid3X3/></button><Link className="round-action" href={href("/messages")} aria-label="Mở tin nhắn"><MessageCircle/></Link><Link className="round-action" href={href("/notifications")} aria-label="Mở thông báo"><Bell/></Link><button className="relative rounded-full ring-offset-background focus-visible:ring-2 focus-visible:ring-primary" aria-label="Mở menu tài khoản" onClick={()=>{setPanel("root");setOpen(true);}}><Avatar name={profile.display_name} src={profile.avatar_url}/><span className="absolute -bottom-1 -right-1 rounded-full border-2 border-card bg-muted p-0.5"><ChevronRight className="h-3 w-3 rotate-90"/></span></button></div>
    </header>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="account-dialog"><DialogTitle className="mb-1 flex items-center gap-3 text-2xl font-bold">{panel!=="root"&&<button aria-label="Quay lại menu tài khoản" onClick={()=>setPanel("root")} className="round-action"><ArrowLeft/></button>}{titles[panel]}</DialogTitle><DialogDescription className="sr-only">Quản lý hồ sơ, cài đặt, quyền riêng tư và thông tin saigondualuoi.</DialogDescription>
      {panel==="root"&&<><Link href={href(`/profile/${profile.username}`)} onClick={()=>setOpen(false)} className="mb-3 flex items-center gap-3 rounded-xl border p-4"><Avatar name={profile.display_name} src={profile.avatar_url} size="lg"/><div><strong className="block">{profile.display_name}</strong><span className="text-sm text-muted-foreground">Xem trang cá nhân của bạn</span></div></Link>{row("Cài đặt và quyền riêng tư",Settings,undefined,"settings")}{row("Trợ giúp và điều khoản",HelpCircle,undefined,"help")}{row("Màn hình và giao diện",Moon,undefined,"appearance")}{row("Âm nhạc",Music2,href("/music"))}{row("Chơi game",Gamepad2,href("/games"))}<button className="account-row w-full" onClick={async()=>{if(demo)window.location.assign("/login");else await logoutAction();}}><span className="account-icon"><LogOut/></span>{demo?"Thoát bản xem thử":"Đăng xuất"}</button><PolicyLinks/></>}
      {panel==="settings"&&<>{row("Cài đặt",Settings,href("/privacy"))}{row("Ngôn ngữ",Globe2,undefined,"language")}{row("Kiểm tra quyền riêng tư",LockKeyhole,undefined,"review")}{row("Trung tâm quyền riêng tư",ShieldCheck,href("/privacy"))}{row("Nhật ký hoạt động",ListChecks,href(demo?"/activity":`/profile/${profile.username}`))}{row("Tùy chọn về nội dung",SlidersHorizontal,undefined,"content")}</>}
      {panel==="language"&&<div className="space-y-4 p-3"><p className="text-sm text-muted-foreground">Ngôn ngữ hiển thị của ứng dụng</p><label className="account-row"><input type="radio" checked readOnly name="language"/>Tiếng Việt</label><p className="text-xs text-muted-foreground">Các ngôn ngữ khác sẽ được bổ sung sau.</p></div>}
      {panel==="review"&&<div className="space-y-4 p-2"><p className="text-sm text-muted-foreground">Dành một phút kiểm tra cách bạn chia sẻ và kết nối.</p>{row("Ai có thể xem bài viết mới?",Globe2,href("/privacy"))}{row("Ai có thể nhắn tin cho bạn?",MessageCircle,href("/privacy"))}{row("Thông tin trên hồ sơ của bạn",Settings,href("/settings/profile"))}</div>}
      {panel==="content"&&<>{row("Quản lý bài viết đã lưu",ListChecks,href("/saved"))}{row("Đối tượng của bài viết mới",Globe2,href("/privacy"))}<p className="p-3 text-sm text-muted-foreground">Bảng tin hiện sắp xếp theo bài mới nhất. Bạn có thể báo cáo nội dung không phù hợp từ menu của bài viết trong phiên bản kết nối.</p></>}
      {panel==="help"&&<><p className="p-3 text-sm text-muted-foreground">Tìm hiểu cách saigondualuoi hoạt động, quy tắc giao lưu và cách quản lý thông tin của bạn.</p>{row("Điều khoản sử dụng",ListChecks,"/policies/terms")}{row("Chính sách quyền riêng tư",ShieldCheck,"/policies/privacy")}{row("Tiêu chuẩn cộng đồng",HelpCircle,"/policies/community")}</>}
      {panel==="appearance"&&<div className="flex items-center justify-between rounded-xl border p-4"><span>Chuyển giao diện sáng / tối</span><ThemeToggle/></div>}
    </DialogContent></Dialog>
  </>;
}

export function PolicyLinks(){return <div className="flex flex-wrap gap-x-3 gap-y-1 py-4 text-xs text-muted-foreground"><Link href="/policies/terms">Điều khoản</Link><Link href="/policies/privacy">Quyền riêng tư</Link><Link href="/policies/community">Tiêu chuẩn cộng đồng</Link><span>saigondualuoi © 2026</span></div>;}

