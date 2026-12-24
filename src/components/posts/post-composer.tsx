"use client";

import { ImagePlus, Lock, Send, Users, Globe2, X, Video as VideoIcon } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  attachPostMediaAction,
  createPostShellAction,
  deletePostAction,
  refreshPostAction,
} from "@/app/actions/posts";
import { removeDirectUploads, uploadFileDirectToStorage } from "@/lib/storage-upload";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { MAX_VIDEO_DURATION_SECONDS, MAX_VIDEO_BYTES, MAX_IMAGE_BYTES, MAX_POST_IMAGES } from "@/lib/media";
import { postSchema } from "@/lib/validation";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

type ComposerValues = z.infer<typeof postSchema>;

const visibilityOptions = [
  { value: "public", label: "Công khai", icon: Globe2 },
  { value: "friends", label: "Bạn bè", icon: Users },
  { value: "private", label: "Chỉ mình tôi", icon: Lock },
] as const;

function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const duration = video.duration;
      URL.revokeObjectURL(url);
      resolve(duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không đọc được video."));
    };
    video.src = url;
  });
}

export function PostComposer({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [files, setFiles] = React.useState<File[]>([]);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const submitLockRef = React.useRef(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const previewUrlsRef = React.useRef<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ComposerValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { content: "", visibility: "public" },
  });

  const content = watch("content");
  const visibility = watch("visibility");
  React.useEffect(() => {
    let active = true;
    void createClient().from("privacy_settings").select("default_visibility").eq("user_id", profile.id).maybeSingle().then(({data}) => {
      if (active && data && ["public", "friends", "private"].includes(data.default_visibility)) setValue("visibility", data.default_visibility);
    });
    return () => { active = false; };
  }, [profile.id, setValue]);

  const previews = React.useMemo(
    () =>
      files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        kind: file.type.startsWith("video/") ? ("video" as const) : ("image" as const),
      })),
    [files],
  );

  React.useEffect(() => {
    const previousUrls = previewUrlsRef.current;
    previewUrlsRef.current = previews.map((preview) => preview.url);
    return () => {
      previousUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const addFiles = async (selected: FileList | null) => {
    if (!selected || selected.length === 0) return;
    setFileError(null);
    const incoming = Array.from(selected);

    const videos = incoming.filter((file) => file.type.startsWith("video/"));
    const imagesInSelection = incoming.filter((file) => file.type.startsWith("image/"));
    if (videos.length > 0 && imagesInSelection.length > 0) {
      setFileError("Không thể trộn ảnh và video trong cùng một bài viết.");
      return;
    }

    if (videos.length > 0) {
      if (files.length > 0) {
        setFileError("Hãy xóa tệp hiện tại trước khi chọn video.");
        return;
      }
      if (videos.length > 1) {
        setFileError("Mỗi bài viết chỉ được có một video.");
        return;
      }
      const video = videos[0];
      if (video.size > MAX_VIDEO_BYTES) {
        setFileError("Video vượt quá giới hạn 50MB.");
        return;
      }
      if (!["video/mp4", "video/webm"].includes(video.type)) {
        setFileError("MVP chỉ nhận video MP4 hoặc WEBM.");
        return;
      }
      try {
        const duration = await getVideoDuration(video);
        if (Number.isFinite(duration) && duration > MAX_VIDEO_DURATION_SECONDS) {
          setFileError(`Video tối đa ${MAX_VIDEO_DURATION_SECONDS} giây.`);
          return;
        }
      } catch {
        setFileError("Không đọc được thông tin video.");
        return;
      }
      setFiles([video]);
      return;
    }

    const images = incoming.filter((file) => file.type.startsWith("image/"));
    if (images.length !== incoming.length) {
      setFileError("Chỉ hỗ trợ ảnh JPG, PNG, WEBP, GIF.");
      return;
    }
    if (files.some((file) => file.type.startsWith("video/"))) {
      setFileError("Hãy xóa video hiện tại trước khi chọn ảnh.");
      return;
    }
    if (files.length + images.length > MAX_POST_IMAGES) {
      setFileError(`Tối đa ${MAX_POST_IMAGES} ảnh cho mỗi bài viết.`);
      return;
    }
    for (const image of images) {
      if (image.size > MAX_IMAGE_BYTES) {
        setFileError("Ảnh vượt quá giới hạn 8MB.");
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(image.type)) {
        setFileError("Định dạng ảnh không hỗ trợ.");
        return;
      }
    }
    setFiles((current) => [...current, ...images]);
  };

  const removeFile = (index: number) => {
    setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
  };

  const onSubmit = (values: ComposerValues) => {
    if (submitLockRef.current || pending) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("Thiết bị đang ngoại tuyến. Hãy kiểm tra kết nối mạng rồi thử đăng lại.");
      return;
    }
    submitLockRef.current = true;
    startTransition(async () => {
      let createdPostId: string | null = null;
      const uploadedPaths: string[] = [];
      try {
        const shell = await createPostShellAction(
          values.content,
          values.visibility,
          files.length > 0,
        );
        if (!shell.ok) {
          toast.error(shell.error);
          return;
        }
        createdPostId = shell.data.postId;

        if (files.length > 0) {
          const mediaItems: Array<{ storagePath: string; type: "image" | "video" }> = [];
          for (const file of files) {
            const expected: "image" | "video" = file.type.startsWith("video/") ? "video" : "image";
            const up = await uploadFileDirectToStorage("post-media", createdPostId, file, expected);
            if (!up.ok) {
              await removeDirectUploads("post-media", uploadedPaths);
              await deletePostAction(createdPostId);
              toast.error(up.error);
              return;
            }
            uploadedPaths.push(up.data.path);
            mediaItems.push({ storagePath: up.data.path, type: up.data.media.kind });
          }

          const attached = await attachPostMediaAction(createdPostId, mediaItems);
          if (!attached.ok) {
            await removeDirectUploads("post-media", uploadedPaths);
            await deletePostAction(createdPostId);
            toast.error(attached.error);
            return;
          }
        }

        toast.success("Đã đăng bài viết.");
        const post = await refreshPostAction(createdPostId);
        if (post) {
          window.dispatchEvent(new CustomEvent("vibe:post-created", { detail: post }));
        } else {
          router.refresh();
        }
        reset({ content: "", visibility: values.visibility });
        setFiles([]);
      } catch {
        if (uploadedPaths.length > 0) {
          await removeDirectUploads("post-media", uploadedPaths);
        }
        if (createdPostId && files.length > 0) {
          await deletePostAction(createdPostId).catch(() => {});
        }
        toast.error("Mất kết nối trong lúc đăng bài. Nội dung của bạn vẫn được giữ nguyên để thử lại.");
      } finally {
        submitLockRef.current = false;
      }
    });
  };

  const videoPreview = previews.find((preview) => preview.kind === "video");
  const imagePreviews = previews.filter((preview) => preview.kind === "image");

  return (
    <section aria-label="Tạo bài viết" className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex gap-3">
        <Avatar src={profile.avatar_url} name={profile.display_name} size="md" />
        <div className="min-w-0 flex-1">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <Textarea
              {...register("content")}
              rows={3}
              placeholder={`${profile.display_name} ơi, bạn đang nghĩ gì?`}
              aria-label="Nội dung bài viết"
              className="min-h-[84px] resize-none border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0"
              maxLength={5000}
            />
            {errors.content ? (
              <p className="text-xs text-destructive">{errors.content.message}</p>
            ) : null}

            {fileError ? (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {fileError}
              </p>
            ) : null}

            {previews.length > 0 ? (
              <div className={cn("grid gap-2", imagePreviews.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
                {imagePreviews.map((preview, index) => (
                  <div
                    key={`${preview.file.name}-${index}`}
                    className="relative overflow-hidden rounded-xl border"
                  >
                    <img
                      src={preview.url}
                      alt={`Ảnh xem trước ${index + 1}`}
                      className="h-40 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeFile(files.indexOf(preview.file))}
                      aria-label={`Xóa ảnh ${index + 1}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                {videoPreview ? (
                  <div className="relative col-span-2 overflow-hidden rounded-xl border bg-black">
                    <video
                      src={videoPreview.url}
                      controls
                      playsInline
                      className="max-h-80 w-full"
                      aria-label="Video xem trước"
                    />
                    <button
                      type="button"
                      onClick={() => removeFile(files.indexOf(videoPreview.file))}
                      aria-label="Xóa video"
                      className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="flex items-center justify-between border-t pt-2">
              <div className="flex items-center gap-1">
                <input
                  ref={inputRef}
                  type="file"
                  className="sr-only"
                  accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                  multiple
                  onChange={(event) => {
                    void addFiles(event.target.files);
                    event.target.value = "";
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                  disabled={pending}
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  Ảnh/Video
                </Button>
                <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                  {videoPreview ? <VideoIcon className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                  {videoPreview
                    ? "1 video"
                    : imagePreviews.length > 0
                      ? `${imagePreviews.length} ảnh`
                      : ""}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="composer-visibility" className="sr-only">
                  Quyền riêng tư
                </label>
                <div className="relative">
                  <select
                    id="composer-visibility"
                    value={visibility}
                    onChange={(event) =>
                      setValue("visibility", event.target.value as ComposerValues["visibility"])
                    }
                    className="h-9 appearance-none rounded-lg border bg-background pl-8 pr-7 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={pending}
                  >
                    {visibilityOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {visibility === "friends" ? (
                    <Users className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  ) : visibility === "private" ? (
                    <Lock className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  ) : (
                    <Globe2 className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  )}
                </div>

                <Button
                  type="submit"
                  size="sm"
                  variant="gradient"
                  disabled={pending || (!content.trim() && files.length === 0)}
                >
                  {pending ? <Spinner className="text-white" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                  {pending ? "Đang đăng" : "Đăng"}
                </Button>
              </div>
            </div>
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>Quyền riêng tư được kiểm tra ở database và media.</span>
              <span>{content.length}/5000</span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
