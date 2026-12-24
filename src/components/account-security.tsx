"use client";

import * as React from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import {
  ArrowUpRight, CheckCircle2, ChevronDown, KeyRound, LogOut, MonitorSmartphone,
  ShieldCheck, Smartphone, UserRoundCheck, type LucideIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ManageAuthenticator } from "@/components/auth/manage-authenticator";
import { revokeSessionsAction } from "@/app/actions/auth";
import { getSecurityStatusAction } from "@/app/actions/account-security";
import type { SecurityStatus } from "@/lib/session-security";

function Section({ title, icon: Icon, children }: {
  title: string; icon: LucideIcon; children: React.ReactNode;
}) {
  return (
    <section className="grid min-w-0 grid-cols-[auto_1fr] items-start gap-x-3 gap-y-2 py-5 sm:gap-x-4 sm:py-6">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary sm:h-10 sm:w-10">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <h2 className="min-w-0 self-center font-semibold">{title}</h2>
      <div className="col-span-2 min-w-0 space-y-3 text-sm leading-relaxed sm:col-span-1 sm:col-start-2">{children}</div>
    </section>
  );
}

function Detail({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="min-w-0 break-words font-medium">{value}</dd>
    </div>
  );
}

const providers: Record<string, string> = {
  email: "Email", phone: "Điện thoại", github: "GitHub", google: "Google",
};

export function AccountSecurity({ demo = false }: { demo?: boolean }) {
  const [status, setStatus] = React.useState<SecurityStatus | null>(null);
  const [loadError, setLoadError] = React.useState("");
  const [revision, setRevision] = React.useState(0);
  const [scope, setScope] = React.useState<"others" | "global" | null>(null);
  const [pending, setPending] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [error, setError] = React.useState("");
  const reload = React.useCallback(() => {
    setLoadError("");
    setStatus(null);
    setRevision(r => r + 1);
  }, []);

  React.useEffect(() => {
    if (demo) return;
    let current = true;
    void getSecurityStatusAction().then(result => {
      if (!current) return;
      if (result.ok) setStatus(result.data);
      else setLoadError(result.error);
    }).catch(() => {
      if (current) setLoadError("Chưa tải được thông tin bảo mật. Hãy kiểm tra kết nối.");
    });
    return () => { current = false; };
  }, [demo, revision]);

  async function revoke() {
    if (!scope || pending || demo) return;
    setPending(true);
    setError("");
    try {
      const result = await revokeSessionsAction(scope);
      if (!result.ok) setError(result.error);
      else {
        setMessage(result.message ?? "");
        setScope(null);
      }
    } catch (cause) {
      unstable_rethrow(cause);
      setError("Chưa thể đăng xuất. Hãy kiểm tra kết nối rồi thử lại.");
    } finally {
      setPending(false);
    }
  }

  const enabled = !!status?.apps.length;
  const lastSignIn = status?.lastSignIn
    ? new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", timeStyle: "short", dateStyle: "short" })
      .format(new Date(status.lastSignIn))
    : "Chưa có thông tin";

  return (
    <section className="mx-auto w-full min-w-0 max-w-3xl space-y-5 pb-16">
      <header className="flex items-center gap-3 sm:gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-sm">
          <ShieldCheck className="h-7 w-7" aria-hidden />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Bảo mật tài khoản</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kiểm tra cách đăng nhập và quản lý quyền truy cập.</p>
        </div>
      </header>
      {demo && <p className="rounded-xl border bg-muted p-3 text-sm">Chế độ xem thử. Đăng nhập để xem trạng thái thật và thay đổi cài đặt.</p>}
      {loadError ? (
        <div className="space-y-3 rounded-xl border bg-card p-5">
          <p role="alert" className="text-sm">{loadError}</p>
          <Button variant="outline" size="sm" onClick={reload}>Thử lại</Button>
        </div>
      ) : !status && !demo ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm">Đang kiểm tra phiên đăng nhập…</p>
      ) : (
        <div className="divide-y rounded-2xl border bg-card px-4 shadow-sm sm:px-6">
          <Section title="Xác minh hai bước" icon={Smartphone}>
            {status && (
              <p className={enabled ? "font-medium text-emerald-700 dark:text-emerald-300" : "font-medium text-amber-800 dark:text-amber-300"}>
                {enabled ? <><CheckCircle2 className="mr-1 inline h-4 w-4" />Đã bật · {status.apps.length} ứng dụng</> : "Chưa bật"}
              </p>
            )}
            <p className="text-muted-foreground">
              {enabled ? "Khi đổi điện thoại, hãy liên kết ứng dụng dự phòng và kiểm tra mã mới trước khi gỡ ứng dụng cũ."
                : "Sau khi đăng nhập, bạn sẽ cần thêm mã 6 chữ số từ Google Authenticator, Microsoft Authenticator hoặc ứng dụng tương thích."}
            </p>
            {status ? <ManageAuthenticator status={status} onChange={reload} />
              : <Link href="/login?next=/security" className={buttonVariants({ size: "sm" })}>Đăng nhập để thiết lập</Link>}
          </Section>
          <Section title="Thông tin đăng nhập" icon={UserRoundCheck}>
            {status ? (
              <dl className="space-y-2">
                <Detail name="Đã liên kết" value={status.providers.map(p => providers[p] ?? p).join(", ") || "Chưa có thông tin"} />
                <Detail name="Email" value={status.email ? status.email + (status.emailConfirmed ? " · Đã xác nhận" : " · Chưa xác nhận") : "Chưa liên kết"} />
                {status.phone && <Detail name="Điện thoại" value={status.phone + (status.phoneConfirmed ? " · Đã xác nhận" : " · Chưa xác nhận")} />}
                <Detail name="Đăng nhập gần nhất (giờ Việt Nam)" value={lastSignIn} />
                <Detail name="Phiên hiện tại" value={status.elevated ? "Đã xác minh hai bước" : "Đã xác minh một bước"} />
              </dl>
            ) : <p className="text-muted-foreground">Tại đây bạn có thể xem phương thức liên kết, thông tin liên hệ đã che và lần đăng nhập gần nhất.</p>}
          </Section>
          <Section title="Mật khẩu và khôi phục" icon={KeyRound}>
            <p className="text-muted-foreground">Dùng liên kết hoặc mã khôi phục để xác minh. Chọn mật khẩu riêng từ 12 đến 72 ký tự. Sau khi đổi mật khẩu, hệ thống sẽ yêu cầu đăng nhập lại trên các thiết bị.</p>
            <Link href={demo ? "/login?next=/security" : "/forgot-password"} className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
              {demo ? "Đăng nhập để quản lý mật khẩu" : "Yêu cầu đặt lại mật khẩu"} <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </Section>
          <Section title="Phiên đăng nhập" icon={MonitorSmartphone}>
            <p className="text-muted-foreground">Đăng xuất các phiên khác để tiếp tục dùng trình duyệt này. Nếu nghi ngờ người khác đã vào tài khoản, hãy đổi mật khẩu và đăng xuất tất cả.</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" disabled={demo || pending} onClick={() => { setError(""); setMessage(""); setScope("others"); }}>Đăng xuất các phiên khác</Button>
              <Button type="button" size="sm" disabled={demo || pending} variant="outline" className="text-destructive hover:text-destructive"
                onClick={() => { setError(""); setMessage(""); setScope("global"); }}>
                <LogOut className="h-4 w-4" aria-hidden />Đăng xuất tất cả
              </Button>
            </div>
            {message && <p role="status" className="text-emerald-700 dark:text-emerald-300">{message}</p>}
            <p className="text-xs text-muted-foreground">Phiên không thể làm mới sau khi bị thu hồi. Quyền truy cập đã cấp có thể còn hiệu lực đến khi hết hạn.</p>
          </Section>
        </div>
      )}
      <details className="group rounded-xl border bg-card px-4 py-3 text-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">
          Mất điện thoại hoặc phát hiện đăng nhập lạ?
          <ChevronDown className="h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden />
        </summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-muted-foreground">
          <li>Dùng thiết bị tin cậy để bảo vệ email hoặc tài khoản GitHub, Google đã liên kết. Đổi mật khẩu nếu nghi ngờ bị lộ.</li>
          <li>Nếu mất điện thoại, dùng ứng dụng xác thực dự phòng. Khi còn phiên đã xác minh, thêm ứng dụng mới trước khi gỡ ứng dụng đã mất.</li>
          <li>Thu hồi các phiên khác. Nếu không thể đăng nhập, mở mục Hỗ trợ ngay. Không gửi mật khẩu, mã xác minh, khóa thiết lập hay ảnh mã QR.</li>
        </ol>
      </details>
      <Dialog open={!!scope} onOpenChange={open => { if (!open && !pending) setScope(null); }}>
        <DialogContent>
          <DialogTitle className="pr-6 leading-snug">{scope === "global" ? "Đăng xuất tất cả thiết bị?" : "Đăng xuất các phiên khác?"}</DialogTitle>
          <DialogDescription>
            {scope === "global" ? "Bạn cũng sẽ đăng xuất khỏi trình duyệt này. Hãy chắc chắn bạn có thể đăng nhập lại." : "Trình duyệt này vẫn đăng nhập. Các phiên khác sẽ cần đăng nhập lại."}
          </DialogDescription>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={pending} onClick={() => setScope(null)}>Hủy</Button>
            <Button type="button" variant="destructive" disabled={pending} onClick={() => void revoke()}>{pending ? "Đang xử lý…" : "Xác nhận đăng xuất"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
