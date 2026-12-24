"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, ImagePlus, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { updateProfileAction } from "@/app/actions/profile";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { MAX_IMAGE_BYTES } from "@/lib/media";
import { removeDirectUploads, uploadFileDirectToStorage } from "@/lib/storage-upload";
import type { Profile } from "@/lib/types";
import { profileSchema, usernameSchema } from "@/lib/validation";

const settingsSchema = profileSchema.extend({ username: usernameSchema });
type SettingsValues = z.infer<typeof settingsSchema>;

export function ProfileSettingsForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);
  const [coverPreview, setCoverPreview] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const avatarInputRef = React.useRef<HTMLInputElement | null>(null);
  const coverInputRef = React.useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      username: profile.username,
      displayName: profile.display_name,
      bio: profile.bio,
    },
  });

  const displayName = watch("displayName");

  React.useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  React.useEffect(() => {
    if (!coverFile) {
      setCoverPreview(null);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const pickImage = (
    file: File | null,
    setter: (file: File | null) => void,
  ) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Chỉ hỗ trợ ảnh JPG, PNG, WEBP, GIF.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Ảnh tối đa 8MB.");
      return;
    }
    setter(file);
  };

  const onSubmit = (values: SettingsValues) => {
    setServerError(null);
    startTransition(async () => {
      let avatarPath: string | null = null;
      let coverPath: string | null = null;
      try {
        const formData = new FormData();
        formData.set("username", values.username);
        formData.set("displayName", values.displayName);
        formData.set("bio", values.bio ?? "");

        if (avatarFile) {
          const up = await uploadFileDirectToStorage("avatars", profile.id, avatarFile, "image", {
            prefix: "avatar",
            cacheControl: "31536000",
          });
          if (!up.ok) {
            setServerError(up.error);
            return;
          }
          avatarPath = up.data.path;
          formData.set("avatarPath", avatarPath);
        }

        if (coverFile) {
          const up = await uploadFileDirectToStorage("covers", profile.id, coverFile, "image", {
            prefix: "cover",
            cacheControl: "31536000",
          });
          if (!up.ok) {
            if (avatarPath) await removeDirectUploads("avatars", [avatarPath]);
            setServerError(up.error);
            return;
          }
          coverPath = up.data.path;
          formData.set("coverPath", coverPath);
        }

        const result = await updateProfileAction(formData);
        if (!result.ok) {
          if (avatarPath) await removeDirectUploads("avatars", [avatarPath]);
          if (coverPath) await removeDirectUploads("covers", [coverPath]);
          setServerError(result.error);
          return;
        }
        toast.success(result.message ?? "Đã lưu hồ sơ.");
        setAvatarFile(null);
        setCoverFile(null);
        router.refresh();
      } catch {
        if (avatarPath) await removeDirectUploads("avatars", [avatarPath]);
        if (coverPath) await removeDirectUploads("covers", [coverPath]);
        setServerError("Mất kết nối khi lưu hồ sơ. Vui lòng thử lại.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="relative h-36 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 sm:h-44">
          {coverPreview || profile.cover_url ? (
            <img
              src={coverPreview ?? profile.cover_url ?? ""}
              alt="Ảnh bìa"
              className="h-full w-full object-cover"
            />
          ) : null}
          <input
            ref={coverInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(event) => pickImage(event.target.files?.[0] ?? null, setCoverFile)}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute bottom-2 right-2"
            onClick={() => coverInputRef.current?.click()}
            disabled={pending}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Đổi ảnh bìa
          </Button>
        </div>

        <div className="px-4 pb-4">
          <div className="-mt-10 flex items-end gap-3">
            <div className="relative">
              <Avatar
                src={avatarPreview ?? profile.avatar_url}
                name={displayName || profile.display_name}
                size="xl"
                ring
                className="border-4 border-card"
              />
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(event) => pickImage(event.target.files?.[0] ?? null, setAvatarFile)}
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={pending}
                aria-label="Đổi ảnh đại diện"
                className="absolute bottom-0 right-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow ring-2 ring-card transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="pb-2 text-xs text-muted-foreground">JPG, PNG, WEBP, GIF · tối đa 8MB</p>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="settings-display-name">Tên hiển thị</Label>
              <Input
                id="settings-display-name"
                maxLength={50}
                aria-invalid={Boolean(errors.displayName)}
                {...register("displayName")}
              />
              {errors.displayName ? (
                <p className="text-xs text-destructive">{errors.displayName.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="settings-username">Tên người dùng</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  @
                </span>
                <Input
                  id="settings-username"
                  className="pl-7"
                  maxLength={24}
                  aria-invalid={Boolean(errors.username)}
                  {...register("username")}
                />
              </div>
              {errors.username ? (
                <p className="text-xs text-destructive">{errors.username.message}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Chữ thường, số, gạch dưới. Thay đổi sẽ đổi liên kết hồ sơ.
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <Label htmlFor="settings-bio">Giới thiệu</Label>
            <Textarea
              id="settings-bio"
              rows={3}
              maxLength={300}
              placeholder="Một vài dòng về bạn..."
              {...register("bio")}
            />
            {errors.bio ? (
              <p className="text-xs text-destructive">{errors.bio.message}</p>
            ) : (
              <p className="text-xs text-muted-foreground">Tối đa 300 ký tự.</p>
            )}
          </div>
        </div>
      </section>

      {serverError ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/profile/${profile.username}`}
          className={buttonVariants({ variant: "outline" })}
        >
          Xem trang cá nhân
        </Link>
        <Button type="submit" variant="gradient" disabled={pending}>
          {pending ? <Spinner className="text-white" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          {pending ? "Đang lưu..." : "Lưu thay đổi"}
        </Button>
      </div>
    </form>
  );
}
