import { TOTAL_TEMPLATE_COUNT } from "@/lib/studio-plans";
import { Compass, Crown, LogIn, MessageCircle, Presentation, Sparkles, Users, Video } from "lucide-react";
import Link from "next/link";
import { getSuggestedProfiles } from "@/lib/queries";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FriendActionButton } from "@/components/friends/friend-action-button";

export async function RightRail({ viewerId }: { viewerId: string | null }) {
  const suggestions = viewerId ? await getSuggestedProfiles(viewerId, 4) : [];

  return (
    <aside className="hidden w-80 shrink-0 space-y-4 xl:block" aria-label="Thông tin bổ sung">
      <Card className="border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-card to-cyan-500/5">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Crown className="h-4 w-4 text-amber-500" aria-hidden="true" />
            Studio Slide Pro
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-sm">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Mở khóa {TOTAL_TEMPLATE_COUNT} mẫu PowerPoint và Word, chỉnh sửa và lưu bản trình bày
            đồng bộ đa thiết bị.
          </p>
          <div className="flex gap-2">
            <Link href="/studio" className={buttonVariants({ variant: "outline", size: "sm", className: "flex-1" })}>
              <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
              Mở Studio
            </Link>
            <Link href="/pricing" className={buttonVariants({ variant: "gradient", size: "sm", className: "flex-1" })}>
              Xem gói Pro
            </Link>
          </div>
        </CardContent>
      </Card>

      {viewerId ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
              Gợi ý kết bạn
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {suggestions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Chưa có gợi ý mới. Hãy tìm bạn bè bằng tên hoặc username.
              </p>
            ) : (
              suggestions.map((item) => (
                <div key={item.profile.id} className="flex items-center gap-2.5">
                  <Link
                    href={`/profile/${item.profile.username}`}
                    className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar src={item.profile.avatar_url} name={item.profile.display_name} size="sm" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/profile/${item.profile.username}`}
                      className="block truncate text-sm font-semibold hover:underline"
                    >
                      {item.profile.display_name}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">@{item.profile.username}</p>
                  </div>
                  <FriendActionButton targetId={item.profile.id} friendship={item.friendship} />
                </div>
              ))
            )}
            <Link
              href="/friends?tab=search"
              className="block pt-1 text-xs font-semibold text-primary hover:underline"
            >
              Tìm thêm người dùng
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <LogIn className="h-4 w-4 text-primary" aria-hidden="true" />
              Tài khoản saigondualuoi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Đăng nhập bằng Email hoặc GitHub để đăng bài, kết bạn, nhắn tin realtime và lưu tài
              liệu Studio lên đám mây.
            </p>
            <Link href="/login?next=/feed" className={buttonVariants({ variant: "default", size: "sm", className: "w-full" })}>
              Đăng nhập ngay
            </Link>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
            Khám phá saigondualuoi
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2 text-sm">
          <Link
            href="/videos"
            className="flex flex-col gap-1 rounded-xl border p-3 transition-colors hover:bg-accent"
          >
            <Video className="h-4 w-4 text-primary" aria-hidden="true" />
            Video ngắn
          </Link>
          <Link
            href="/studio"
            className="flex flex-col gap-1 rounded-xl border p-3 transition-colors hover:bg-accent"
          >
            <Presentation className="h-4 w-4 text-primary" aria-hidden="true" />
            Tạo Slide
          </Link>
          <Link
            href="/messages"
            className="flex flex-col gap-1 rounded-xl border p-3 transition-colors hover:bg-accent"
          >
            <MessageCircle className="h-4 w-4 text-primary" aria-hidden="true" />
            Tin nhắn
          </Link>
          <Link
            href="/friends"
            className="flex flex-col gap-1 rounded-xl border p-3 transition-colors hover:bg-accent"
          >
            <Users className="h-4 w-4 text-primary" aria-hidden="true" />
            Bạn bè
          </Link>
        </CardContent>
      </Card>

      <p className="px-2 text-xs leading-relaxed text-muted-foreground">
        saigondualuoi · Nội dung công khai xem tự do, dữ liệu riêng tư được bảo vệ bằng RLS.
      </p>
    </aside>
  );
}
