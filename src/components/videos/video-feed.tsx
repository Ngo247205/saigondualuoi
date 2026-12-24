"use client";

import {
  Bookmark,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { toggleBookmarkAction, toggleLikeAction } from "@/app/actions/posts";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { VideoUploadDialog } from "@/components/videos/video-upload-dialog";
import { formatRelativeTime } from "@/lib/format";
import type { PostDTO } from "@/lib/types";
import { cn } from "@/lib/utils";
import { loadMoreFeedAction } from "@/app/actions/posts";
import { Video as VideoIcon } from "lucide-react";

function shouldAvoidAutoplay(): boolean {
  if (typeof window === "undefined") return false;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return reducedMotion || Boolean(conn?.saveData);
}

function VideoSlide({
  post,
  isActive,
  avoidAutoplay,
  muted,
  onToggleMute,
  isAuthenticated,
}: {
  post: PostDTO;
  isActive: boolean;
  avoidAutoplay: boolean;
  muted: boolean;
  onToggleMute: () => void;
  isAuthenticated: boolean;
}) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [liked, setLiked] = React.useState(post.liked_by_me);
  const [likeCount, setLikeCount] = React.useState(post.like_count);
  const [bookmarked, setBookmarked] = React.useState(post.bookmarked_by_me);
  const [likePending, startLike] = React.useTransition();
  const [bookmarkPending, startBookmark] = React.useTransition();
  const media = post.media.find((item) => item.type === "video");

  React.useEffect(() => {
    setLiked(post.liked_by_me);
    setLikeCount(post.like_count);
    setBookmarked(post.bookmarked_by_me);
  }, [post]);

  React.useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive && !avoidAutoplay && document.visibilityState === "visible") {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        video.pause();
      } else if (isActive && !avoidAutoplay) {
        video.play().catch(() => setPlaying(false));
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      video.pause();
    };
  }, [isActive, avoidAutoplay]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => undefined);
    else video.pause();
  };

  const like = () => {
    if (!isAuthenticated) {
      toast.info("Đăng nhập để thả cảm xúc cho video.");
      window.location.assign("/login?next=/videos");
      return;
    }
    if (likePending) return;
    const next = !liked;
    setLiked(next);
    setLikeCount((count) => Math.max(0, count + (next ? 1 : -1)));
    startLike(async () => {
      const result = await toggleLikeAction(post.id);
      if (!result.ok) {
        setLiked(!next);
        setLikeCount((count) => Math.max(0, count + (next ? -1 : 1)));
        toast.error(result.error);
      } else if (result.data) {
        setLiked(result.data.liked);
        setLikeCount(result.data.count);
      }
    });
  };

  const bookmark = () => {
    if (!isAuthenticated) {
      toast.info("Đăng nhập để lưu video yêu thích.");
      window.location.assign("/login?next=/videos");
      return;
    }
    if (bookmarkPending) return;
    startBookmark(async () => {
      const result = await toggleBookmarkAction(post.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setBookmarked(result.data?.bookmarked ?? false);
      toast.success(result.data?.bookmarked ? "Đã lưu video." : "Đã bỏ lưu video.");
    });
  };

  const share = async () => {
    const url = `${window.location.origin}/posts/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Đã sao chép liên kết video.");
    } catch {
      window.prompt("Sao chép liên kết video:", url);
    }
  };

  return (
    <section
      className="snap-item relative h-full w-full overflow-hidden bg-black"
      aria-label={`Video của ${post.author.display_name}`}
    >
      {media?.url ? (
        <video
          ref={videoRef}
          src={media.url}
          loop
          muted={muted}
          playsInline
          preload="metadata"
          onClick={togglePlay}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="h-full w-full object-contain"
          aria-label={`Video: ${post.content || "Video ngắn"}`}
        />
      ) : (
        <div className="flex h-full items-center justify-center px-6 text-center text-sm text-white/80">
          Video không khả dụng hoặc bạn không có quyền xem.
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/40"
      />

      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-3">
        <div>
          <p className="text-sm font-bold text-white">Video ngắn</p>
          <p className="text-[11px] text-white/70">Mới nhất trước · vuốt để chuyển</p>
        </div>
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <VideoUploadDialog />
          ) : (
            <Link
              href="/login?next=/videos"
              className="inline-flex h-9 items-center rounded-full bg-white/15 px-3 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
            >
              Đăng nhập để đăng
            </Link>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"}
            aria-pressed={!muted}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {!playing && media?.url ? (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Phát video"
          className="absolute left-1/2 top-1/2 z-20 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Play className="h-7 w-7 fill-current" aria-hidden="true" />
        </button>
      ) : null}

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-4 pb-6">
        <div className="min-w-0 flex-1 text-white">
          <Link
            href={`/profile/${post.author.username}`}
            className="inline-flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Avatar src={post.author.avatar_url} name={post.author.display_name} size="sm" ring />
            <span className="text-sm font-semibold">@{post.author.username}</span>
          </Link>
          {post.content ? (
            <p className="mt-2 line-clamp-3 max-w-md whitespace-pre-wrap break-words text-sm text-white/95">
              {post.content}
            </p>
          ) : null}
          <p className="mt-1 text-[11px] text-white/60">
            {formatRelativeTime(post.created_at)} · {post.visibility === "public" ? "Công khai" : post.visibility === "friends" ? "Bạn bè" : "Chỉ mình tôi"}
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={like}
            disabled={likePending}
            aria-pressed={liked}
            aria-label={liked ? "Bỏ thích video" : "Thích video"}
            className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur">
              {likePending ? (
                <Spinner className="text-white" />
              ) : (
                <Heart className={cn("h-5 w-5", liked && "fill-rose-500 text-rose-500")} aria-hidden="true" />
              )}
            </span>
            <span className="text-[10px] font-medium">{likeCount}</span>
          </button>

          <Link
            href={`/posts/${post.id}#comments`}
            aria-label="Bình luận video"
            className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[10px] font-medium">{post.comment_count}</span>
          </Link>

          <button
            type="button"
            onClick={bookmark}
            disabled={bookmarkPending}
            aria-pressed={bookmarked}
            aria-label={bookmarked ? "Bỏ lưu video" : "Lưu video"}
            className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur">
              <Bookmark className={cn("h-5 w-5", bookmarked && "fill-current text-cyan-300")} aria-hidden="true" />
            </span>
            <span className="text-[10px] font-medium">Lưu</span>
          </button>

          <button
            type="button"
            onClick={() => void share()}
            aria-label="Chia sẻ video"
            className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur">
              <Share2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[10px] font-medium">Chia sẻ</span>
          </button>

          <button
            type="button"
            onClick={togglePlay}
            disabled={!media?.url}
            aria-label={playing ? "Tạm dừng video" : "Phát video"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-40"
          >
            {playing ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export function VideoFeed({
  initialPosts,
  initialCursor,
  isAuthenticated = true,
}: {
  initialPosts: PostDTO[];
  initialCursor: string | null;
  isAuthenticated?: boolean;
}) {
  const [posts, setPosts] = React.useState(initialPosts);
  const [cursor, setCursor] = React.useState(initialCursor);
  const [muted, setMuted] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [activePostId, setActivePostId] = React.useState<string | null>(initialPosts[0]?.id ?? null);
  const [avoidAutoplay, setAvoidAutoplay] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const slideRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());

  React.useEffect(() => {
    setAvoidAutoplay(shouldAvoidAutoplay());
  }, []);

  // Coordinate a single active video slide inside the scroll container
  React.useEffect(() => {
    const root = scrollRef.current;
    if (!root || posts.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestId: string | null = null;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6 && entry.intersectionRatio > bestRatio) {
            const id = (entry.target as HTMLElement).dataset.postId ?? null;
            if (id) {
              bestId = id;
              bestRatio = entry.intersectionRatio;
            }
          }
        }
        if (bestId) setActivePostId(bestId);
      },
      { root, threshold: [0.6, 0.85] },
    );

    for (const node of slideRefs.current.values()) {
      observer.observe(node);
    }
    return () => observer.disconnect();
  }, [posts]);

  React.useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<PostDTO>).detail;
      if (!detail) return;
      if (!detail.media.some((item) => item.type === "video")) return;
      setPosts((current) => [detail, ...current.filter((item) => item.id !== detail.id)]);
      setActivePostId(detail.id);
      scrollRef.current?.scrollTo({ top: 0 });
    };
    window.addEventListener("vibe:post-created", handler);
    return () => window.removeEventListener("vibe:post-created", handler);
  }, []);

  const loadMore = React.useCallback(async () => {
    if (loading || !cursor) return;
    setLoading(true);
    const result = await loadMoreFeedAction(cursor, { onlyVideos: true });
    setPosts((current) => {
      const ids = new Set(current.map((post) => post.id));
      return [...current, ...result.posts.filter((post) => !ids.has(post.id))];
    });
    setCursor(result.nextCursor);
    setLoading(false);
  }, [cursor, loading]);

  React.useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !cursor) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { root: scrollRef.current, rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, loadMore]);

  if (posts.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-card p-4">
        <EmptyState
          icon={VideoIcon}
          title="Chưa có video nào"
          description="Hãy đăng video đầu tiên. Video công khai của bạn bè cũng sẽ xuất hiện tại đây."
          className="border-0 bg-transparent"
        />
        <div className="text-[color:var(--foreground)] [&_button]:bg-primary [&_button]:text-primary-foreground">
          {isAuthenticated ? (
            <VideoUploadDialog />
          ) : (
            <Link href="/login?next=/videos" className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">
              Đăng nhập để đăng video đầu tiên
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label="Bảng video dọc, dùng phím mũi tên để di chuyển"
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          const container = scrollRef.current;
          if (!container) return;
          event.preventDefault();
          const delta = event.key === "ArrowDown" ? container.clientHeight : -container.clientHeight;
          container.scrollBy({ top: delta, behavior: avoidAutoplay ? "auto" : "smooth" });
        }}
        className="no-scrollbar snap-feed h-full overflow-y-auto overscroll-contain focus-visible:outline-none"
      >
        {posts.map((post) => (
          <div
            key={post.id}
            data-post-id={post.id}
            ref={(el) => {
              if (el) slideRefs.current.set(post.id, el);
              else slideRefs.current.delete(post.id);
            }}
            className="h-full w-full snap-start"
          >
            <VideoSlide
              post={post}
              isActive={activePostId === post.id}
              avoidAutoplay={avoidAutoplay}
              muted={muted}
              onToggleMute={() => setMuted((value) => !value)}
              isAuthenticated={isAuthenticated}
            />
          </div>
        ))}

        <div
          ref={sentinelRef}
          className="flex h-24 snap-start items-center justify-center bg-black text-white"
        >
          {loading ? (
            <Spinner className="text-white" />
          ) : cursor ? (
            <Button variant="secondary" size="sm" onClick={() => void loadMore()}>
              Tải thêm video
            </Button>
          ) : (
            <span className="text-xs text-white/60">Bạn đã xem hết video mới nhất.</span>
          )}
        </div>
      </div>
    </div>
  );
}
