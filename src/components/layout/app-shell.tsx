"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Video, MessageCircle, Bell, User, Users, Bookmark, Music2, Gamepad2, ShieldCheck, Settings, Search, History, ShoppingBag, Presentation } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { SocialHeader, PolicyLinks } from "@/components/layout/social-header";
import type { Profile } from "@/lib/types";

export function AppShell({profile,unreadMessages,unreadNotifications,children,demo=false}:{profile:Profile;unreadMessages:number;unreadNotifications:number;children:React.ReactNode;demo?:boolean}) {
  const current=usePathname();
  const path=demo?current.replace(/^\/demo/,"")||"/feed":current;
  const href=(value:string)=>demo?`/demo${value}`:value;
  const main=[{href:"/feed",label:"Bảng tin",icon:Home,badge:0},{href:"/videos",label:"Thước phim",icon:Video,badge:0},{href:"/messages",label:"Tin nhắn",icon:MessageCircle,badge:unreadMessages},{href:"/notifications",label:"Thông báo",icon:Bell,badge:unreadNotifications},{href:`/profile/${profile.username}`,label:"Trang cá nhân",icon:User,badge:0}];
  const discover=[{href:"/studio",label:"Tạo slide & Word",icon:Presentation,color:"purple"},{href:"/friends",label:"Bạn bè",icon:Users,color:"blue"},{href:"/saved",label:"Đã lưu",icon:Bookmark,color:"purple"},...(demo?[{href:"/activity",label:"Nhật ký hoạt động",icon:History,color:"cyan"}]:[]),{href:"/shop",label:"Mua sắm",icon:ShoppingBag,color:"orange"},{href:"/music",label:"Âm nhạc",icon:Music2,color:"pink"},{href:"/games",label:"Chơi game",icon:Gamepad2,color:"blue"},{href:"/privacy",label:"Quyền riêng tư",icon:ShieldCheck,color:"cyan"},{href:"/privacy",label:"Cài đặt",icon:Settings,color:"slate"},{href:"/friends?tab=search",label:"Tìm bạn mới",icon:Search,color:"purple"}];
  const immersive=path==="/music"||path==="/games"||path==="/shop"||path==="/arena"||path==="/studio";
  return <div className={`social-app min-h-dvh ${path === "/privacy" ? "settings-active" : ""}`}><SocialHeader profile={profile} demo={demo} active={path}/>
    <aside className="social-sidebar"><Link href={href(`/profile/${profile.username}`)} className="mb-4 flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-accent"><Avatar name={profile.display_name} src={profile.avatar_url}/><div className="min-w-0"><strong className="block truncate text-sm">{profile.display_name}</strong><span className="text-xs text-muted-foreground">@{profile.username}</span></div></Link>
      <nav aria-label="Điều hướng chính" className="space-y-1">{main.map(item=><Link key={item.label} href={href(item.href)} aria-current={path===item.href?"page":undefined} className={`social-nav-row ${path===item.href?"selected":""}`}><item.icon className="h-6 w-6"/><span>{item.label}</span>{item.badge>0&&<span className="ml-auto rounded-full bg-primary px-2 text-xs text-primary-foreground">{item.badge}</span>}</Link>)}<div className="mx-3 my-4 border-t"/><h2 className="px-3 pb-3 text-sm font-semibold text-muted-foreground">Khám phá</h2>{discover.map(item=><Link key={item.label} href={href(item.href)} className={`social-nav-row ${path===item.href?"selected":""}`}><span className={`social-icon ${item.color}`}><item.icon/></span><span>{item.label}</span></Link>)}{profile.is_admin&&<Link href="/admin/reports" className="social-nav-row"><ShieldCheck className="h-5 w-5"/>Quản trị báo cáo</Link>}</nav><div className="mt-auto px-3 pt-6"><PolicyLinks/></div>
    </aside>
    <div className="social-main"><nav aria-label="Khám phá saigondualuoi" className="mobile-discover">{discover.map(item=><Link key={item.label} href={href(item.href)}><item.icon className="h-4 w-4"/>{item.label}</Link>)}</nav><main className={`social-content ${immersive?"immersive-content":""}`}>{children}</main></div>
    <nav aria-label="Điều hướng di động" className="mobile-bottom safe-bottom">{main.map(item=><Link key={item.label} href={href(item.href)} aria-current={path===item.href?"page":undefined} className={path===item.href?"text-primary":"text-muted-foreground"}><item.icon className="h-5 w-5"/><span>{item.label==="Trang cá nhân"?"Cá nhân":item.label}</span></Link>)}</nav>
  </div>;
}
