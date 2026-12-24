"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-lg flex-col items-center justify-center gap-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <h1 className="text-xl font-bold">Không tải được nội dung</h1>
        <p className="text-sm text-muted-foreground">
          Đã có gián đoạn khi tải dữ liệu. Bạn vui lòng thử lại sau ít giây hoặc quay về trang Học tập.
        </p>
        {error.digest ? (
          <p className="text-xs text-muted-foreground">Mã tham chiếu: {error.digest}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="gradient" onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Thử lại
        </Button>
        <Link href="/learn" className={buttonVariants({ variant: "outline" })}>
          Về Học tập
        </Link>
      </div>
    </div>
  );
}
