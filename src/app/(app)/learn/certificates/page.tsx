import type { Metadata } from "next";
import Link from "next/link";
import { Award, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Chứng nhận hoàn thành",
};

export default async function LearnCertificatesPage() {
  const profile = await requireProfile();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2 rounded-3xl border bg-card p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
          <Award className="h-4 w-4" aria-hidden="true" />
          Chứng nhận hoàn thành nội bộ · saigondualuoi
        </div>
        <h1 className="text-2xl font-extrabold">Chứng nhận của {profile.display_name}</h1>
        <p className="text-sm text-muted-foreground">
          Chứng nhận hoàn thành khóa học do saigondualuoi cấp là xác nhận nội bộ dựa trên toàn bộ
          phòng thực hành bắt buộc, dự án độc lập và kỳ thi cuối khóa. Không phải bằng cấp nhà nước
          hay chứng chỉ của hãng bên ngoài.
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border bg-card p-6">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-bold">Chưa có chứng nhận đủ điều kiện cấp (đang ở mốc M1)</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Hệ thống không tạo chứng nhận mẫu giả lập có vẻ hợp lệ. Tính năng cấp chứng nhận, xuất
              PDF A4 tiếng Việt và tạo QR xác minh công khai theo lựa chọn sẽ mở ở mốc <strong>M3</strong>{" "}
              khi hoàn thiện đủ 21 phòng, 3 dự án và 3 kỳ thi chính thức của WEB1, JS1 và SEC1.
            </p>
          </div>
        </div>

        <div className="rounded-xl border bg-background p-4 text-xs">
          <p className="font-bold text-foreground">Điều kiện bắt buộc để được xét cấp chứng nhận khóa học:</p>
          <ul className="mt-2 space-y-1.5 text-muted-foreground">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
              Hoàn thành 100% phòng thực hành bắt buộc của đúng phiên bản khóa đã ghi danh (mỗi phòng ≥ 80/100 và đạt tiêu chí bắt buộc).
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
              Dự án độc lập cuối khóa đạt ≥ 75/100 và không trượt tiêu chí bắt buộc.
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
              Kỳ thi chính thức đạt tổng ≥ 80/100, phần thực hành ≥ 42/60 và không trượt tiêu chí bắt buộc.
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
              Mặc định riêng tư — chỉ bật liên kết xác minh QR công khai `/verify/[code]` khi bạn chủ động đồng ý.
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/learn/rooms/web1-01"
            className={buttonVariants({ size: "sm", className: "bg-teal-600 text-white hover:bg-teal-700" })}
          >
            Thực hành ngay WEB1-01
          </Link>
          <Link href="/learn/catalog" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Xem lộ trình đầy đủ
          </Link>
        </div>
      </section>
    </div>
  );
}
