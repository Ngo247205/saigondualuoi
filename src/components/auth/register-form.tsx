"use client";
import { Captcha } from "@/components/auth/captcha";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { checkUsernameAction, registerAction } from "@/app/actions/auth";
import { FormAlert } from "@/components/auth/form-alert";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { registerSchema, usernameSchema } from "@/lib/validation";

type RegisterValues = z.infer<typeof registerSchema>;
type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid";

export function RegisterForm() {
  const [captchaToken,setCaptchaToken] = React.useState("");
  const [captchaReset,setCaptchaReset] = React.useState(0);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [usernameStatus, setUsernameStatus] = React.useState<UsernameStatus>("idle");
  const [pending, startTransition] = React.useTransition();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptedTerms: false,
    },
  });

  const checkUsername = async () => {
    const value = getValues("username").toLowerCase();
    if (!usernameSchema.safeParse(value).success) {
      setUsernameStatus("invalid");
      return;
    }
    setUsernameStatus("checking");
    const available = await checkUsernameAction(value);
    setUsernameStatus(available ? "available" : "taken");
  };

  const onSubmit = (values: RegisterValues) => {
    setServerError(null);
    setSuccess(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("captchaToken",captchaToken);
      formData.set("username", values.username);
      formData.set("displayName", values.displayName);
      formData.set("email", values.email);
      formData.set("password", values.password);
      formData.set("confirmPassword", values.confirmPassword);
      formData.set("acceptedTerms", String(values.acceptedTerms));
      try {
        const result = await registerAction(formData);
        if (!result.ok) setServerError(result.error);
        else if (result.message) setSuccess(result.message);
      } catch (caught) { unstable_rethrow(caught); setServerError("Kết nối bị gián đoạn. Vui lòng thử lại."); }
      finally { setCaptchaReset(value=>value+1); }
    });
  };

  if (success) {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-bold">Kiểm tra email của bạn</h1>
        <FormAlert tone="success">{success}</FormAlert>
        <p className="text-sm text-muted-foreground">
          Mở liên kết trong thư để xác nhận rồi đăng nhập. Kiểm tra cả mục thư rác.
        </p>
        <Button variant="gradient" className="w-full" onClick={() => window.location.assign("/login")}>
          Đến trang đăng nhập
        </Button>
        <p className="text-center text-sm"><Link href="/confirm-email" className="text-primary hover:underline">Gửi lại email xác nhận</Link></p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">Tạo tài khoản saigondualuoi</h1>
        <p className="text-sm text-muted-foreground">Miễn phí, nhanh chóng và riêng tư.</p>
      </div>

      {serverError ? <FormAlert tone="error">{serverError}</FormAlert> : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="displayName">Tên hiển thị</Label>
          <Input
            id="displayName"
            placeholder="Nguyễn Minh An"
            autoComplete="name"
            aria-invalid={Boolean(errors.displayName)}
            {...register("displayName")}
          />
          {errors.displayName ? (
            <p className="text-xs text-destructive">{errors.displayName.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="username">Tên người dùng</Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              @
            </span>
            <Input
              id="username"
              className="pl-7"
              placeholder="minhan"
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              {...register("username", {
                onBlur: checkUsername,
                onChange: () => setUsernameStatus("idle"),
              })}
            />
          </div>
          {errors.username ? (
            <p className="text-xs text-destructive">{errors.username.message}</p>
          ) : usernameStatus === "checking" ? (
            <p className="text-xs text-muted-foreground">Đang kiểm tra...</p>
          ) : usernameStatus === "available" ? (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              Tên người dùng có thể sử dụng.
            </p>
          ) : usernameStatus === "taken" ? (
            <p className="text-xs text-destructive">Tên người dùng đã được sử dụng.</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Chữ thường, số và gạch dưới. 3–24 ký tự.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="ban@example.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="password">Mật khẩu</Label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="Tối thiểu 12 ký tự"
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
              placeholder="Nhập lại mật khẩu"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword ? (
              <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
            ) : null}
          </div>
        </div>

        <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-violet-600" {...register("acceptedTerms")} /><span>Tôi đồng ý với <Link href="/policies/terms" className="text-primary underline">Điều khoản sử dụng</Link> và đã đọc <Link href="/policies/privacy" className="text-primary underline">Chính sách quyền riêng tư</Link> của saigondualuoi.</span></label>
        {errors.acceptedTerms && <p className="text-xs text-destructive">{errors.acceptedTerms.message}</p>}
        <Captcha onToken={setCaptchaToken} reset={captchaReset}/>
        <Button type="submit" variant="gradient" className="w-full" disabled={pending}>
          {pending ? <Spinner className="text-white" /> : null}
          {pending ? "Đang tạo tài khoản..." : "Đăng ký"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Đã có tài khoản?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
