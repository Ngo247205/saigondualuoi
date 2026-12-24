import { Compass, MessageCircle, Sparkles, Users, Video } from "lucide-react";
import Link from "next/link";
import { getSuggestedProfiles } from "@/lib/queries";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FriendActionButton } from "@/components/friends/friend-action-button";

export async function RightRail({ viewerId }: { viewerId: string }) {
  const suggestions = await getSuggestedProfiles(viewerId, 4);

  return (
    <aside className="hidden w-80 shrink-0 space-y-4 xl:block" aria-label="Thông tin bổ sung">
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
          <Link
            href="/notifications"
            className="flex flex-col gap-1 rounded-xl border p-3 transition-colors hover:bg-accent"
          >
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            Hoạt động
          </Link>
        </CardContent>
      </Card>

      <p className="px-2 text-xs leading-relaxed text-muted-foreground">
        saigondualuoi MVP · Nội dung hiển thị theo quyền riêng tư và được bảo vệ bởi RLS.
      </p>
    </aside>
  );
}
