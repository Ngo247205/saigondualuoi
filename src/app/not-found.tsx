import Link from "next/link";
import { Compass } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <Brand />
      <EmptyState
        icon={Compass}
        title="Không tìm thấy trang"
        description="Nội dung có thể đã bị xóa hoặc bạn không có quyền truy cập."
        action={
          <Link href="/feed" className={buttonVariants({ variant: "gradient" })}>
            Về bảng tin
          </Link>
        }
        className="w-full"
      />
    </main>
  );
}
