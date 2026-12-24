import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { FormAlert } from "@/components/auth/form-alert";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { canResetPassword } from "@/lib/session-security";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Đặt lại mật khẩu" };

export default async function ResetPasswordPage() {
  const user = isSupabaseConfigured ? await getCurrentUser() : null;

  if (!user || !await canResetPassword(await createClient(), user)) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Liên kết không hợp lệ</h1>
        <FormAlert tone="error">
          Phiên đặt lại mật khẩu không tồn tại hoặc đã hết hạn. Hãy yêu cầu liên kết mới.
        </FormAlert>
        <Link href="/forgot-password" className={buttonVariants({ className: "w-full" })}>
          Gửi lại liên kết
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm />;
}
