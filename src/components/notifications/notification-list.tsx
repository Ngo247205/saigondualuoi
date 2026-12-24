"use client";

import { Bell, CheckCheck, Heart, MessageCircle, Trash2, UserCheck, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import {
  deleteNotificationAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/actions/notifications";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { formatRelativeTime } from "@/lib/format";
import type { NotificationDTO, NotificationType } from "@/lib/types";
import { cn } from "@/lib/utils";

const iconByType: Record<NotificationType, typeof Bell> = {
  friend_request: UserPlus,
  friend_accepted: UserCheck,
  post_like: Heart,
  post_comment: MessageCircle,
};

type NotificationFilter = "all" | "unread" | "friends" | "social";

function textFor(notification: NotificationDTO) {
  const name = notification.actor.display_name;
  switch (notification.type) {
    case "friend_request":
      return `${name} đã gửi lời mời kết bạn.`;
    case "friend_accepted":
      return `${name} đã chấp nhận lời mời kết bạn.`;
    case "post_like":
      return `${name} đã thích bài viết của bạn.`;
    case "post_comment":
      return `${name} đã bình luận bài viết của bạn.`;
  }
}

export function NotificationList({ initialItems }: { initialItems: NotificationDTO[] }) {
  const router = useRouter();
  const [items, setItems] = React.useState(initialItems);
  const [filter, setFilter] = React.useState<NotificationFilter>("all");
  const [pending, startTransition] = React.useTransition();
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const unreadCount = items.filter((item) => !item.read_at).length;

  const filteredItems = React.useMemo(() => {
    switch (filter) {
      case "unread":
        return items.filter((item) => !item.read_at);
      case "friends":
        return items.filter((item) => item.type === "friend_request" || item.type === "friend_accepted");
      case "social":
        return items.filter((item) => item.type === "post_like" || item.type === "post_comment");
      default:
        return items;
    }
  }, [items, filter]);

  const open = (notification: NotificationDTO) => {
    startTransition(async () => {
      try {
        if (!notification.read_at) {
          await markNotificationReadAction(notification.id);
          setItems((current) =>
            current.map((item) =>
              item.id === notification.id
                ? { ...item, read_at: new Date().toISOString() }
                : item,
            ),
          );
        }
      } catch {
        toast.error("Không thể cập nhật trạng thái thông báo.");
      }
      if (notification.type === "friend_request") {
        router.push("/friends?tab=requests");
      } else if (notification.type === "friend_accepted") {
        router.push("/friends");
      } else if (notification.post_id) {
        router.push(`/posts/${notification.post_id}#comments`);
      }
    });
  };

  const markAll = () => {
    startTransition(async () => {
      try {
        const result = await markAllNotificationsReadAction();
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        setItems((current) =>
          current.map((item) => ({ ...item, read_at: item.read_at ?? new Date().toISOString() })),
        );
        toast.success(result.message ?? "Đã đánh dấu tất cả là đã đọc.");
      } catch {
        toast.error("Không thể cập nhật thông báo do lỗi kết nối.");
      }
    });
  };

  const removeNotification = (notificationId: string) => {
    setDeletingId(notificationId);
    startTransition(async () => {
      try {
        const result = await deleteNotificationAction(notificationId);
        if (!result.ok) {
          toast.error(result.error);
        } else {
          setItems((current) => current.filter((item) => item.id !== notificationId));
          toast.success(result.message ?? "Đã xóa thông báo.");
        }
      } catch {
        toast.error("Không thể xóa thông báo do lỗi kết nối.");
      } finally {
        setDeletingId(null);
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Thông báo</h1>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} thông báo chưa đọc` : "Bạn đã xem hết thông báo."}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={markAll}
          disabled={pending || unreadCount === 0}
        >
          {pending ? <Spinner /> : <CheckCheck className="h-4 w-4" aria-hidden="true" />}
          Đánh dấu tất cả đã đọc
        </Button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc thông báo">
        {(
          [
            ["all", `Tất cả (${items.length})`],
            ["unread", `Chưa đọc (${unreadCount})`],
            ["friends", "Kết bạn"],
            ["social", "Tương tác bài viết"],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={filter === value ? "default" : "outline"}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm" aria-label="Danh sách thông báo">
        {filteredItems.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="Chưa có thông báo phù hợp"
            description="Hoạt động kết bạn, lượt thích và bình luận sẽ xuất hiện tại đây."
            className="m-4 border-0 bg-transparent"
          />
        ) : (
          <ul className="divide-y">
            {filteredItems.map((notification) => {
              const Icon = iconByType[notification.type];
              const unread = !notification.read_at;
              return (
                <li key={notification.id} className={cn("flex items-center gap-2 pr-3", unread && "bg-primary/5")}>
                  <button
                    type="button"
                    onClick={() => open(notification)}
                    disabled={pending}
                    className="flex min-w-0 flex-1 items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:opacity-70"
                  >
                    <span className="relative">
                      <Avatar
                        src={notification.actor.avatar_url}
                        name={notification.actor.display_name}
                        size="md"
                      />
                      <span className="absolute -bottom-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-background ring-1 ring-border">
                        <Icon className="h-3 w-3 text-primary" aria-hidden="true" />
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm leading-snug">{textFor(notification)}</span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">
                        {formatRelativeTime(notification.created_at)}
                      </span>
                    </span>
                    {unread ? (
                      <span
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary"
                        aria-label="Chưa đọc"
                      />
                    ) : null}
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="iconSm"
                    aria-label="Xóa thông báo"
                    disabled={deletingId === notification.id}
                    onClick={() => removeNotification(notification.id)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="text-xs text-muted-foreground">
        Thông báo không được tạo cho tương tác của chính bạn và được chống trùng ở database.
      </p>
    </div>
  );
}
