"use client";

import Link from "next/link";
import * as React from "react";
import { Bell, Bookmark, Check, Globe2, Hash, Heart, MessageCircle, Pencil, Pin, RotateCcw, Search, Send, Shield, Trash2, Users, Video, X } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { PostContent, extractHashtags } from "@/components/posts/post-content";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SettingsCenter } from "@/components/settings-center";
import { MobaArena } from "@/components/moba-arena";
import {AccountSecurity} from "@/components/account-security";
import { DocumentStudio } from "@/components/studio/document-studio";
import type { StudioCatalogDTO } from "@/lib/studio-pro.server";
import { Shop } from "@/components/shop";
import { MusicRoom, GameRoom, DemoPrivacy } from "@/components/experience-hub";

const STORAGE_KEY = "vibe-local-preview-v1";
const postSchema = z.object({
  id: z.string(), author: z.string(), content: z.string(), time: z.string(),
  image: z.boolean(), likes: z.number(), liked: z.boolean(), saved: z.boolean(),
  comments: z.array(z.string()), mine: z.boolean(),
  audience: z.enum(["public", "friends", "private"]).default("friends"),
  pinned: z.boolean().optional().default(false),
});
const stateSchema = z.object({
  name: z.string().min(1).max(60), bio: z.string().max(200),
  posts: z.array(postSchema), friends: z.array(z.string()), notificationsRead: z.boolean(),
  messages: z.record(z.string(), z.array(z.object({ text: z.string(), mine: z.boolean() }))),
  dismissedNotifications: z.array(z.string()).optional().default([]),
});
type DemoState = z.infer<typeof stateSchema>;
type DemoPost = z.infer<typeof postSchema>;

const people = [
  { name: "Minh Anh", detail: "Thích chụp ảnh và những chuyến đi" },
  { name: "Hoàng Nam", detail: "Lập trình viên, mê cà phê" },
  { name: "Linh Chi", detail: "Chia sẻ một chút cảm hứng mỗi ngày" },
];
const demoNotifications = [
  { id: "n1", kind: "social" as const, href: "/demo/feed", text: "Minh Anh đã thích bài viết chào mừng của bạn." },
  { id: "n2", kind: "social" as const, href: "/demo/feed", text: "Hoàng Nam đã bình luận: Chào mừng bro đến với saigondualuoi!" },
  { id: "n3", kind: "friends" as const, href: "/demo/friends", text: "Linh Chi muốn kết nối với bạn." },
];
const initialState: DemoState = {
  name: "Bạn Sài Gòn",
  bio: "Xin chào! Mình đang khám phá saigondualuoi. Cùng kết nối nhé!",
  friends: ["Minh Anh"], notificationsRead: false, dismissedNotifications: [],
  posts: [
    { id: "welcome", author: "Bạn Sài Gòn", mine: true, time: "Bài viết mẫu", image: false, pinned: true,
      content: "Hello #saigondualuoi! 👋 Một góc mới để chia sẻ những điều mình thích. Bro thử đăng bài đầu tiên của mình ở phía trên nhé!",
      likes: 12, liked: false, saved: false, audience: "friends", comments: ["Chào mừng bro đến với saigondualuoi! 🎉"] },
    { id: "saigon", author: "Minh Anh", mine: false, time: "Bài viết mẫu", image: true, pinned: false,
      content: "Tan làm, ghé bờ sông một chút. Có những ngày chỉ cần một buổi chiều như thế này là đủ. 🌇 #hoanghon #saigondualuoi\nGóc bình yên của mọi người ở đâu?",
      likes: 128, liked: false, saved: false, audience: "public", comments: ["Màu hoàng hôn đẹp quá!"] },
    { id: "coffee", author: "Hoàng Nam", mine: false, time: "Bài viết mẫu", image: false, pinned: false,
      content: "Cuối tuần có bro nào vừa code vừa cà phê không? ☕ #laptrinh\nĐang làm một sản phẩm nhỏ, mỗi ngày thêm một chút. Cảm giác thấy ý tưởng chạy được vẫn là đỉnh nhất.",
      likes: 36, liked: false, saved: false, audience: "public", comments: [] },
  ],
  messages: {
    "Minh Anh": [{ text: "Chào bro! Chào mừng đến với saigondualuoi 👋", mine: false },
      { text: "Đây là cuộc trò chuyện mẫu. Bro có thể thử soạn tin nhắn ở bên dưới nhé.", mine: false }],
    "Hoàng Nam": [{ text: "Cuối tuần đi cà phê không bro? ☕", mine: false }],
    "Nhóm bạn saigondualuoi": [{ text: "Một nơi để tụi mình chia sẻ những ý tưởng mới! ✨", mine: false }],
  },
};

export function DemoWorkspace({
  section,
  studioCatalog,
}: {
  section: string;
  studioCatalog?: StudioCatalogDTO;
}) {
  const [state, setState] = React.useState<DemoState>(initialState);
  const [loaded, setLoaded] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [feedQuery, setFeedQuery] = React.useState("");
  const [activeTag, setActiveTag] = React.useState("");
  const [notifFilter, setNotifFilter] = React.useState<"all" | "unread" | "friends" | "social">("all");
  const [conversation, setConversation] = React.useState("Minh Anh");
  const [message, setMessage] = React.useState("");
  const [messageQuery, setMessageQuery] = React.useState("");
  const messageEnd = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const result = stateSchema.safeParse(JSON.parse(saved));
        if (result.success) setState(result.data);
      }
    } catch { /* Storage may be unavailable; the preview still works in memory. */ }
    setLoaded(true);
  }, []);

  React.useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { /* Keep the current session usable when browser storage is full. */ }
  }, [state, loaded]);

  React.useEffect(() => {
    if (section === "messages") messageEnd.current?.scrollIntoView({ block: "nearest" });
  }, [section, conversation, state.messages]);

  const profile: Profile = {
    id: "local-preview", username: "bro_vibe", display_name: state.name,
    bio: state.bio, avatar_url: null, cover_url: null, is_admin: false,
    created_at: "2026-12-10T00:00:00.000Z",
  };
  const updatePost = (id: string, change: (post: DemoPost) => DemoPost) => {
    setState((previous) => ({ ...previous,
      posts: previous.posts.map((post) => post.id === id ? change(post) : post),
    }));
  };
  const toggleFriend = (name: string) => setState((previous) => ({ ...previous,
    friends: previous.friends.includes(name)
      ? previous.friends.filter((friend) => friend !== name) : [...previous.friends, name],
  }));
  const publish = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    const post: DemoPost = {
      id: crypto.randomUUID(), author: state.name, content: draft.trim(), mine: true, pinned: false,
      time: "Vừa xong", image: false, likes: 0, liked: false, saved: false, comments: [], audience: "friends",
    };
    try { const preference = JSON.parse(localStorage.getItem("vibe-demo-privacy") ?? "{}"); if (["public", "friends", "private"].includes(preference.audience)) post.audience = preference.audience; } catch {}
    setState((previous) => ({ ...previous, posts: [post, ...previous.posts] }));
    setDraft("");
    toast.success("Đã đăng bài thử trong trình duyệt này.");
  };

  const renderPosts = (posts: DemoPost[]) => {
    const ordered = [...posts].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    return ordered.length ? ordered.map((post) => (
      <DemoPostCard key={post.id} post={post} myName={state.name}
        onHashtagClick={(tag) => setActiveTag((current) => (current === tag ? "" : tag))}
        onChange={(change) => updatePost(post.id, change)}
        onDelete={() => {
          setState((previous) => ({ ...previous,
            posts: previous.posts.filter((item) => item.id !== post.id),
          }));
          toast.success("Đã xóa bài viết mẫu.");
        }} />
    )) : <Card className="p-8 text-center text-sm text-muted-foreground">
      Chưa có bài viết phù hợp. Hãy đăng một bài, đổi từ khóa tìm kiếm hoặc lưu bài từ bảng tin.
    </Card>;
  };

  const allHashtags = React.useMemo(() => {
    const set = new Set<string>();
    state.posts.forEach((p) => extractHashtags(p.content).forEach((t) => set.add(t)));
    return [...set];
  }, [state.posts]);

  const filteredFeedPosts = React.useMemo(() => {
    const q = feedQuery.trim().toLocaleLowerCase("vi");
    return state.posts.filter((post) => {
      if (activeTag && !extractHashtags(post.content).includes(activeTag)) return false;
      if (!q) return true;
      return `${post.author} ${post.content}`.toLocaleLowerCase("vi").includes(q);
    });
  }, [state.posts, feedQuery, activeTag]);

  const activeNotifications = demoNotifications.filter(
    (item) => !(state.dismissedNotifications ?? []).includes(item.id),
  );
  const unreadNotifCount = state.notificationsRead ? 0 : activeNotifications.length;

  return (
    <AppShell profile={profile} unreadMessages={0}
      unreadNotifications={unreadNotifCount} demo>
      <div className="demo-notice mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2">
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-primary">Bạn đang xem bằng hồ sơ demo</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Thay đổi lưu trên trình duyệt · Không gửi tin đến người thật</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button size="sm" variant="ghost" aria-label="Đặt lại dữ liệu demo" onClick={() => {
            if (window.confirm("Xóa các thay đổi demo và khôi phục dữ liệu mẫu?")) {
              setState(initialState); setDraft(""); setMessage("");
              toast.success("Đã khôi phục dữ liệu demo.");
            }
          }}><RotateCcw className="h-4 w-4" />Đặt lại</Button>
          <Link href="/login" className="text-xs font-medium text-primary hover:underline">Thoát demo</Link>
        </div>
      </div>

      {!loaded ? <p role="status" className="p-8 text-center text-muted-foreground">Đang mở hồ sơ demo...</p> : (
        <div className="flex justify-center gap-6">
          <div className={cn("w-full min-w-0 space-y-4", ["music","games","privacy","shop","arena","studio"].includes(section) ? "max-w-none" : section === "messages" ? "max-w-5xl" : "max-w-2xl")}>
            {section === "feed" && <>
              <div><h1 className="text-2xl font-bold tracking-tight">Bảng tin</h1>
                <p className="mt-1 text-sm text-muted-foreground">Chào {state.name}, hôm nay có gì vui?</p></div>
              <Card className="p-4">
                <form onSubmit={publish} className="space-y-3">
                  <div className="flex items-start gap-3"><Avatar name={state.name} />
                    <Textarea aria-label="Nội dung bài viết" placeholder="Bro đang nghĩ gì thế? Có thể thêm #hashtag hoặc liên kết https://..."
                      value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={3000} className="min-h-24 resize-none" />
                  </div>
                  <div className="flex items-center justify-between border-t pt-3">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><Globe2 className="h-3.5 w-3.5" />Bài thử trong demo</span>
                    <Button type="submit" disabled={!draft.trim()}>Đăng bài thử<Send className="h-4 w-4" /></Button>
                  </div>
                </form>
              </Card>
              <div className="space-y-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    aria-label="Tìm bài viết hoặc hashtag trên bảng tin"
                    placeholder="Tìm bài viết, tác giả hoặc #hashtag..."
                    value={feedQuery}
                    onChange={(event) => setFeedQuery(event.target.value)}
                    className="pl-9 pr-9"
                  />
                  {(feedQuery || activeTag) && (
                    <button
                      type="button"
                      aria-label="Xóa bộ lọc bảng tin"
                      onClick={() => { setFeedQuery(""); setActiveTag(""); }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {allHashtags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc theo hashtag">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Hash className="h-3.5 w-3.5" aria-hidden="true" />Chủ đề:</span>
                    {allHashtags.map((tag) => (
                      <Button
                        key={tag}
                        type="button"
                        size="sm"
                        variant={activeTag === tag ? "default" : "outline"}
                        aria-pressed={activeTag === tag}
                        className="h-7 rounded-full px-2.5 text-xs"
                        onClick={() => setActiveTag((current) => (current === tag ? "" : tag))}
                      >
                        {tag}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
              {renderPosts(filteredFeedPosts)}
            </>}

            {section === "saved" && <><h1 className="text-2xl font-bold">Bài đã lưu</h1>
              {renderPosts(state.posts.filter((post) => post.saved))}</>}

            {section === "profile" && <>
              <Card className="overflow-hidden">
                <img src="/photos/friends.jpg" alt="Ảnh chụp nhóm bạn từ Unsplash" className="h-44 w-full object-cover sm:h-56" />
                <div className="px-5 pb-5"><Avatar name={state.name} size="xl" ring className="-mt-10" />
                  <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                    <div><h1 className="text-2xl font-bold">{state.name}</h1><p className="text-sm text-muted-foreground">@bro_vibe</p></div>
                    <Link href="/demo/settings/profile" className={buttonVariants({ variant: "outline", size: "sm" })}>Chỉnh sửa hồ sơ</Link>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm">{state.bio}</p>
                  <Link href="/demo/friends" className="mt-3 inline-block text-sm font-semibold text-primary">{state.friends.length} bạn bè mẫu</Link>
                </div>
              </Card>
              <h2 className="text-lg font-semibold">Bài viết của bạn</h2>
              {renderPosts(state.posts.filter((post) => post.mine))}
            </>}

            {section === "settings" && <>
              <h1 className="text-2xl font-bold">Chỉnh sửa hồ sơ</h1>
              <Card className="p-5"><form key={state.name + state.bio} className="space-y-4" onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const name = String(form.get("name") ?? "").trim();
                if (!name) return;
                setState((previous) => ({ ...previous, name, bio: String(form.get("bio") ?? "").trim() }));
                toast.success("Đã lưu hồ sơ demo.");
              }}>
                <div className="space-y-2"><Label htmlFor="demo-name">Tên hiển thị</Label>
                  <Input id="demo-name" name="name" defaultValue={state.name} maxLength={60} required pattern=".*\S.*" /></div>
                <div className="space-y-2"><Label htmlFor="demo-bio">Giới thiệu</Label>
                  <Textarea id="demo-bio" name="bio" defaultValue={state.bio} maxLength={200} /></div>
                <Button type="submit">Lưu hồ sơ demo</Button>
              </form></Card>
            </>}

            {section === "friends" && <>
              <h1 className="text-2xl font-bold">Bạn bè</h1>
              <Input aria-label="Tìm bạn trong demo" placeholder="Tìm theo tên..." value={search} onChange={(event) => setSearch(event.target.value)} />
              {people.filter((person) => person.name.toLocaleLowerCase("vi").includes(search.toLocaleLowerCase("vi"))).map((person) => (
                <Card key={person.name} className="flex flex-wrap items-center gap-3 p-4"><Avatar name={person.name} />
                  <div className="min-w-0 flex-1"><h2 className="font-semibold">{person.name}</h2><p className="text-xs text-muted-foreground">{person.detail}</p></div>
                  <Button size="sm" variant={state.friends.includes(person.name) ? "secondary" : "default"}
                    onClick={() => toggleFriend(person.name)}>{state.friends.includes(person.name) ? <><Check className="h-4 w-4" />Đã kết nối</> : "Kết nối thử"}</Button>
                </Card>
              ))}
              {people.every((person) => !person.name.toLocaleLowerCase("vi").includes(search.toLocaleLowerCase("vi"))) && <p className="text-sm text-muted-foreground">Không có người dùng mẫu phù hợp.</p>}
            </>}

            {section === "notifications" && <>
              <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Thông báo</h1>
                <Button variant="outline" size="sm" disabled={state.notificationsRead || activeNotifications.length === 0} onClick={() => setState((previous) => ({ ...previous, notificationsRead: true }))}>
                  {state.notificationsRead ? "Đã đọc tất cả" : "Đánh dấu tất cả đã đọc"}
                </Button></div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc thông báo mẫu">
                {([["all", "Tất cả"], ["unread", "Chưa đọc"], ["friends", "Kết bạn"], ["social", "Tương tác"]] as const).map(([value, label]) => (
                  <Button key={value} type="button" size="sm" variant={notifFilter === value ? "default" : "outline"} aria-pressed={notifFilter === value} onClick={() => setNotifFilter(value)}>{label}</Button>
                ))}
              </div>
              <Card className="divide-y">{(() => {
                const visible = activeNotifications.filter((item) => {
                  if (notifFilter === "unread") return !state.notificationsRead;
                  if (notifFilter === "friends") return item.kind === "friends";
                  if (notifFilter === "social") return item.kind === "social";
                  return true;
                });
                if (!visible.length) return <p className="p-6 text-center text-sm text-muted-foreground">Không có thông báo nào trong mục này.</p>;
                return visible.map((item) => <div key={item.id} className={cn("flex items-center gap-2 pr-3", !state.notificationsRead && "bg-primary/5")}>
                  <Link href={item.href}
                    onClick={() => setState((previous) => ({ ...previous, notificationsRead: true }))}
                    className="flex min-w-0 flex-1 items-center gap-3 p-4 hover:bg-accent">
                    <Bell className="h-5 w-5 shrink-0 text-primary" /><div className="min-w-0"><p className="text-sm">{item.text}</p><p className="mt-1 text-xs text-muted-foreground">Thông báo mẫu</p></div>
                  </Link>
                  <Button type="button" variant="ghost" size="iconSm" aria-label="Xóa thông báo mẫu" onClick={() => {
                    setState((previous) => ({ ...previous, dismissedNotifications: [...(previous.dismissedNotifications ?? []), item.id] }));
                    toast.success("Đã xóa thông báo.");
                  }}><Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" /></Button>
                </div>);
              })()}</Card>
            </>}

            {section === "messages" && <>
              <h1 className="text-2xl font-bold">Tin nhắn</h1>
              <Card className="overflow-hidden md:grid md:grid-cols-[220px_minmax(0,1fr)]">
                <div className="flex gap-1 overflow-x-auto border-b p-2 md:block md:space-y-1 md:border-b-0 md:border-r" aria-label="Cuộc trò chuyện mẫu">
                  {Object.keys(state.messages).map((name) => <button key={name} onClick={() => { setConversation(name); setMessage(""); setMessageQuery(""); }}
                    aria-pressed={conversation === name}
                    className={cn("flex shrink-0 items-center gap-2 rounded-xl p-3 text-left text-sm md:w-full", conversation === name ? "bg-primary/10 text-primary" : "hover:bg-accent")}>
                      <Avatar name={name} size="sm" /><span className="font-semibold">{name}</span>
                  </button>)}
                </div>
                <div className="min-w-0"><div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
                  <div className="flex items-center gap-3"><Avatar name={conversation} size="sm" />
                    <div><h2 className="font-semibold">{conversation}</h2><p className="text-xs text-muted-foreground">Cuộc trò chuyện demo, không gửi đến người thật</p></div>
                  </div>
                  <div className="relative w-full sm:w-52">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input aria-label="Tìm trong tin nhắn demo" placeholder="Tìm tin nhắn..." value={messageQuery} onChange={(event) => setMessageQuery(event.target.value)} className="h-8 pl-8 text-xs" />
                  </div>
                </div>
                  <div className="h-[45dvh] min-h-56 space-y-3 overflow-y-auto p-4" role="log" aria-label="Nội dung trò chuyện" aria-live="polite">
                    {(() => {
                      const q = messageQuery.trim().toLocaleLowerCase("vi");
                      const items = q ? state.messages[conversation].filter((m) => m.text.toLocaleLowerCase("vi").includes(q)) : state.messages[conversation];
                      if (!items.length) return <p className="py-8 text-center text-xs text-muted-foreground">Không tìm thấy tin nhắn phù hợp.</p>;
                      return items.map((item, index) => <div key={index} className={cn("flex", item.mine && "justify-end")}>
                        <p className={cn("max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm", item.mine ? "bg-primary text-primary-foreground" : "bg-muted")}>{item.text}</p>
                      </div>);
                    })()}<div ref={messageEnd} />
                  </div>
                  <form className="space-y-2 border-t p-3" onSubmit={(event) => {
                    event.preventDefault(); if (!message.trim()) return;
                    try {
                      const preferences = JSON.parse(localStorage.getItem("vibe-demo-privacy") ?? "{}");
                      const blocked = JSON.parse(localStorage.getItem("saigondualuoi-demo-blocked") ?? "[]");
                      if (Array.isArray(blocked) && blocked.some(person => person.name === conversation)) { toast.info("Bạn đã chặn người này. Bỏ chặn trong Cài đặt để tiếp tục."); return; }
                      if (conversation !== "Nhóm bạn saigondualuoi" && (preferences.messages === "none" || (preferences.messages === "friends" && !state.friends.includes(conversation)))) {
                        toast.info("Bản thử đang giới hạn tin nhắn. Đổi lựa chọn trong Quyền riêng tư để thử hội thoại này."); return;
                      }
                    } catch {}
                    const text = message.trim();
                    setState((previous) => ({ ...previous, messages: { ...previous.messages,
                      [conversation]: [...previous.messages[conversation], { text, mine: true }],
                    } })); setMessage("");
                  }}>
                    <div className="flex gap-2">
                      <Input aria-label="Tin nhắn demo" placeholder="Nhập tin nhắn thử..." value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} />
                      <Button type="submit" size="icon" aria-label="Gửi tin nhắn thử" disabled={!message.trim()}><Send className="h-4 w-4" /></Button>
                    </div>
                    <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><Shield className="h-3 w-3 shrink-0" aria-hidden="true" />Bản thử lưu cục bộ trên trình duyệt; bản thật dùng phân quyền thành viên (chưa bật mã hóa đầu cuối E2EE).</p>
                  </form>
                </div>
              </Card>
            </>}
            {section === "videos" && <DemoVideo />}
            {section === "music" && <MusicRoom />}
            {section === "games" && <GameRoom />}
            {section === "privacy" && <SettingsCenter demo><DemoPrivacy /></SettingsCenter>}
            {section === "shop" && <Shop />}
            {section === "studio" && studioCatalog && <DocumentStudio catalog={studioCatalog} />}
            {section === "arena" && <MobaArena/>}
            {section === "security" && <AccountSecurity demo/>}
            {section === "activity" && <section className="space-y-4"><h1 className="text-3xl font-bold">Nhật ký hoạt động</h1><p className="text-sm text-muted-foreground">Các hoạt động của bạn trong bản xem thử trên thiết bị này.</p>{state.posts.filter(post=>post.mine||post.liked||post.saved).map(post=><Card key={post.id} className="p-4"><p className="mb-2 text-sm font-semibold">{post.mine?"Bạn đã đăng bài":post.saved?"Bạn đã lưu bài viết":"Bạn đã thích bài viết"}</p><p className="line-clamp-2 text-sm text-muted-foreground">{post.content}</p></Card>)}</section>}
          </div>

          {section === "feed" && <aside className="hidden w-64 shrink-0 space-y-5 xl:block">
            <Card className="p-4"><h2 className="font-semibold">Hồ sơ của bạn</h2>
              <div className="my-4 flex items-center gap-3"><Avatar name={state.name} /><div className="min-w-0"><p className="truncate text-sm font-semibold">{state.name}</p><p className="text-xs text-muted-foreground">@bro_vibe</p></div></div>
              <Link href="/demo/profile/bro_vibe" className={buttonVariants({ variant: "outline", size: "sm", className: "w-full" })}>Xem trang cá nhân</Link>
            </Card>
            <div><h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4" />Gợi ý kết nối</h2>
              {people.map((person) => <div key={person.name} className="flex items-center gap-2 py-2">
                <Avatar name={person.name} size="sm" /><span className="flex-1 text-sm">{person.name}</span>
                <Button variant="ghost" size="iconSm" aria-label={`${state.friends.includes(person.name) ? "Bỏ kết nối" : "Kết nối"} ${person.name}`}
                  onClick={() => toggleFriend(person.name)}>{state.friends.includes(person.name) ? <Check className="h-4 w-4" /> : <Users className="h-4 w-4" />}</Button>
              </div>)}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">saigondualuoi · Bản xem thử cục bộ<br />Mọi nhân vật và tương tác ở đây là dữ liệu mẫu.</p>
          </aside>}
        </div>
      )}
    </AppShell>
  );
}

function DemoPostCard({ post, myName, onHashtagClick, onChange, onDelete }: {
  post: DemoPost; myName: string;
  onHashtagClick?: (tag: string) => void;
  onChange: (change: (post: DemoPost) => DemoPost) => void; onDelete: () => void;
}) {
  const [commentsOpen, setCommentsOpen] = React.useState(false);
  const [comment, setComment] = React.useState("");
  const [editing, setEditing] = React.useState(false);
  const [editText, setEditText] = React.useState(post.content);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const name = post.mine ? myName : post.author;
  return <Card className="overflow-hidden">
    <div className="flex items-center gap-3 p-4"><Avatar name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold">{name}</p>
          {post.pinned && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary"><Pin className="h-3 w-3" />Đã ghim</span>}
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">{post.time} · {post.audience === "private" ? "Chỉ mình tôi" : post.audience === "friends" ? "Bạn bè" : "Công khai"}</p>
      </div>
      {post.mine && <div className="flex items-center gap-1">
        <Button size="iconSm" variant="ghost" aria-label={post.pinned ? "Bỏ ghim bài viết" : "Ghim bài viết"} title={post.pinned ? "Bỏ ghim" : "Ghim bài"} onClick={() => onChange((item) => ({ ...item, pinned: !item.pinned }))}>
          <Pin className={cn("h-3.5 w-3.5", post.pinned && "text-primary")} />
        </Button>
        <Button size="iconSm" variant="ghost" aria-label="Sửa bài viết mẫu" title="Sửa bài" onClick={() => { setEditText(post.content); setEditing(true); }}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button size="iconSm" variant="ghost" aria-label="Xóa bài viết mẫu" title="Xóa bài" onClick={() => setDeleteOpen(true)}>
          <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
        </Button>
      </div>}
    </div>
    {editing ? (
      <div className="space-y-2 px-4 pb-4">
        <Textarea aria-label="Chỉnh sửa nội dung bài viết" value={editText} onChange={(event) => setEditText(event.target.value)} rows={3} maxLength={3000} />
        <div className="flex justify-end gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)}>Hủy</Button>
          <Button type="button" size="sm" disabled={!editText.trim()} onClick={() => {
            onChange((item) => ({ ...item, content: editText.trim(), time: "Đã chỉnh sửa" }));
            setEditing(false);
            toast.success("Đã cập nhật bài viết mẫu.");
          }}>Lưu</Button>
        </div>
      </div>
    ) : (
      <PostContent text={post.content} onHashtagClick={onHashtagClick} className="whitespace-pre-wrap break-words px-4 pb-4 text-sm leading-relaxed" />
    )}
    {post.image && <img src="/photos/friends.jpg" alt="Ảnh nhóm bạn, ảnh mẫu từ Unsplash" className="aspect-[5/3] w-full object-cover" />}
    <div className="flex justify-between px-4 py-3 text-xs text-muted-foreground"><span>{post.likes} lượt thích</span><span>{post.comments.length} bình luận</span></div>
    <div className="mx-3 grid grid-cols-[1fr_1fr_auto] gap-1 border-t py-2">
      <Button variant="ghost" size="sm" aria-pressed={post.liked} onClick={() => onChange((item) => ({ ...item, liked: !item.liked, likes: item.likes + (item.liked ? -1 : 1) }))}
        className={cn(post.liked && "text-rose-500")}><Heart className={cn("h-4 w-4", post.liked && "fill-current")} />Thích</Button>
      <Button variant="ghost" size="sm" aria-expanded={commentsOpen} onClick={() => setCommentsOpen(!commentsOpen)}><MessageCircle className="h-4 w-4" />Bình luận</Button>
      <Button variant="ghost" size="iconSm" aria-label={post.saved ? "Bỏ lưu bài viết" : "Lưu bài viết"} aria-pressed={post.saved}
        onClick={() => onChange((item) => ({ ...item, saved: !item.saved }))}><Bookmark className={cn("h-4 w-4", post.saved && "fill-primary text-primary")} /></Button>
    </div>
    {commentsOpen && <div className="space-y-3 border-t bg-muted/20 p-4">
      {post.comments.map((text, index) => <p key={index} className="whitespace-pre-wrap break-words rounded-xl bg-muted p-3 text-sm">{text}</p>)}
      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); if (!comment.trim()) return;
        onChange((item) => ({ ...item, comments: [...item.comments, `${myName}: ${comment.trim()}`] })); setComment("");
      }}><Input aria-label={`Bình luận bài của ${name}`} placeholder="Viết bình luận thử..." value={comment} onChange={(event) => setComment(event.target.value)} maxLength={1000} />
        <Button type="submit" size="icon" aria-label="Gửi bình luận" disabled={!comment.trim()}><Send className="h-4 w-4" /></Button></form>
    </div>}
    <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Xóa bài viết này?</DialogTitle>
          <DialogDescription>Bài viết sẽ bị xóa khỏi danh sách bản xem thử hiện tại.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>Hủy</Button>
          <Button type="button" variant="destructive" onClick={() => { setDeleteOpen(false); onDelete(); }}>Xóa bài viết</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </Card>;
}

function DemoVideo() {
  const [url, setUrl] = React.useState<string | null>(null);
  const [liked, setLiked] = React.useState(false);
  React.useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return <>
    <h1 className="text-2xl font-bold">Video ngắn</h1>
    <p className="text-sm text-muted-foreground">Chọn video từ máy để xem thử trình phát dọc. Tệp không được tải lên máy chủ.</p>
    <div className="relative mx-auto aspect-[9/16] max-h-[70dvh] max-w-sm overflow-hidden rounded-2xl bg-slate-950">
      {url ? <video key={url} src={url} controls autoPlay muted loop playsInline className="h-full w-full object-contain" /> : <>
        <img src="/photos/friends.jpg" alt="Ảnh chụp mẫu từ Unsplash" className="h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white"><Video className="h-12 w-12" />
          <h2 className="text-xl font-bold">Khoảnh khắc của bạn</h2><p className="text-sm">Mở một video bên dưới để xem thử.</p></div>
      </>}
    </div>
    <div className="mx-auto flex max-w-sm items-center gap-3">
      <Label htmlFor="demo-video" className={buttonVariants({ variant: "outline", className: "cursor-pointer" })}>Mở video từ máy</Label>
      <input id="demo-video" type="file" accept="video/mp4,video/webm" className="sr-only" onChange={(event) => {
        const file = event.target.files?.[0]; if (!file) return;
        if (!["video/mp4", "video/webm"].includes(file.type) || file.size > 50 * 1024 * 1024) {
          toast.error("Chọn video MP4 hoặc WebM tối đa 50 MB."); event.target.value = ""; return;
        }
        setUrl(URL.createObjectURL(file));
      }} />
      <Button variant="ghost" aria-pressed={liked} onClick={() => setLiked(!liked)}><Heart className={cn("h-4 w-4", liked && "fill-rose-500 text-rose-500")} />{liked ? "Đã thích" : "Thích"}</Button>
    </div>
  </>;
}
