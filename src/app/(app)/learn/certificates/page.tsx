import type { Metadata } from "next";
import Link from "next/link";
import { Award, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CertificateShowcase } from "@/components/academy/certificate-artwork";
import { getCurrentProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Chứng nhận hoàn thành",
};

export default async function LearnCertificatesPage() {
  const profile = await getCurrentProfile();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="academy-glass-panel flex flex-col items-center space-y-2 rounded-3xl border p-6 text-center">
        <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-300">
          <Award className="h-4 w-4" aria-hidden="true" />
          Chứng nhận hoàn thành nội bộ · saigondualuoi
        </div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          {profile ? `Chứng nhận của ${profile.display_name}` : "Bộ Chứng nhận hoàn thành CNTT"}
        </h1>
        <span className="academy-heading-bar" aria-hidden="true" />
        <p className="max-w-2xl pt-1 text-sm text-muted-foreground">
          Hoàn thành từng bậc <strong>Cơ bản → Nâng cao → PRO</strong> để mở khóa chứng nhận thiết
          kế riêng, xuất PDF A4 tiếng Việt và bật/tắt mã QR xác minh theo lựa chọn.
        </p>
      </header>

      {/* Interactive 4-Tier Bespoke SVG Certificate Showcase */}
      <CertificateShowcase defaultRecipientName={profile?.display_name} />

      <section className="academy-glass-panel space-y-4 rounded-3xl border p-6">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-bold">Trạng thái cấp chứng nhận chính thức</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Hệ thống không cấp chứng nhận giả trước khi hoàn thành khóa. Cấp chính thức và xuất
              PDF/QR sẽ kích hoạt ở mốc <strong>M3</strong> sau khi bạn đạt đủ điều kiện bên dưới:
            </p>
          </div>
        </div>

        <div className="rounded-2xl border bg-background/80 p-4 text-xs">
          <ul className="space-y-2 text-muted-foreground">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-cyan-500" aria-hidden="true" />
              Hoàn thành 100% phòng thực hành bắt buộc (mỗi phòng ≥ 80/100 và đạt mọi tiêu chí bắt buộc).
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-cyan-500" aria-hidden="true" />
              Dự án độc lập cuối khóa đạt ≥ 75/100; Kỳ thi chính thức ≥ 80/100 (thực hành ≥ 42/60).
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cyan-500" aria-hidden="true" />
              Mặc định riêng tư — chỉ bật liên kết xác minh QR công khai <code>/verify/[code]</code> khi bạn đồng ý.
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          <Link
            href="/learn/rooms/vapt1-01"
            className={buttonVariants({
              size: "sm",
              className:
                "bg-gradient-to-r from-cyan-500 to-blue-600 font-bold text-white hover:from-cyan-400 hover:to-blue-500",
            })}
          >
            Thử ngay VAPT1-01 (Test IO)
          </Link>
          <Link href="/learn/rooms/ai1-01" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Thử ngay AI1-01 (Train Model)
          </Link>
          <Link href="/learn" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Về 16 lộ trình
          </Link>
        </div>
      </section>
    </div>
  );
}
