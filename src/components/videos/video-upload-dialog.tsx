"use client";

import { Upload, X } from "lucide-react";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  attachPostMediaAction,
  createPostShellAction,
  deletePostAction,
  refreshPostAction,
} from "@/app/actions/posts";
import { removeDirectUploads, uploadFileDirectToStorage } from "@/lib/storage-upload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_VIDEO_BYTES,
  MAX_VIDEO_DURATION_SECONDS,
} from "@/lib/media";
import { postSchema } from "@/lib/validation";
import type { Visibility } from "@/lib/types";

function readDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const value = video.duration;
      URL.revokeObjectURL(url);
      resolve(value);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không đọc được video."));
    };
    video.src = url;
  });
}

export function VideoUploadDialog() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [description, setDescription] = React.useState("");
  const [visibility, setVisibility] = React.useState<Visibility>("public");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = async (selected: File | null) => {
    setError(null);
    if (!selected) return;
    if (!["video/mp4", "video/webm"].includes(selected.type)) {
      setError("MVP chỉ nhận video MP4 hoặc WEBM.");
      return;
    }
    if (selected.size > MAX_VIDEO_BYTES) {
      setError("Video vượt quá giới hạn 50MB.");
      return;
    }
    try {
      const duration = await readDuration(selected);
      if (Number.isFinite(duration) && duration > MAX_VIDEO_DURATION_SECONDS) {
        setError(`Video tối đa ${MAX_VIDEO_DURATION_SECONDS} giây.`);
        return;
      }
    } catch {
      setError("Không đọc được thông tin video.");
      return;
    }
    setFile(selected);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!file) {
      setError("Chọn một video để đăng.");
      return;
    }
    const parsed = postSchema.safeParse({ content: description, visibility });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.");
      return;
    }

    startTransition(async () => {
      let createdPostId: string | null = null;
      const uploadedPaths: string[] = [];
      try {
        const shell = await createPostShellAction(
          parsed.data.content,
          parsed.data.visibility,
          true,
        );
        if (!shell.ok) {
          setError(shell.error);
          return;
        }
        createdPostId = shell.data.postId;

        const up = await uploadFileDirectToStorage("post-media", createdPostId, file, "video");
        if (!up.ok) {
          await deletePostAction(createdPostId);
          setError(up.error);
          return;
        }
        uploadedPaths.push(up.data.path);

        const attached = await attachPostMediaAction(createdPostId, [
          { storagePath: up.data.path, type: "video" },
        ]);
        if (!attached.ok) {
          await removeDirectUploads("post-media", uploadedPaths);
          await deletePostAction(createdPostId);
          setError(attached.error);
          return;
        }

        toast.success("Đã đăng video.");
        const post = await refreshPostAction(createdPostId);
        if (post) {
          window.dispatchEvent(new CustomEvent("vibe:post-created", { detail: post }));
        } else {
          router.refresh();
        }
        setOpen(false);
        setFile(null);
        setDescription("");
      } catch {
        if (uploadedPaths.length > 0) {
          await removeDirectUploads("post-media", uploadedPaths);
        }
        if (createdPostId) {
          await deletePostAction(createdPostId).catch(() => {});
        }
        setError("Mất kết nối trong lúc tải video lên. Vui lòng thử lại.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary" className="bg-white/15 text-white hover:bg-white/25">
          <Upload className="h-4 w-4" aria-hidden="true" />
          Đăng video
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Đăng video ngắn</DialogTitle>
          <DialogDescription>
            MP4 hoặc WEBM, tối đa 50MB và {MAX_VIDEO_DURATION_SECONDS} giây. Chưa có chuyển mã
            tự động, hãy dùng video trình duyệt phát được.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/webm"
            className="sr-only"
            onChange={(event) => void pick(event.target.files?.[0] ?? null)}
          />

          {previewUrl ? (
            <div className="relative overflow-hidden rounded-xl border bg-black">
              <video src={previewUrl} controls playsInline className="max-h-64 w-full" />
              <button
                type="button"
                onClick={() => setFile(null)}
                aria-label="Bỏ chọn video"
                className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed py-8 text-sm text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Upload className="h-6 w-6" aria-hidden="true" />
              Chọn video từ máy của bạn
            </button>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="video-description">Mô tả</Label>
            <Textarea
              id="video-description"
              rows={3}
              maxLength={5000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Mô tả video của bạn..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="video-visibility">Quyền riêng tư</Label>
            <select
              id="video-visibility"
              value={visibility}
              onChange={(event) => setVisibility(event.target.value as Visibility)}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="public">Công khai</option>
              <option value="friends">Bạn bè</option>
              <option value="private">Chỉ mình tôi</option>
            </select>
          </div>

          {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="gradient" disabled={pending || !file}>
              {pending ? <Spinner className="text-white" /> : null}
              {pending ? "Đang đăng..." : "Đăng video"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
