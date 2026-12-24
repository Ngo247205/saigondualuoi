"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="text-xl font-bold">Đã xảy ra sự cố tạm thời</h1>
      <p className="text-sm text-muted-foreground">
        Hệ thống không thể tải trang này ngay lúc này. Bạn hãy kiểm tra kết nối mạng và thử tải lại.
      </p>
      {error.digest ? <p className="text-xs text-muted-foreground">Mã tham chiếu: {error.digest}</p> : null}
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="gradient" onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Thử lại
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Về trang chủ
        </Link>
      </div>
    </main>
  );
}
