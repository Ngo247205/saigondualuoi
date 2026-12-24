import Link from "next/link";
import { Brand } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";

export function ConfigNotice() {
  return (
    <div className="mx-auto my-6 w-full max-w-lg space-y-5 rounded-3xl border bg-card p-6">
      <Brand />
      <h1 className="text-2xl font-bold">Chế độ học thử cục bộ</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Dịch vụ tài khoản và cơ sở dữ liệu chưa được kết nối trong môi trường này. Bạn vẫn có thể
        vào trang Học tập để đọc bài và luyện thử cục bộ các phòng mẫu đã duyệt; tính năng đăng
        nhập, đồng bộ tiến độ, chấm chính thức và cấp chứng nhận đang tạm khóa.
      </p>
      <Link
        href="/learn"
        className={buttonVariants({ className: "w-full bg-teal-600 text-white hover:bg-teal-700" })}
      >
        Vào Học tập ngay
      </Link>
      <Link href="/login" className="block text-center text-sm font-medium text-teal-700 dark:text-teal-300">
        Về trang đăng nhập
      </Link>
    </div>
  );
}
