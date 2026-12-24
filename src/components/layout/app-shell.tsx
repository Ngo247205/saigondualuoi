"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Video,
  MessageCircle,
  Bell,
  User,
  Users,
  Bookmark,
  Music2,
  Gamepad2,
  ShieldCheck,
  Settings,
  Search,
  History,
  ShoppingBag,
  Presentation,
  Crown,
  LogIn,
  Sparkles,
  Sliders,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { SocialHeader, PolicyLinks } from "@/components/layout/social-header";
import { SupportWidget } from "@/components/support/support-widget";
import type { Profile } from "@/lib/types";

function sectionFromPath(path: string): string {
  if (path.startsWith("/videos")) return "videos";
  if (path.startsWith("/studio")) return "studio";
  if (path.startsWith("/pricing")) return "pricing";
  if (path.startsWith("/messages")) return "messages";
  if (path.startsWith("/notifications")) return "notifications";
  if (path.startsWith("/shop")) return "shop";
  if (path.startsWith("/producer")) return "producer";
  if (path.startsWith("/music")) return "music";
  if (path.startsWith("/games") || path.startsWith("/arena")) return "games";
  if (path.startsWith("/admin")) return "admin";
  return "feed";
}

export function AppShell({
  profile,
  unreadMessages,
  unreadNotifications,
  children,
  demo = false,
  planBadge = null,
  planCode = "free",
}: {
  profile: Profile | null;
  unreadMessages: number;
  unreadNotifications: number;
  children: React.ReactNode;
  demo?: boolean;
  planBadge?: string | null;
  planCode?: string;
}) {
  const current = usePathname();
  const path = demo ? current.replace(/^\/demo/, "") || "/feed" : current;
  const href = (value: string) => (demo ? `/demo${value}` : value);

  const main = profile
    ? [
        { href: "/feed", label: "Bảng tin", icon: Home, badge: 0 },
        { href: "/videos", label: "Thước phim", icon: Video, badge: 0 },
        { href: "/messages", label: "Tin nhắn", icon: MessageCircle, badge: unreadMessages },
        { href: "/notifications", label: "Thông báo", icon: Bell, badge: unreadNotifications },
        { href: `/profile/${profile.username}`, label: "Trang cá nhân", icon: User, badge: 0 },
      ]
    : [
        { href: "/feed", label: "Bảng tin", icon: Home, badge: 0 },
        { href: "/videos", label: "Thước phim", icon: Video, badge: 0 },
        { href: "/studio", label: "Tạo Slide & Word", icon: Presentation, badge: 0 },
        { href: "/pricing", label: "Slide Pro", icon: Crown, badge: 0 },
        { href: "/login", label: "Đăng nhập", icon: LogIn, badge: 0 },
      ];

  const discover = [
    { href: "/studio", label: "Tạo slide & Word", icon: Presentation, color: "purple" },
    ...(!demo ? [{ href: "/producer", label: "Producer & FL MIDI", icon: Sliders, color: "cyan" }] : []),
    ...(!demo ? [{ href: "/pricing", label: "Gói Slide Pro", icon: Crown, color: "orange" }] : []),
    { href: "/friends", label: "Bạn bè", icon: Users, color: "blue" },
    { href: "/saved", label: "Đã lưu", icon: Bookmark, color: "purple" },
    ...(demo ? [{ href: "/activity", label: "Nhật ký hoạt động", icon: History, color: "cyan" }] : []),
    { href: "/shop", label: "Mua sắm", icon: ShoppingBag, color: "orange" },
    { href: "/music", label: "Âm nhạc", icon: Music2, color: "pink" },
    { href: "/games", label: "Chơi game", icon: Gamepad2, color: "blue" },
    ...(profile
      ? [
          { href: "/privacy", label: "Quyền riêng tư", icon: ShieldCheck, color: "cyan" },
          { href: "/settings/profile", label: "Cài đặt", icon: Settings, color: "slate" },
          { href: "/friends?tab=search", label: "Tìm bạn mới", icon: Search, color: "purple" },
        ]
      : []),
  ];

  const immersive =
    path === "/music" ||
    path === "/producer" ||
    path === "/games" ||
    path === "/shop" ||
    path === "/arena" ||
    path === "/studio" ||
    path === "/pricing" ||
    path.startsWith("/admin");

  const section = sectionFromPath(path);

  return (
    <div
      data-section={section}
      className={`social-app min-h-dvh ${path === "/privacy" ? "settings-active" : ""}`}
    >
      <SocialHeader profile={profile} demo={demo} active={path} planBadge={planBadge} />
      <aside className="social-sidebar">
        {profile ? (
          <Link
            href={href(`/profile/${profile.username}`)}
            className="mb-4 flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-accent"
          >
            <Avatar name={profile.display_name} src={profile.avatar_url} />
            <div className="min-w-0 flex-1">
              <strong className="flex items-center gap-1.5 truncate text-sm">
                <span className="truncate">{profile.display_name}</span>
                {planBadge ? (
                  <span className="shrink-0 rounded-full bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-300">
                    {planBadge}
                  </span>
                ) : null}
              </strong>
              <span className="block truncate text-xs text-muted-foreground">@{profile.username}</span>
            </div>
          </Link>
        ) : (
          <div className="mb-4 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-card to-cyan-500/10 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Trải nghiệm ngay miễn phí
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Xem bảng tin, dùng Studio tạo Slide & Word trước — đăng nhập khi muốn lưu đám mây và kết bạn.
            </p>
            <div className="mt-3 flex gap-2">
              <Link
                href={`/login?next=${encodeURIComponent(path || "/feed")}`}
                className={buttonVariants({ variant: "gradient", size: "sm", className: "flex-1" })}
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ variant: "outline", size: "sm", className: "flex-1" })}
              >
                Đăng ký
              </Link>
            </div>
          </div>
        )}

        <nav aria-label="Điều hướng chính" className="space-y-1">
          {main.map((item) => {
            const target =
              item.href === "/login" || item.href === "/pricing" ? item.href : href(item.href);
            return (
              <Link
                key={item.label}
                href={target}
                aria-current={path === item.href ? "page" : undefined}
                className={`social-nav-row ${path === item.href ? "selected" : ""}`}
              >
                <item.icon className="h-6 w-6" />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="ml-auto rounded-full bg-primary px-2 text-xs text-primary-foreground">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
          <div className="mx-3 my-4 border-t" />
          <h2 className="px-3 pb-3 text-sm font-semibold text-muted-foreground">Khám phá</h2>
          {discover.map((item) => {
            const target =
              item.href === "/pricing" || item.href === "/producer"
                ? item.href
                : href(item.href);
            return (
              <Link
                key={item.label}
                href={target}
                className={`social-nav-row ${path === item.href ? "selected" : ""}`}
              >
                <span className={`social-icon ${item.color}`}>
                  <item.icon />
                </span>
                <span>{item.label}</span>
                {item.href === "/pricing" && planCode === "free" ? (
                  <span className="ml-auto rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    PRO
                  </span>
                ) : null}
              </Link>
            );
          })}
          {!demo && profile?.is_admin && (
            <Link
              href="/admin"
              className={`social-nav-row mt-2 border border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300 ${
                path.startsWith("/admin") ? "selected" : ""
              }`}
            >
              <ShieldCheck className="h-5 w-5" />
              <span>Trung tâm quản trị</span>
            </Link>
          )}
        </nav>
        <div className="mt-auto px-3 pt-6">
          <PolicyLinks />
        </div>
      </aside>
      <div className="social-main">
        <nav aria-label="Khám phá saigondualuoi" className="mobile-discover">
          {discover.map((item) => (
            <Link
              key={item.label}
              href={
                item.href === "/pricing" || item.href === "/producer"
                  ? item.href
                  : href(item.href)
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
          {!demo && profile?.is_admin && (
            <Link href="/admin">
              <ShieldCheck className="h-4 w-4" />
              Quản trị
            </Link>
          )}
        </nav>
        <main className={`social-content ${immersive ? "immersive-content" : ""}`}>
          {children}
        </main>
      </div>
      <nav aria-label="Điều hướng di động" className="mobile-bottom safe-bottom">
        {main.map((item) => {
          const target =
            item.href === "/login" || item.href === "/pricing" ? item.href : href(item.href);
          return (
            <Link
              key={item.label}
              href={target}
              aria-current={path === item.href ? "page" : undefined}
              className={path === item.href ? "text-primary" : "text-muted-foreground"}
            >
              <item.icon className="h-5 w-5" />
              <span>
                {item.label === "Trang cá nhân"
                  ? "Cá nhân"
                  : item.label === "Tạo Slide & Word"
                    ? "Studio"
                    : item.label}
              </span>
            </Link>
          );
        })}
      </nav>
      {!demo ? <SupportWidget profile={profile} /> : null}
    </div>
  );
}
