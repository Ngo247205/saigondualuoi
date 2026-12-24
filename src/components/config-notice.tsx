import Link from "next/link";
import { Brand } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { isLocalDemoEnabled } from "@/lib/demo-config";

export function ConfigNotice() {
  return <div className="mx-auto my-6 w-full max-w-lg space-y-5 rounded-3xl border bg-card p-6">
    <Brand /><h1 className="text-2xl font-bold">saigondualuoi đang chuẩn bị đón bạn.</h1>
    <p className="text-sm leading-relaxed text-muted-foreground">Dịch vụ tài khoản chưa mở. Bạn có thể quay lại sau để đăng ký và kết nối với mọi người.</p>
    {isLocalDemoEnabled && <Link href="/demo/feed" className={buttonVariants({className:"w-full"})}>Khám phá bản xem thử</Link>}
    <Link href="/login" className="block text-center text-sm font-medium text-primary">Về trang đăng nhập</Link>
  </div>;
}
