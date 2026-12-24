import Link from "next/link";
import { ConfigNotice } from "@/components/config-notice";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { FormAlert } from "@/components/auth/form-alert";
import { isSupabaseConfigured } from "@/lib/env";

type SearchParams = Promise<{ error?: string }>;

export default async function SetupPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <Brand />
        <ThemeToggle />
      </div>
      <div>
        <h1 className="text-2xl font-bold">Thiết lập saigondualuoi</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Làm theo hướng dẫn trong README để kết nối Supabase và chạy migration.
        </p>
      </div>

      {params.error === "profile" ? (
        <FormAlert tone="error">
          Tài khoản đã xác thực nhưng chưa có hồ sơ trong bảng <code>profiles</code>. Hãy kiểm tra
          migration và trigger <code>on_auth_user_created</code>, hoặc chạy lại migration trên dự
          án Supabase.
        </FormAlert>
      ) : null}

      {isSupabaseConfigured ? (
        <div className="rounded-2xl border bg-card p-5 text-sm">
          <p className="font-medium">Supabase đã được cấu hình.</p>
          <p className="mt-1 text-muted-foreground">
            Nếu đăng nhập gặp lỗi, hãy kiểm tra migration, Auth URL, Storage bucket và Realtime.
          </p>
          <Link href="/login" className={buttonVariants({ className: "mt-4" })}>
            Đến trang đăng nhập
          </Link>
        </div>
      ) : (
        <ConfigNotice />
      )}
    </main>
  );
}
