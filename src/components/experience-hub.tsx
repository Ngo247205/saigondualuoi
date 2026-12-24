"use client";
import * as React from "react";
import { ShieldCheck } from "lucide-react";

import { Card } from "@/components/ui/card";

export { MusicLibrary as MusicRoom } from "@/components/music-library";

export { GameLibrary as GameRoom } from "@/components/game-library";

export function DemoPrivacy() {
  const [settings, setSettings] = React.useState({audience: "friends", messages: "friends"});
  const [ready,setReady] = React.useState(false);
  React.useEffect(() => { try { const raw = localStorage.getItem("vibe-demo-privacy"); if (raw) { const parsed = JSON.parse(raw); if (["public","friends","private"].includes(parsed.audience) && ["everyone","friends","none"].includes(parsed.messages)) setSettings({audience:parsed.audience,messages:parsed.messages}); } } catch {} setReady(true); }, []);
  React.useEffect(() => { if (ready) { try { localStorage.setItem("vibe-demo-privacy", JSON.stringify(settings)); } catch {} } }, [settings,ready]);
  return <section className="space-y-5"><ShieldCheck className="h-9 w-9 text-primary" /><h1 className="text-3xl font-bold">Quyền riêng tư của bạn</h1><p className="text-sm text-muted-foreground">Tùy chỉnh bản xem thử. Các lựa chọn này lưu trên thiết bị, chưa áp dụng cho tài khoản thật.</p><Card className="divide-y px-5">
    <label className="flex flex-wrap items-center justify-between gap-3 py-5"><span><strong className="block text-sm">Ai xem bài viết mới?</strong><span className="text-xs text-muted-foreground">Nhãn mặc định khi đăng bài trong demo.</span></span><select aria-label="Ai xem bài viết mới" className="rounded-lg border bg-background p-2 text-sm" value={settings.audience} onChange={event => setSettings({...settings,audience:event.target.value})}><option value="public">Công khai</option><option value="friends">Bạn bè</option><option value="private">Chỉ mình tôi</option></select></label>
    <label className="flex flex-wrap items-center justify-between gap-3 py-5"><strong className="text-sm">Ai có thể nhắn tin?</strong><select aria-label="Ai có thể nhắn tin" className="rounded-lg border bg-background p-2 text-sm" value={settings.messages} onChange={event => setSettings({...settings,messages:event.target.value})}><option value="everyone">Mọi người</option><option value="friends">Bạn bè</option><option value="none">Không ai</option></select></label>
  </Card><p role="status" className="text-xs text-muted-foreground">Các thay đổi được tự động lưu trên trình duyệt này.</p></section>;
}


