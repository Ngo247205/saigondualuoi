"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  Copy,
  Globe2,
  Heart,
  Lock,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Share2,
  ShieldAlert,
  Trash2,
  Users,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import {
  deletePostAction,
  toggleBookmarkAction,
  toggleLikeAction,
  updatePostAction,
} from "@/app/actions/posts";
import { PostContent } from "@/components/posts/post-content";
import { ReportDialog } from "@/components/posts/report-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatRelativeTime, visibilityLabel } from "@/lib/format";
import type { PostDTO, Visibility } from "@/lib/types";
import { postSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

const visibilityIcon = {
  public: Globe2,
  friends: Users,
  private: Lock,
} as const;

export function PostCard({
  post,
  currentUserId,
}: {
  post: PostDTO;
  currentUserId: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const isOwner = Boolean(currentUserId && post.author.id === currentUserId);

  const [liked, setLiked] = React.useState(post.liked_by_me);
  const [likeCount, setLikeCount] = React.useState(post.like_count);
  const [bookmarked, setBookmarked] = React.useState(post.bookmarked_by_me);
  const [content, setContent] = React.useState(post.content);
  const [visibility, setVisibility] = React.useState<Visibility>(post.visibility);
  const [likePending, startLike] = React.useTransition();
  const [bookmarkPending, startBookmark] = React.useTransition();
  const [actionPending, startAction] = React.useTransition();
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [editError, setEditError] = React.useState<string | null>(null);
  const [edited, setEdited] = React.useState(post.updated_at !== post.created_at);

  React.useEffect(() => {
    setLiked(post.liked_by_me);
    setLikeCount(post.like_count);
    setBookmarked(post.bookmarked_by_me);
    setContent(post.content);
    setVisibility(post.visibility);
    setEdited(post.updated_at !== post.created_at);
  }, [post]);

  const VisibilityIcon = visibilityIcon[visibility] ?? Globe2;
  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/posts/${post.id}` : `/posts/${post.id}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Đã sao chép liên kết bài viết.");
    } catch {
      window.prompt("Sao chép liên kết bài viết:", shareUrl);
    }
  };

  const handleLike = () => {
    if (!currentUserId) {
      toast.info("Đăng nhập để thả cảm xúc cho bài viết.");
      router.push(`/login?next=${encodeURIComponent(pathname || "/feed")}`);
      return;
    }
    if (likePending) return;
    const next = !liked;
    setLiked(next);
    setLikeCount((count) => Math.max(0, count + (next ? 1 : -1)));
    startLike(async () => {
      try {
        const result = await toggleLikeAction(post.id);
        if (!result.ok) {
          setLiked(!next);
          setLikeCount((count) => Math.max(0, count + (next ? -1 : 1)));
          toast.error(result.error);
        } else if (result.data) {
          setLiked(result.data.liked);
          setLikeCount(result.data.count);
        }
      } catch {
        setLiked(!next);
        setLikeCount((count) => Math.max(0, count + (next ? -1 : 1)));
        toast.error("Không thể cập nhật lượt thích do lỗi kết nối.");
      }
    });
  };

  const handleBookmark = () => {
    if (!currentUserId) {
      toast.info("Đăng nhập để lưu bài viết vào bộ sưu tập.");
      router.push(`/login?next=${encodeURIComponent(pathname || "/feed")}`);
      return;
    }
    if (bookmarkPending) return;
    const next = !bookmarked;
    setBookmarked(next);
    startBookmark(async () => {
      try {
        const result = await toggleBookmarkAction(post.id);
        if (!result.ok) {
          setBookmarked(!next);
          toast.error(result.error);
        } else if (result.data) {
          setBookmarked(result.data.bookmarked);
          window.dispatchEvent(
            new CustomEvent("vibe:bookmark-changed", {
              detail: { postId: post.id, bookmarked: result.data.bookmarked },
            }),
          );
          toast.success(result.data.bookmarked ? "Đã lưu bài viết." : "Đã bỏ lưu bài viết.");
        }
      } catch {
        setBookmarked(!next);
        toast.error("Không thể lưu bài viết do lỗi kết nối.");
      }
    });
  };

  const handleDelete = () => {
    startAction(async () => {
      const result = await deletePostAction(post.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Đã xóa bài viết.");
      window.dispatchEvent(new CustomEvent("vibe:post-deleted", { detail: { id: post.id } }));
      setDeleteOpen(false);
      if (pathname.startsWith("/posts/")) router.push("/feed");
      else router.refresh();
    });
  };

  const handleEdit = () => {
    const parsed = postSchema.safeParse({ content, visibility });
    if (!parsed.success) {
      setEditError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.");
      return;
    }
    if (!parsed.data.content.trim() && post.media.length === 0) {
      setEditError("Bài viết cần có nội dung hoặc media.");
      return;
    }
    setEditError(null);
    startAction(async () => {
      const result = await updatePostAction(post.id, parsed.data.content, parsed.data.visibility);
      if (!result.ok) {
        setEditError(result.error);
        return;
      }
      toast.success(result.message ?? "Đã cập nhật bài viết.");
      setEdited(true);
      setEditOpen(false);
      router.refresh();
    });
  };

  return (
    <article className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <header className="flex items-start gap-3 p-4 pb-3">
        <Link
          href={`/profile/${post.author.username}`}
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar src={post.author.avatar_url} name={post.author.display_name} size="md" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <Link
              href={`/profile/${post.author.username}`}
              className="truncate text-sm font-semibold hover:underline"
            >
              {post.author.display_name}
            </Link>
            <Link
              href={`/profile/${post.author.username}`}
              className="truncate text-xs text-muted-foreground hover:underline"
            >
              @{post.author.username}
            </Link>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <time dateTime={post.created_at}>{formatRelativeTime(post.created_at)}</time>
            {edited ? <span>· Đã chỉnh sửa</span> : null}
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1" title={visibilityLabel(visibility)}>
              <VisibilityIcon className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">Quyền riêng tư: {visibilityLabel(visibility)}</span>
            </span>
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="iconSm" aria-label="Tùy chọn bài viết">
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {isOwner ? (
              <>
                <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Sửa bài viết
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setDeleteOpen(true)} destructive>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Xóa bài viết
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => void copyLink()}>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Sao chép liên kết
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem onSelect={() => void copyLink()}>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Sao chép liên kết
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setReportOpen(true)} destructive>
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  Báo cáo bài viết
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="space-y-3 px-4 pb-3">
        {content ? <PostContent text={content} /> : null}

        {post.media.length > 0 ? (
          <div
            className={cn(
              "grid gap-1 overflow-hidden rounded-xl",
              post.media.length === 1 ? "grid-cols-1" : "grid-cols-2",
            )}
          >
            {post.media.map((item) =>
              item.type === "video" ? (
                item.url ? (
                  <video
                    key={item.id}
                    src={item.url}
                    controls
                    playsInline
                    preload="metadata"
                    className={cn(
                      "w-full rounded-xl bg-black",
                      post.media.length === 1 ? "max-h-[70vh]" : "col-span-2 max-h-[70vh]",
                    )}
                    aria-label={`Video của ${post.author.display_name}`}
                  />
                ) : (
                  <div
                    key={item.id}
                    className="col-span-2 flex aspect-video items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground"
                  >
                    Video không khả dụng hoặc bạn không có quyền xem.
                  </div>
                )
              ) : item.url ? (
                <Link
                  key={item.id}
                  href={`/posts/${post.id}`}
                  className="group relative block overflow-hidden rounded-xl bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <img
                    src={item.url}
                    alt={`Ảnh của ${post.author.display_name}`}
                    loading="lazy"
                    className={cn(
                      "w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]",
                      post.media.length === 1 ? "max-h-[70vh]" : "aspect-square",
                    )}
                  />
                </Link>
              ) : (
                <div
                  key={item.id}
                  className="flex aspect-video items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground"
                >
                  Media không khả dụng hoặc bạn không có quyền xem.
                </div>
              ),
            )}
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-4 border-t px-2 py-1 text-xs text-muted-foreground">
        <span className="pl-2">{likeCount} lượt thích</span>
        <span>{post.comment_count} bình luận</span>
        <span className="ml-auto pr-2">{visibilityLabel(visibility)}</span>
      </div>

      <footer className="grid grid-cols-4 border-t">
        <button
          type="button"
          onClick={handleLike}
          aria-pressed={liked}
          aria-label={liked ? "Bỏ thích bài viết" : "Thích bài viết"}
          disabled={likePending}
          className={cn(
            "flex h-11 items-center justify-center gap-1.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            liked ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground",
          )}
        >
          <Heart className={cn("h-4 w-4", liked && "fill-current")} aria-hidden="true" />
          Thích
        </button>
        <Link
          href={`/posts/${post.id}#comments`}
          className="flex h-11 items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          aria-label="Xem và viết bình luận"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Bình luận
        </Link>
        <button
          type="button"
          onClick={handleBookmark}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? "Bỏ lưu bài viết" : "Lưu bài viết"}
          disabled={bookmarkPending}
          className={cn(
            "flex h-11 items-center justify-center gap-1.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            bookmarked ? "text-primary" : "text-muted-foreground",
          )}
        >
          <Bookmark className={cn("h-4 w-4", bookmarked && "fill-current")} aria-hidden="true" />
          Lưu
        </button>
        <button
          type="button"
          onClick={() => void copyLink()}
          className="flex h-11 items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          aria-label="Sao chép liên kết bài viết"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Chia sẻ
        </button>
      </footer>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sửa bài viết</DialogTitle>
            <DialogDescription>Cập nhật nội dung hoặc quyền riêng tư.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor={`edit-content-${post.id}`}>Nội dung</Label>
              <Textarea
                id={`edit-content-${post.id}`}
                rows={5}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={5000}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`edit-visibility-${post.id}`}>Quyền riêng tư</Label>
              <select
                id={`edit-visibility-${post.id}`}
                value={visibility}
                onChange={(event) => setVisibility(event.target.value as Visibility)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="public">Công khai</option>
                <option value="friends">Bạn bè</option>
                <option value="private">Chỉ mình tôi</option>
              </select>
            </div>
            {editError ? <p role="alert" className="text-xs text-destructive">{editError}</p> : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Hủy
            </Button>
            <Button variant="gradient" onClick={handleEdit} disabled={actionPending}>
              {actionPending ? <Spinner /> : null}
              Lưu thay đổi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa bài viết?</DialogTitle>
            <DialogDescription>
              Bài viết, media, lượt thích và bình luận sẽ bị xóa vĩnh viễn.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={actionPending}>
              {actionPending ? <Spinner /> : null}
              Xóa vĩnh viễn
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        targetType="post"
        targetId={post.id}
      />
    </article>
  );
}
