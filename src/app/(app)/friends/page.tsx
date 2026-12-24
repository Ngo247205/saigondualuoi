import type { Metadata } from "next";
import Link from "next/link";
import { Search, UserPlus, Users, Inbox, Send } from "lucide-react";
import { FriendActionButton } from "@/components/friends/friend-action-button";
import { FriendListActions } from "@/components/friends/friend-list-actions";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { requireProfile } from "@/lib/auth";
import { getFriendList, getFriendRequests, searchProfiles } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { FriendListItem } from "@/lib/types";

export const metadata: Metadata = { title: "Bạn bè" };

type SearchParams = Promise<{ tab?: string; q?: string }>;

const tabs = [
  { key: "friends", label: "Bạn bè", icon: Users },
  { key: "requests", label: "Lời mời", icon: Inbox },
  { key: "sent", label: "Đã gửi", icon: Send },
  { key: "search", label: "Tìm kiếm", icon: Search },
] as const;

function PersonRow({
  item,
  onRequestView,
}: {
  item: FriendListItem;
  onRequestView?: "incoming" | "outgoing";
}) {
  return (
    <li className="flex items-center gap-3 py-3">
      <Link
        href={`/profile/${item.profile.username}`}
        className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar src={item.profile.avatar_url} name={item.profile.display_name} size="md" />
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
      {onRequestView === "incoming" ? (
        <FriendActionButton targetId={item.profile.id} friendship={item.friendship} />
      ) : onRequestView === "outgoing" ? (
        <FriendActionButton targetId={item.profile.id} friendship={item.friendship} />
      ) : item.friendship?.direction === "friends" ? (
        <FriendListActions
          targetId={item.profile.id}
          targetUsername={item.profile.username}
          friendshipId={item.friendship.id}
        />
      ) : (
        <FriendActionButton targetId={item.profile.id} friendship={item.friendship} />
      )}
    </li>
  );
}

export default async function FriendsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const tab = tabs.some((item) => item.key === params.tab) ? params.tab! : "friends";
  const q = (params.q ?? "").trim();
  const profile = await requireProfile();

  const [friends, requests] = await Promise.all([
    getFriendList(profile.id),
    getFriendRequests(profile.id),
  ]);

  let results: FriendListItem[] = [];
  if (tab === "search" && q) {
    results = await searchProfiles(q, profile.id);
  }

  const list =
    tab === "friends" ? friends : tab === "requests" ? requests.incoming : tab === "sent" ? requests.outgoing : results;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold">Bạn bè</h1>
        <p className="text-sm text-muted-foreground">
          Kết nối, tìm kiếm và quản lý những người bạn của bạn trên saigondualuoi.
        </p>
      </div>

      <nav
        aria-label="Bộ lọc bạn bè"
        className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border bg-card p-1"
      >
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <Link
              key={item.key}
              href={`/friends?tab=${item.key}${q && item.key === "search" ? `&q=${encodeURIComponent(q)}` : ""}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
              {item.key === "requests" && requests.incoming.length > 0 ? (
                <span className="inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {requests.incoming.length}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {tab === "search" ? (
        <form action="/friends" method="get" className="flex gap-2" role="search">
          <input type="hidden" name="tab" value="search" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Tìm theo tên hoặc username..."
            aria-label="Tìm người dùng"
            autoComplete="off"
          />
          <Button type="submit" variant="gradient">
            <Search className="h-4 w-4" aria-hidden="true" />
            Tìm
          </Button>
        </form>
      ) : null}

      <div className="rounded-2xl border bg-card px-4 shadow-sm">
        {list.length === 0 ? (
          <EmptyState
            className="my-4 border-0 bg-transparent py-10"
            icon={tab === "search" ? Search : tab === "requests" || tab === "sent" ? UserPlus : Users}
            title={
              tab === "search"
                ? q
                  ? "Không tìm thấy người dùng"
                  : "Nhập tên để tìm kiếm"
                : tab === "requests"
                  ? "Không có lời mời mới"
                  : tab === "sent"
                    ? "Chưa gửi lời mời nào"
                    : "Chưa có bạn bè"
            }
            description={
              tab === "search"
                ? q
                  ? "Thử tên khác hoặc username ngắn hơn."
                  : "Bạn có thể tìm theo tên hiển thị hoặc username."
                : tab === "friends"
                  ? "Tìm người dùng và gửi lời mời kết bạn đầu tiên."
                  : "Khi có hoạt động mới, nó sẽ xuất hiện tại đây."
            }
            action={
              tab !== "search" ? (
                <Link href="/friends?tab=search" className={buttonVariants({ variant: "outline" })}>
                  Tìm người dùng
                </Link>
              ) : null
            }
          />
        ) : (
          <ul className="divide-y">
            {list.map((item) => (
              <PersonRow
                key={item.profile.id}
                item={item}
                onRequestView={
                  tab === "requests" ? "incoming" : tab === "sent" ? "outgoing" : undefined
                }
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
