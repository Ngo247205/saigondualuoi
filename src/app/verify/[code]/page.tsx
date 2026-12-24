import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Xác minh chứng nhận",
  robots: { index: false, follow: false },
};

const SAFE_CODE_RE = /^[A-Za-z0-9_-]{12,64}$/;

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const serviceReady = isSupabaseConfigured;
  const codeFormatValid = SAFE_CODE_RE.test(code ?? "");

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 px-4 py-10">
      <Brand />
      <section className="w-full space-y-4 rounded-3xl border bg-card p-6 text-center shadow-sm">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          {serviceReady ? (
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          )}
        </span>

        {!serviceReady ? (
          <>
            <h1 className="text-xl font-bold">Tạm thời chưa thể kiểm tra</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Dịch vụ xác minh hiện chưa kết nối cơ sở dữ liệu trong môi trường này. Đây không phải
              kết luận chứng nhận không hợp lệ — vui lòng thử lại sau.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold">Không xác minh được liên kết này</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {codeFormatValid
                ? "Liên kết chia sẻ có thể không tồn tại, đã được chủ chứng nhận tắt chia sẻ công khai, hoặc hệ thống cấp chứng nhận chính thức (M3) chưa phát hành mã này."
                : "Định dạng mã xác minh không hợp lệ."}
            </p>
          </>
        )}

        <p className="rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
          Trang xác minh chỉ hiển thị thông tin tối thiểu khi chủ chứng nhận chủ động bật chia sẻ
          công khai. Không hỗ trợ tra cứu danh sách người học.
        </p>

        <Link
          href="/learn"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "w-full",
          })}
        >
          Về trang Học tập saigondualuoi
        </Link>
      </section>
    </main>
  );
}
