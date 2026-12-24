"use client";

import Link from "next/link";
import { Send, Trash2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { addCommentAction, deleteCommentAction } from "@/app/actions/posts";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatRelativeTime } from "@/lib/format";
import type { CommentDTO } from "@/lib/types";
import { commentSchema } from "@/lib/validation";

export function CommentsSection({
  postId,
  initialComments,
  currentUserId,
}: {
  postId: string;
  initialComments: CommentDTO[];
  currentUserId: string | null;
}) {
  const [comments, setComments] = React.useState(initialComments);
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const submitLockRef = React.useRef(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (submitLockRef.current || pending) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setError("Thiết bị đang ngoại tuyến. Vui lòng kiểm tra kết nối mạng.");
      return;
    }
    const parsed = commentSchema.safeParse({ content: value });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Bình luận không hợp lệ.");
      return;
    }
    setError(null);
    submitLockRef.current = true;
    startTransition(async () => {
      try {
        const result = await addCommentAction(postId, parsed.data.content);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setComments((current) => [...current, result.data.comment]);
        setValue("");
      } catch {
        setError("Mất kết nối khi gửi bình luận. Vui lòng thử lại.");
      } finally {
        submitLockRef.current = false;
      }
    });
  };

  const remove = (commentId: string) => {
    setDeletingId(commentId);
    startTransition(async () => {
      const result = await deleteCommentAction(commentId);
      if (!result.ok) {
        toast.error(result.error);
      } else {
        setComments((current) => current.filter((comment) => comment.id !== commentId));
        toast.success("Đã xóa bình luận.");
      }
      setDeletingId(null);
    });
  };

  return (
    <section id="comments" className="scroll-mt-20 space-y-4" aria-label="Bình luận">
      <h2 className="text-base font-semibold">Bình luận ({comments.length})</h2>

      {currentUserId ? (
        <form onSubmit={submit} className="flex items-start gap-2.5" noValidate>
          <Textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            rows={2}
            maxLength={1000}
            placeholder="Viết bình luận của bạn..."
            aria-label="Nội dung bình luận"
            className="min-h-[44px] resize-none"
          />
          <Button
            type="submit"
            size="icon"
            variant="gradient"
            disabled={pending || value.trim().length === 0}
            aria-label="Gửi bình luận"
          >
            {pending ? <Spinner className="text-white" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          </Button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/40 px-3 py-2.5 text-sm">
          <span className="text-muted-foreground">Đăng nhập để bình luận về bài viết này.</span>
          <Link
            href={`/login?next=${encodeURIComponent(`/posts/${postId}`)}`}
            className="font-semibold text-primary hover:underline"
          >
            Đăng nhập ngay
          </Link>
        </div>
      )}
      {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}

      {comments.length === 0 ? (
        <EmptyState
          icon={Send}
          title="Chưa có bình luận"
          description="Hãy là người đầu tiên bắt đầu cuộc trò chuyện."
          className="py-8"
        />
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => (
            <li key={comment.id} className="flex items-start gap-2.5">
              <Link
                href={`/profile/${comment.author.username}`}
                className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Avatar src={comment.author.avatar_url} name={comment.author.display_name} size="sm" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="rounded-2xl rounded-tl-sm bg-muted px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/profile/${comment.author.username}`}
                      className="text-sm font-semibold hover:underline"
                    >
                      {comment.author.display_name}
                    </Link>
                    {comment.author.id === currentUserId ? (
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        Bạn
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap break-words text-sm">{comment.content}</p>
                </div>
                <p className="mt-1 flex items-center gap-3 pl-1 text-[11px] text-muted-foreground">
                  <time dateTime={comment.created_at}>{formatRelativeTime(comment.created_at)}</time>
                  {comment.can_delete ? (
                    <button
                      type="button"
                      onClick={() => remove(comment.id)}
                      disabled={deletingId === comment.id}
                      className="inline-flex items-center gap-1 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                      aria-label="Xóa bình luận"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Xóa
                    </button>
                  ) : null}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
