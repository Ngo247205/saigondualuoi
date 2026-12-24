"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Bell,
  MessageCircle,
  Grid3X3,
  Search,
  ChevronRight,
  ArrowLeft,
  Settings,
  Globe2,
  LockKeyhole,
  ShieldCheck,
  ListChecks,
  SlidersHorizontal,
  HelpCircle,
  LogOut,
  Moon,
  Home,
  Video,
  Gamepad2,
  Music2,
  Presentation,
  Crown,
  LogIn,
  Sliders,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { logoutAction } from "@/app/actions/auth";
import type { Profile } from "@/lib/types";

export function SocialHeader({
  profile,
  demo,
  active,
  planBadge,
}: {
  profile: Profile | null;
  demo: boolean;
  active: string;
  planBadge?: string | null;
}) {
  const [open, setOpen] = React.useState(false);
  const [panel, setPanel] = React.useState("root");
  const [search, setSearch] = React.useState("");
  const router = useRouter();
  const href = (path: string) => (demo ? `/demo${path}` : path);

  const row = (label: string, Icon: typeof Settings, target?: string, subpanel?: string) =>
    target ? (
      <Link key={label} href={target} onClick={() => setOpen(false)} className="account-row">
        <span className="account-icon">
          <Icon />
        </span>
        <span>{label}</span>
        <ChevronRight className="ml-auto h-5 w-5 opacity-50" />
      </Link>
    ) : (
      <button
        key={label}
        className="account-row w-full"
        onClick={() => setPanel(subpanel ?? "settings")}
      >
        <span className="account-icon">
          <Icon />
        </span>
        <span>{label}</span>
        <ChevronRight className="ml-auto h-5 w-5 opacity-50" />
      </button>
    );

  const titles: Record<string, string> = {
    root: "Tài khoản của bạn",
    settings: "Cài đặt và quyền riêng tư",
    language: "Ngôn ngữ",
    review: "Kiểm tra quyền riêng tư",
    help: "Trợ giúp và điều khoản",
    appearance: "Màn hình và giao diện",
    content: "Tùy chọn về nội dung",
  };

  return (
    <>
      <header className="social-header">
        <div className="flex min-w-0 items-center gap-4">
          <Link href={href("/feed")} aria-label="saigondualuoi — bảng tin">
            <Brand />
          </Link>
          <form
            className="social-search hidden lg:flex"
            onSubmit={(event) => {
              event.preventDefault();
              router.push(href(`/friends?tab=search&q=${encodeURIComponent(search)}`));
            }}
          >
            <Search className="h-5 w-5" />
            <input
              aria-label="Tìm kiếm trên saigondualuoi"
              placeholder="Tìm kiếm trên saigondualuoi"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </form>
        </div>

        <nav aria-label="Điều hướng trên cùng" className="hidden h-full items-center gap-2 md:flex">
          {[
            ["/feed", Home, "Bảng tin"],
            ["/videos", Video, "Thước phim"],
            ["/studio", Presentation, "Tạo slide & Word"],
            ["/producer", Sliders, "Producer & FL MIDI"],
            ["/pricing", Crown, "Gói Slide Pro"],
            ["/games", Gamepad2, "Chơi game"],
          ].map(([path, Icon, label]) => {
            const Glyph = Icon as typeof Home;
            const target = path === "/pricing" || path === "/producer" ? String(path) : href(String(path));
            return (
              <Link
                key={String(path)}
                title={String(label)}
                aria-label={String(label)}
                aria-current={active === path ? "page" : undefined}
                href={target}
                className={`top-nav-item ${active === path ? "active" : ""}`}
              >
                <Glyph className="h-6 w-6" />
              </Link>
            );
          })}
        </nav>

        {profile ? (
          <div className="flex items-center gap-2">
            {!demo && (
              <Link
                href="/pricing"
                className="hidden items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-500/20 dark:text-violet-300 xl:inline-flex"
              >
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                {planBadge ? planBadge : "Nâng cấp Pro"}
              </Link>
            )}
            <button
              className="round-action hidden sm:flex"
              aria-label="Mở menu ứng dụng"
              onClick={() => {
                setPanel("root");
                setOpen(true);
              }}
            >
              <Grid3X3 />
            </button>
            <Link className="round-action" href={href("/messages")} aria-label="Mở tin nhắn">
              <MessageCircle />
            </Link>
            <Link className="round-action" href={href("/notifications")} aria-label="Mở thông báo">
              <Bell />
            </Link>
            <button
              className="relative rounded-full ring-offset-background focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Mở menu tài khoản"
              onClick={() => {
                setPanel("root");
                setOpen(true);
              }}
            >
              <Avatar name={profile.display_name} src={profile.avatar_url} />
              <span className="absolute -bottom-1 -right-1 rounded-full border-2 border-card bg-muted p-0.5">
                <ChevronRight className="h-3 w-3 rotate-90" />
              </span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/pricing"
              className="hidden items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-500/20 dark:text-violet-300 sm:inline-flex"
            >
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              Slide Pro
            </Link>
            <Link
              href={`/login?next=${encodeURIComponent(active || "/feed")}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Đăng nhập
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ variant: "gradient", size: "sm", className: "hidden sm:inline-flex" })}
            >
              Đăng ký
            </Link>
          </div>
        )}
      </header>

      {profile ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="account-dialog">
            <DialogTitle className="mb-1 flex items-center gap-3 text-2xl font-bold">
              {panel !== "root" && (
                <button
                  aria-label="Quay lại menu tài khoản"
                  onClick={() => setPanel("root")}
                  className="round-action"
                >
                  <ArrowLeft />
                </button>
              )}
              {titles[panel]}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Quản lý hồ sơ, cài đặt, quyền riêng tư và thông tin saigondualuoi.
            </DialogDescription>
            {panel === "root" && (
              <>
                <Link
                  href={href(`/profile/${profile.username}`)}
                  onClick={() => setOpen(false)}
                  className="mb-3 flex items-center gap-3 rounded-xl border p-4"
                >
                  <Avatar name={profile.display_name} src={profile.avatar_url} size="lg" />
                  <div>
                    <strong className="flex items-center gap-2">
                      {profile.display_name}
                      {planBadge ? (
                        <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-600 dark:text-violet-300">
                          {planBadge}
                        </span>
                      ) : null}
                    </strong>
                    <span className="text-sm text-muted-foreground">Xem trang cá nhân của bạn</span>
                  </div>
                </Link>
                {!demo && row("Gói Slide Pro & Nâng hạng", Crown, "/pricing")}
                {!demo && profile.is_admin && row("Trung tâm quản trị", ShieldCheck, "/admin")}
                {row("Cài đặt và quyền riêng tư", Settings, undefined, "settings")}
                {row("Trợ giúp và điều khoản", HelpCircle, undefined, "help")}
                {row("Màn hình và giao diện", Moon, undefined, "appearance")}
                {row("Âm nhạc", Music2, href("/music"))}
                {row("Chơi game", Gamepad2, href("/games"))}
                <Button
                  variant="ghost"
                  className="account-row w-full justify-start"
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
              </>
            )}
            {panel === "settings" && (
              <>
                {row("Cài đặt", Settings, href("/privacy"))}
                {row("Mật khẩu và bảo mật", ShieldCheck, href("/security"))}
                {row("Ngôn ngữ", Globe2, undefined, "language")}
                {row("Kiểm tra quyền riêng tư", LockKeyhole, undefined, "review")}
                {row("Trung tâm quyền riêng tư", ShieldCheck, href("/privacy"))}
                {row("Nhật ký hoạt động", ListChecks, href(demo ? "/activity" : `/profile/${profile.username}`))}
                {row("Tùy chọn về nội dung", SlidersHorizontal, undefined, "content")}
              </>
            )}
            {panel === "language" && (
              <div className="space-y-4 p-3">
                <p className="text-sm text-muted-foreground">Ngôn ngữ hiển thị của ứng dụng</p>
                <label className="account-row">
                  <input type="radio" checked readOnly name="language" />
                  Tiếng Việt
                </label>
                <p className="text-xs text-muted-foreground">Các ngôn ngữ khác sẽ được bổ sung sau.</p>
              </div>
            )}
            {panel === "review" && (
              <div className="space-y-4 p-2">
                <p className="text-sm text-muted-foreground">
                  Dành một phút kiểm tra cách bạn chia sẻ và kết nối.
                </p>
                {row("Ai có thể xem bài viết mới?", Globe2, href("/privacy"))}
                {row("Ai có thể nhắn tin cho bạn?", MessageCircle, href("/privacy"))}
                {row("Thông tin trên hồ sơ của bạn", Settings, href("/settings/profile"))}
              </div>
            )}
            {panel === "content" && (
              <>
                {row("Quản lý bài viết đã lưu", ListChecks, href("/saved"))}
                {row("Đối tượng của bài viết mới", Globe2, href("/privacy"))}
                <p className="p-3 text-sm text-muted-foreground">
                  Bảng tin hiện sắp xếp theo bài mới nhất. Bạn có thể báo cáo nội dung không phù hợp từ menu của bài viết trong phiên bản kết nối.
                </p>
              </>
            )}
            {panel === "help" && (
              <>
                <p className="p-3 text-sm text-muted-foreground">
                  Tìm hiểu cách saigondualuoi hoạt động, quy tắc giao lưu và cách quản lý thông tin của bạn.
                </p>
                {row("Điều khoản sử dụng", ListChecks, "/policies/terms")}
                {row("Chính sách quyền riêng tư", ShieldCheck, "/policies/privacy")}
                {row("Tiêu chuẩn cộng đồng", HelpCircle, "/policies/community")}
              </>
            )}
            {panel === "appearance" && (
              <div className="flex items-center justify-between rounded-xl border p-4">
                <span>Chuyển giao diện sáng / tối</span>
                <ThemeToggle />
              </div>
            )}
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}

export function PolicyLinks() {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 py-4 text-xs text-muted-foreground">
      <Link href="/policies/terms">Điều khoản</Link>
      <Link href="/policies/privacy">Quyền riêng tư</Link>
      <Link href="/policies/community">Tiêu chuẩn cộng đồng</Link>
      <span>saigondualuoi © 2026</span>
    </div>
  );
}
