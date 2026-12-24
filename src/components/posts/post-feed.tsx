"use client";

import { Loader2, PenLine } from "lucide-react";
import * as React from "react";
import { loadMoreFeedAction } from "@/app/actions/posts";
import { PostCard } from "@/components/posts/post-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { PostDTO } from "@/lib/types";

export function PostFeed({
  initialPosts,
  initialCursor,
  currentUserId,
  authorId,
  savedView = false,
}: {
  initialPosts: PostDTO[];
  initialCursor: string | null;
  currentUserId: string | null;
  authorId?: string;
  savedView?: boolean;
}) {
  const [posts, setPosts] = React.useState(initialPosts);
  const [cursor, setCursor] = React.useState(initialCursor);
  const [loading, setLoading] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const created = (event: Event) => {
      const detail = (event as CustomEvent<PostDTO>).detail;
      if (!detail) return;
      setPosts((current) => {
        if (current.some((post) => post.id === detail.id)) return current;
        return [detail, ...current];
      });
    };
    const deleted = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string }>).detail;
      if (detail?.id) setPosts((current) => current.filter((post) => post.id !== detail.id));
    };
    const bookmarkChanged = (event: Event) => {
      if (!savedView) return;
      const detail = (event as CustomEvent<{ postId: string; bookmarked: boolean }>).detail;
      if (detail && !detail.bookmarked) {
        setPosts((current) => current.filter((post) => post.id !== detail.postId));
      }
    };

    window.addEventListener("vibe:post-created", created);
    window.addEventListener("vibe:post-deleted", deleted);
    window.addEventListener("vibe:bookmark-changed", bookmarkChanged);
    return () => {
      window.removeEventListener("vibe:post-created", created);
      window.removeEventListener("vibe:post-deleted", deleted);
      window.removeEventListener("vibe:bookmark-changed", bookmarkChanged);
    };
  }, [savedView]);

  const loadMore = React.useCallback(async () => {
    if (loading || !cursor) return;
    setLoading(true);
    const result = await loadMoreFeedAction(cursor, authorId ? { authorId } : {});
    setPosts((current) => {
      const existing = new Set(current.map((post) => post.id));
      return [...current, ...result.posts.filter((post) => !existing.has(post.id))];
    });
    setCursor(result.nextCursor);
    setLoading(false);
  }, [authorId, cursor, loading]);

  React.useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !cursor) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, loadMore]);

  return (
    <div className="space-y-3">
      {posts.length === 0 ? (
        <EmptyState
          icon={PenLine}
          title="Chưa có bài viết nào"
          description={
            authorId
              ? "Người dùng này chưa có bài viết bạn có thể xem."
              : "Hãy đăng bài đầu tiên hoặc kết bạn để xem nhiều nội dung hơn."
          }
        />
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} currentUserId={currentUserId} />)
      )}

      {loading ? (
        <div className="space-y-3" aria-label="Đang tải thêm bài viết">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : null}

      <div ref={sentinelRef} aria-hidden="true" className="h-1" />

      {cursor ? (
        <div className="flex justify-center py-2">
          <Button variant="outline" onClick={() => void loadMore()} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {loading ? "Đang tải..." : "Tải thêm bài viết"}
          </Button>
        </div>
      ) : posts.length > 0 ? (
        <p className="py-3 text-center text-xs text-muted-foreground">Bạn đã xem hết bảng tin.</p>
      ) : null}
    </div>
  );
}
