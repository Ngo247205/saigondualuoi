"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Search,
  ChevronRight,
  Settings,
  LockKeyhole,
  ShieldCheck,
  HelpCircle,
  LogOut,
  GraduationCap,
  Presentation,
  Music2,
  Gamepad2,
  Crown,
  LogIn,
  BookOpenCheck,
  Award,
  Clapperboard,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { logoutAction } from "@/app/actions/auth";
import {
  DEFAULT_APP_HOME,
  PRIMARY_NAV,
  getActivePrimaryNav,
  type PrimaryNavId,
} from "@/lib/navigation";
import type { Profile } from "@/lib/types";

const NAV_ICONS: Record<PrimaryNavId, typeof GraduationCap> = {
  learn: GraduationCap,
  studio: Presentation,
  music: Music2,
  games: Gamepad2,
};

export function SocialHeader({
  profile,
  demo,
  active,
  planBadge,
  supabaseConfigured = true,
}: {
  profile: Profile | null;
  demo: boolean;
  active: string;
  planBadge?: string | null;
  supabaseConfigured?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const router = useRouter();
  const isVideo = active.startsWith("/video-studio");
  const activeNav = isVideo ? null : getActivePrimaryNav(active);
  const videoLink = (
    <Link
      href="/video-studio"
      aria-current={isVideo ? "page" : undefined}
      aria-label="Mở Video Studio"
      title="Video Studio"
      className="inline-flex h-9 items-center gap-1.5 rounded-full border px-2 text-xs font-bold hover:bg-accent aria-[current=page]:border-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary xl:px-2.5"
    >
      <Clapperboard className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="hidden xl:inline">Video Studio</span>
    </Link>
  );

  const row = (label: string, Icon: typeof Settings, target: string) => (
    <Link key={label} href={target} onClick={() => setOpen(false)} className="account-row">
      <span className="account-icon">
        <Icon />
      </span>
      <span>{label}</span>
      <ChevronRight className="ml-auto h-5 w-5 opacity-50" aria-hidden="true" />
    </Link>
  );

  return (
    <>
      <header className="academy-header">
        <div className="academy-header-inner">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={DEFAULT_APP_HOME}
              aria-label="saigondualuoi — Học tập"
              className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <Brand className="max-[540px]:[&>span:last-child]:hidden md:max-xl:[&>span:last-child]:hidden" />
            </Link>
            <form
              className="academy-search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                const q = search.trim();
                router.push(q ? `/learn/catalog?q=${encodeURIComponent(q)}` : "/learn/catalog");
              }}
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <input
                type="search"
                aria-label="Tìm khóa học hoặc phòng thực hành"
                placeholder="Tìm khóa học, mã phòng..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </form>
          </div>

          <nav aria-label="Điều hướng chính" className="academy-nav-tabs">
            {PRIMARY_NAV.map((item) => {
              const Icon = NAV_ICONS[item.id];
              const isCurrent = activeNav === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className="academy-nav-tab md:max-[850px]:!px-1.5"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {profile ? (
            <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
              {videoLink}
              <ThemeToggle />
              <button
                type="button"
                className="relative flex items-center gap-2 rounded-full border bg-background p-1 pr-2.5 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                aria-label="Mở menu tài khoản"
                onClick={() => setOpen(true)}
              >
                <Avatar name={profile.display_name} src={profile.avatar_url} size="sm" />
                <span className="hidden max-w-[110px] truncate text-xs font-semibold sm:inline">
                  {profile.display_name}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
              {videoLink}
              <ThemeToggle />
              {supabaseConfigured ? (
                <>
                  <Link
                    href={`/login?next=${encodeURIComponent(active || DEFAULT_APP_HOME)}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <LogIn className="hidden h-4 w-4 sm:inline" aria-hidden="true" />
                    Đăng nhập
                  </Link>
                  <Link
                    href="/register"
                    className={buttonVariants({
                      variant: "default",
                      size: "sm",
                      className:
                        "hidden bg-gradient-to-r from-cyan-500 to-blue-600 font-bold text-white shadow-[0_0_20px_-6px_rgba(34,211,238,0.65)] hover:from-cyan-400 hover:to-blue-500 sm:inline-flex",
                    })}
                  >
                    Đăng ký
                  </Link>
                </>
              ) : (
                <Link
                  href="/setup"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Cấu hình hệ thống
                </Link>
              )}
            </div>
          )}
        </div>
      </header>

      {profile ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="account-dialog">
            <DialogTitle className="mb-1 text-xl font-bold">Tài khoản của bạn</DialogTitle>
            <DialogDescription className="sr-only">
              Hồ sơ học tập, cài đặt, bảo mật tài khoản, quyền riêng tư và gói dịch vụ.
            </DialogDescription>

            <Link
              href="/learn/me"
              onClick={() => setOpen(false)}
              className="mb-2 flex items-center gap-3 rounded-xl border p-3.5 transition-colors hover:bg-accent"
            >
              <Avatar name={profile.display_name} src={profile.avatar_url} size="md" />
              <div className="min-w-0 flex-1">
                <strong className="flex items-center gap-2 truncate text-sm">
                  <span className="truncate">{profile.display_name}</span>
                  {planBadge ? (
                    <span className="shrink-0 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                      {planBadge}
                    </span>
                  ) : null}
                </strong>
                <span className="block truncate text-xs text-muted-foreground">
                  @{profile.username} · Hồ sơ học tập
                </span>
              </div>
            </Link>

            {row("Hồ sơ học tập", BookOpenCheck, "/learn/me")}
            {row("Chứng nhận của tôi", Award, "/learn/certificates")}
            {row("Cài đặt tài khoản", Settings, "/settings/profile")}
            {row("Bảo mật tài khoản (2FA)", ShieldCheck, "/security")}
            {row("Quyền riêng tư & Dữ liệu", LockKeyhole, "/privacy")}
            {row("Gói của tôi (Slide Pro)", Crown, "/pricing")}
            {!demo && profile.is_admin ? row("Quản trị học liệu", GraduationCap, "/admin/academy") : null}
            {!demo && profile.is_admin ? row("Trung tâm quản trị", ShieldCheck, "/admin") : null}
            {row("Hỗ trợ & Điều khoản", HelpCircle, "/policies/terms")}

            <Button
              variant="ghost"
              className="account-row mt-1 w-full justify-start text-destructive hover:text-destructive"
              onClick={async () => {
                if (demo) window.location.assign("/login");
                else {
                  const result = await logoutAction();
                  if (result) toast.error(result.error);
                }
              }}
            >
              <span className="account-icon">
                <LogOut />
              </span>
              {demo ? "Thoát bản xem thử" : "Đăng xuất"}
            </Button>

            <PolicyLinks />
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}

export function PolicyLinks() {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 py-3 text-xs text-muted-foreground">
      <Link href="/policies/terms" className="hover:underline">
        Điều khoản
      </Link>
      <Link href="/policies/privacy" className="hover:underline">
        Quyền riêng tư
      </Link>
      <Link href="/policies/community" className="hover:underline">
        Quy tắc học tập
      </Link>
      <span>saigondualuoi © 2026</span>
    </div>
  );
}
