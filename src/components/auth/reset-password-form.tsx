"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { unstable_rethrow } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { updatePasswordAction } from "@/app/actions/auth";
import { FormAlert } from "@/components/auth/form-alert";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { resetPasswordSchema } from "@/lib/validation";

type ResetValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = (values: ResetValues) => {
    setServerError(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("password", values.password);
      formData.set("confirmPassword", values.confirmPassword);
      try {
        const result = await updatePasswordAction(formData);
        if (!result.ok) setServerError(result.error);
      } catch (caught) { unstable_rethrow(caught); setServerError("Kết nối bị gián đoạn. Vui lòng thử lại."); }
    });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">Đặt mật khẩu mới</h1>
        <p className="text-sm text-muted-foreground">Chọn mật khẩu mạnh từ 12 ký tự trở lên.</p>
      </div>

      {serverError ? <FormAlert tone="error">{serverError}</FormAlert> : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="password">Mật khẩu mới</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Nhập lại mật khẩu</Label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
          ) : null}
        </div>

        <Button type="submit" variant="gradient" className="w-full" disabled={pending || !isSupabaseConfigured}>
          {pending ? <Spinner className="text-white" /> : null}
          {pending ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </Button>
      </form>
    </div>
  );
}
