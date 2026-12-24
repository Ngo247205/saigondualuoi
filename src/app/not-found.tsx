import Link from "next/link";
import { Compass } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { Brand } from "@/components/brand";
import { DEFAULT_APP_HOME } from "@/lib/navigation";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <Brand />
      <EmptyState
        icon={Compass}
        title="Không tìm thấy trang"
        description="Nội dung có thể đã được chuyển sang mục Học tập hoặc bạn không có quyền truy cập."
        action={
          <Link
            href={DEFAULT_APP_HOME}
            className={buttonVariants({ className: "bg-teal-600 text-white hover:bg-teal-700" })}
          >
            Về Học tập
          </Link>
        }
        className="w-full"
      />
    </main>
  );
}
