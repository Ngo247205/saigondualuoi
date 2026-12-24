"use client";
import { Captcha } from "@/components/auth/captcha";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { loginAction } from "@/app/actions/auth";
import { FormAlert } from "@/components/auth/form-alert";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { loginSchema } from "@/lib/validation";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm({
  next,
  message,
  error,
}: {
  next: string;
  message?: string | null;
  error?: string | null;
}) {
  const [captchaToken,setCaptchaToken] = React.useState("");
  const [captchaReset,setCaptchaReset] = React.useState(0);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginValues) => {
    setServerError(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("captchaToken",captchaToken);
      formData.set("email", values.email);
      formData.set("password", values.password);
      formData.set("next", next);
      try {
        const result = await loginAction(formData);
        if (!result.ok) setServerError(result.error);
      } catch (caught) { unstable_rethrow(caught); setServerError("Kết nối bị gián đoạn. Vui lòng thử lại."); }
      finally { setCaptchaReset(value=>value+1); }
    });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">Đăng nhập saigondualuoi</h1>
        <p className="text-sm text-muted-foreground">
          Tiếp tục kết nối với bạn bè và cộng đồng.
        </p>
      </div>

      {message === "reset-success" ? (
        <FormAlert tone="success">Đặt lại mật khẩu thành công. Hãy đăng nhập lại.</FormAlert>
      ) : null}
      {message === "confirmed" ? (
        <FormAlert tone="success">Xác nhận email thành công. Bạn có thể đăng nhập.</FormAlert>
      ) : null}
      {error === "auth" ? (
        <FormAlert tone="error">Liên kết xác thực không hợp lệ hoặc đã hết hạn.</FormAlert>
      ) : null}
      {serverError ? <FormAlert tone="error">{serverError}</FormAlert> : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="ban@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Mật khẩu</Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          ) : null}
        </div>

        <Captcha onToken={setCaptchaToken} reset={captchaReset}/>
        <Button type="submit" variant="gradient" className="w-full" disabled={pending}>
          {pending ? <Spinner className="text-white" /> : null}
          {pending ? "Đang đăng nhập..." : "Đăng nhập"}
        </Button>
      </form>

      <p className="text-center text-xs"><Link href="/confirm-email" className="text-primary hover:underline">Chưa nhận được email xác nhận?</Link></p>

      <p className="text-center text-sm text-muted-foreground">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}
