import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, MessagesSquare, UsersRound } from "lucide-react";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { NewGroupDialog } from "@/components/messages/new-group-dialog";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getConversations, getFriendList } from "@/lib/queries";
import { formatRelativeTime } from "@/lib/format";
import { getProfileByUsername } from "@/lib/queries";

export const metadata: Metadata = { title: "Tin nhắn" };

type SearchParams = Promise<{ to?: string }>;

export default async function MessagesPage({ searchParams }: { searchParams: SearchParams }) {
  const profile = await requireProfile();
  const params = await searchParams;

  if (params.to) {
    const target = await getProfileByUsername(params.to);
    if (target && target.id !== profile.id) {
      const supabase = await createClient();
      const { data } = await supabase.rpc("get_or_create_direct_conversation", {
        p_other: target.id,
      });
      if (data) redirect(`/messages/${data as string}`);
    }
  }

  const [conversations, friends] = await Promise.all([
    getConversations(),
    getFriendList(profile.id),
  ]);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Tin nhắn</h1>
          <p className="text-sm text-muted-foreground">
            Trò chuyện cá nhân và nhóm, cập nhật tức thời.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/friends" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Bạn bè
          </Link>
          <NewGroupDialog friends={friends.map((item) => item.profile)} />
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm" aria-label="Danh sách cuộc trò chuyện">
        {conversations.length === 0 ? (
          <EmptyState
            icon={MessagesSquare}
            title="Chưa có cuộc trò chuyện"
            description="Mở trang cá nhân của một người bạn và nhấn Nhắn tin, hoặc tạo nhóm mới."
            action={
              <Link href="/friends" className={buttonVariants({ variant: "outline" })}>
                Tìm bạn bè
              </Link>
            }
            className="m-4 border-0 bg-transparent"
          />
        ) : (
          <ul className="divide-y">
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <Link
                  href={`/messages/${conversation.id}`}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  {conversation.other_user ? (
                    <Avatar
                      src={conversation.other_user.avatar_url}
                      name={conversation.other_user.display_name}
                      size="md"
                    />
                  ) : (
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <UsersRound className="h-5 w-5" aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold">{conversation.title}</p>
                      {conversation.last_message_at ? (
                        <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">
                          {formatRelativeTime(conversation.last_message_at)}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs text-muted-foreground">
                        {conversation.last_message ?? "Chưa có tin nhắn. Hãy bắt đầu!"}
                      </p>
                      {conversation.unread_count > 0 ? (
                        <span className="ml-auto inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                          {conversation.unread_count > 99 ? "99+" : conversation.unread_count}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Tin nhắn được bảo vệ theo thành viên cuộc trò chuyện ở database và storage.
      </p>
    </div>
  );
}
