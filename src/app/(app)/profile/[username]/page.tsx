import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { PostComposer } from "@/components/posts/post-composer";
import { PostFeed } from "@/components/posts/post-feed";
import { ProfileActions } from "@/components/profile/profile-actions";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth";
import { fetchPosts, getProfilePageData } from "@/lib/queries";
import { formatRelativeTime } from "@/lib/format";

type Params = Promise<{ username: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function ProfilePage({ params }: { params: Params }) {
  const { username } = await params;
  const viewer = await getCurrentProfile();
  const data = await getProfilePageData(username, viewer?.id ?? null);
  if (!data) notFound();

  const { profile, friendship, blocked_by_me, has_blocked_me } = data;
  const isSelf = Boolean(viewer && profile.id === viewer.id);
  const { posts, nextCursor } = await fetchPosts({ authorId: profile.id, limit: 8 });

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Về bảng tin
      </Link>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="relative h-36 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 sm:h-44">
          {profile.cover_url ? (
            <img
              src={profile.cover_url}
              alt={`Ảnh bìa của ${profile.display_name}`}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>
        <div className="px-4 pb-4">
          <div className="-mt-9 flex flex-wrap items-end justify-between gap-3">
            <Avatar
              src={profile.avatar_url}
              name={profile.display_name}
              size="xl"
              ring
              className="border-4 border-card"
            />
            {viewer ? (
              <ProfileActions
                targetId={profile.id}
                targetUsername={profile.username}
                isSelf={isSelf}
                friendship={friendship}
                blockedByMe={blocked_by_me}
                hasBlockedMe={has_blocked_me}
              />
            ) : (
              <Link
                href={`/login?next=${encodeURIComponent(`/profile/${profile.username}`)}`}
                className={buttonVariants({ variant: "gradient", size: "sm" })}
              >
                Đăng nhập để kết bạn
              </Link>
            )}
          </div>

          <div className="mt-3 space-y-1">
            <h1 className="text-xl font-bold">{profile.display_name}</h1>
            <p className="text-sm text-muted-foreground">@{profile.username}</p>
            {profile.bio ? (
              <p className="whitespace-pre-wrap break-words pt-1 text-sm">{profile.bio}</p>
            ) : (
              <p className="pt-1 text-sm text-muted-foreground">Chưa có giới thiệu.</p>
            )}
            <p className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Tham gia {formatRelativeTime(profile.created_at)}
            </p>
          </div>

          {blocked_by_me ? (
            <p className="mt-3 rounded-xl border border-dashed bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              Bạn đã chặn người dùng này. Bỏ chặn để nhắn tin và tương tác trở lại.
            </p>
          ) : null}
          {has_blocked_me ? (
            <p className="mt-3 rounded-xl border border-dashed bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              Bạn không thể xem đầy đủ nội dung hoặc tương tác với người dùng này.
            </p>
          ) : null}
        </div>
      </section>

      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Bài viết</h2>
        <span className="text-xs text-muted-foreground">{profile.display_name}</span>
      </div>

      {isSelf && viewer ? <PostComposer profile={viewer} /> : null}

      <PostFeed
        initialPosts={posts}
        initialCursor={nextCursor}
        currentUserId={viewer?.id ?? null}
        authorId={profile.id}
      />
    </div>
  );
}
