"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  Cloud,
  Crown,
  Info,
  Layers,
  LogIn,
  Presentation,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  cancelUpgradeRequestAction,
  submitUpgradeRequestAction,
} from "@/app/actions/subscriptions";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/format";
import { ButterflySlideStage, type ButterflyShowcaseItem } from "@/components/studio/butterfly-slide-stage";
import { FREE_TEMPLATE_COUNT, PRO_TEMPLATE_COUNT, TOTAL_TEMPLATE_COUNT, formatVnd } from "@/lib/studio-plans";
import type { SubscriptionPlanDTO, UpgradeRequestDTO, UserEntitlement } from "@/lib/types";

const statusMap: Record<UpgradeRequestDTO["status"], { label: string; tone: "secondary" | "warning" | "outline" }> = {
  pending: { label: "Chờ quản trị duyệt", tone: "warning" },
  approved: { label: "Đã kích hoạt", tone: "secondary" },
  rejected: { label: "Từ chối", tone: "outline" },
  cancelled: { label: "Đã hủy", tone: "outline" },
};

export function PricingClient({
  plans,
  entitlement,
  initialRequests,
  showcaseItems = [],
  academy = false,
}: {
  plans: SubscriptionPlanDTO[];
  entitlement: UserEntitlement;
  initialRequests: UpgradeRequestDTO[];
  showcaseItems?: ButterflyShowcaseItem[];
  academy?: boolean;
}) {
  const [cycle, setCycle] = React.useState<"monthly" | "yearly">("monthly");
  const [showcaseIndex, setShowcaseIndex] = React.useState(0);
  const [selectedPlan, setSelectedPlan] = React.useState<SubscriptionPlanDTO | null>(null);
  const [contactNote, setContactNote] = React.useState("");
  const [requests, setRequests] = React.useState<UpgradeRequestDTO[]>(initialRequests);
  const [pending, startTransition] = React.useTransition();

  const planNames = React.useMemo(
    () => new Map(plans.map((p) => [p.code, p.name])),
    [plans],
  );

  const plus = plans.find((plan) => plan.code === "creator_plus");
  const hasPending = requests.some((r) => r.status === "pending");

  const handleSubmitRequest = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedPlan) return;
    startTransition(async () => {
      const fd = new FormData();
      fd.set("planCode", selectedPlan.code);
      fd.set("billingCycle", cycle);
      fd.set("contactNote", contactNote);
      const res = await submitUpgradeRequestAction(fd);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      if (res.data) setRequests((prev) => [res.data!, ...prev]);
      toast.success(res.message ?? "Đã gửi yêu cầu nâng hạng.");
      setSelectedPlan(null);
      setContactNote("");
    });
  };

  const handleCancel = (id: string) => {
    startTransition(async () => {
      const res = await cancelUpgradeRequestAction(id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r)));
      toast.success(res.message ?? "Đã hủy yêu cầu.");
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 pb-10">
      {academy ? (
        <section className="mx-auto max-w-2xl space-y-5 rounded-2xl border bg-card p-5 sm:p-8">
          <Link href="/learn/pro?stage=pentest" className="text-sm font-bold text-primary">← Pentest nâng cao</Link>
          <h1 className="text-3xl font-bold">Academy Pro · Creator Plus</h1>
          <p>Học cả hai khóa viết báo cáo pentest và kiểm chứng bản vá trong thời hạn gói.</p>
          {plus ? <>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["monthly", "yearly"] as const).map(period => (
                <button key={period} onClick={() => setCycle(period)} aria-pressed={cycle===period} className="rounded-xl border p-4 text-left aria-pressed:border-primary aria-pressed:bg-primary/10">
                  {period==="monthly"?"Theo tháng":"Theo năm"}
                  <strong className="block text-2xl">{formatVnd(period==="monthly"?plus.price_monthly_vnd:plus.price_yearly_vnd)}</strong>
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">Quản trị viên xác nhận thanh toán và kích hoạt gói sau khi bạn gửi yêu cầu. Trang này chưa thu tiền tự động.</p>
            {!entitlement.isAuthenticated ? (
              <Link href="/login?next=%2Fpricing%3Facademy%3D1" className={buttonVariants({variant:"gradient"})}>Đăng nhập để đăng ký</Link>
            ) : entitlement.planCode === "creator_plus" && entitlement.status === "active" ? (
              <Link href="/learn/pro?stage=pentest" className={buttonVariants()}>Vào học</Link>
            ) : (
              <Button disabled={pending || hasPending} onClick={() => setSelectedPlan(plus)}>{hasPending?"Đang chờ duyệt":"Đăng ký Creator Plus"}</Button>
            )}
          </> : <p>Gói Creator Plus hiện chưa mở đăng ký.</p>}
          <Link className="block text-sm underline" href="/pricing">So sánh các gói</Link>
        </section>
      ) : <>
      <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-600/15 via-card to-cyan-500/15 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
              <Crown className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              saigondualuoi Slide Pro & Creator Plus
            </span>
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Slide Pro và Creator Plus
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Bắt đầu với <strong>{FREE_TEMPLATE_COUNT} mẫu miễn phí</strong> hoặc mở thêm <strong>{PRO_TEMPLATE_COUNT} mẫu Pro</strong>.
              Creator Plus còn mở hai khóa Academy Pro về báo cáo pentest và kiểm chứng bản vá.
            </p>
          </div>

          <div className="rounded-2xl border bg-card/90 p-4 text-sm shadow-sm backdrop-blur">
            <p className="text-xs font-medium text-muted-foreground">Gói hiện tại của bạn</p>
            <p className="mt-1 flex items-center gap-2 text-lg font-bold">
              {entitlement.planName}
              {entitlement.badgeLabel ? (
                <Badge variant="secondary">{entitlement.badgeLabel}</Badge>
              ) : null}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {entitlement.isAuthenticated
                ? `Đám mây: ${entitlement.cloudDocCount}/${entitlement.maxCloudDocs} tài liệu · Tối đa ${entitlement.maxSlides} trang/bài`
                : "Đang dùng chế độ Khách · Đăng nhập để lưu đám mây"}
            </p>
            <div className="mt-3 flex gap-2">
              <Link href="/studio" className={buttonVariants({ variant: "outline", size: "sm" })}>
                <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
                Mở Studio
              </Link>
              {!entitlement.isAuthenticated ? (
                <Link
                  href="/login?next=/pricing"
                  className={buttonVariants({ variant: "gradient", size: "sm" })}
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Đăng nhập
                </Link>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Chu kỳ thanh toán"
            className="inline-flex rounded-xl border bg-card p-1"
          >
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                cycle === "monthly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Theo tháng
            </button>
            <button
              type="button"
              onClick={() => setCycle("yearly")}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                cycle === "yearly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Theo năm
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Tiết kiệm ~21%
              </span>
            </button>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Chưa thu tiền thẻ tự động — gửi yêu cầu nâng hạng để quản trị viên xác nhận và kích hoạt
            trực tiếp.
          </p>
        </div>
      </section>

      {showcaseItems.length > 0 ? (
        <section aria-label="Trình diễn hiệu ứng Slide Pro cánh bướm 3D">
          <ButterflySlideStage
            eyebrow="TUYỂN CHỌN SLIDE PRO"
            activeIndex={showcaseIndex}
            onChangeIndex={setShowcaseIndex}
            items={showcaseItems}
            hint="Chọn ảnh thu nhỏ để xem bìa tiếp theo."
            extraControls={
              <Link
                href="/studio"
                className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-white/25"
              >
                Mở Studio ngay →
              </Link>
            }
          />
        </section>
      ) : null}

      <section aria-label="Bảng gói dịch vụ" className="grid gap-5 md:grid-cols-3">
        {plans.map((plan) => {
          const isPopular = plan.code === "slide_pro";
          const isCurrent = entitlement.isAuthenticated && entitlement.planCode === plan.code;
          const displayPrice =
            cycle === "yearly" ? plan.price_yearly_vnd : plan.price_monthly_vnd;
          const unitLabel =
            displayPrice === 0 ? "/ mãi mãi" : cycle === "yearly" ? "/ năm" : "/ tháng";

          return (
            <article
              key={plan.code}
              className={`relative flex flex-col rounded-3xl border p-6 shadow-sm transition-shadow hover:shadow-md ${
                isPopular
                  ? "border-violet-500/60 bg-gradient-to-b from-violet-500/10 via-card to-card ring-1 ring-violet-500/30"
                  : "bg-card"
              }`}
            >
              {isPopular ? (
                <span className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-3 py-1 text-xs font-semibold text-white shadow">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Phổ biến nhất
                </span>
              ) : null}

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-bold">{plan.name}</h2>
                  {isCurrent ? <Badge variant="secondary">Đang dùng</Badge> : null}
                </div>
                <p className="min-h-[42px] text-xs leading-relaxed text-muted-foreground">
                  {plan.tagline}
                </p>
              </div>

              <div className="mt-5 flex items-baseline gap-1.5 border-b pb-5">
                <span className="text-3xl font-extrabold tracking-tight">
                  {formatVnd(displayPrice)}
                </span>
                <span className="text-xs text-muted-foreground">{unitLabel}</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-muted/60 px-3 py-2">
                  <span className="block text-muted-foreground">Số trang / bài</span>
                  <strong className="mt-0.5 flex items-center gap-1 text-sm">
                    <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    Tối đa {plan.max_slides}
                  </strong>
                </div>
                <div className="rounded-xl bg-muted/60 px-3 py-2">
                  <span className="block text-muted-foreground">Lưu đám mây</span>
                  <strong className="mt-0.5 flex items-center gap-1 text-sm">
                    <Cloud className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {plan.max_cloud_docs >= 1000 ? "1.000 bài" : `${plan.max_cloud_docs} bài`}
                  </strong>
                </div>
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                {plan.code==="creator_plus" && <li className="font-bold"><Link href="/learn/pro?stage=pentest" className="underline">Academy Pro · Pentest web và kiểm chứng bản vá</Link></li>}
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span className="leading-snug text-foreground/90">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                {plan.code === "free" ? (
                  <Link
                    href="/studio"
                    className={buttonVariants({ variant: "outline", className: "w-full" })}
                  >
                    {isCurrent ? "Tiếp tục dùng Studio" : "Dùng miễn phí ngay"}
                  </Link>
                ) : isCurrent ? (
                  <Link
                    href="/studio"
                    className={buttonVariants({ variant: "secondary", className: "w-full" })}
                  >
                    Đang kích hoạt · Mở Studio
                  </Link>
                ) : !entitlement.isAuthenticated ? (
                  <Link
                    href={`/login?next=/pricing`}
                    className={buttonVariants({
                      variant: isPopular ? "gradient" : "default",
                      className: "w-full",
                    })}
                  >
                    Đăng nhập để nâng hạng {plan.name}
                  </Link>
                ) : (
                  <Button
                    type="button"
                    variant={isPopular ? "gradient" : "default"}
                    className="w-full"
                    disabled={pending || hasPending}
                    onClick={() => setSelectedPlan(plan)}
                  >
                    <Crown className="h-4 w-4" aria-hidden="true" />
                    {hasPending ? "Đang có yêu cầu chờ duyệt" : `Đăng ký ${plan.name}`}
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-bold">So sánh chi tiết quyền lợi Studio & Mạng xã hội</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <th className="px-6 py-3">Tính năng</th>
                <th className="px-4 py-3">Miễn phí</th>
                <th className="px-4 py-3 text-violet-600 dark:text-violet-300">Slide Pro</th>
                <th className="px-4 py-3">Creator Plus</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[
                ["Mạng xã hội, bảng tin, thước phim, tin nhắn realtime", "Đầy đủ", "Đầy đủ", "Đầy đủ"],
                ["Trải nghiệm không cần đăng nhập trước", "Có", "Có", "Có"],
                ["Thư viện mẫu Slide & Word", `${FREE_TEMPLATE_COUNT} mẫu miễn phí`, `${TOTAL_TEMPLATE_COUNT} mẫu, gồm ${PRO_TEMPLATE_COUNT} mẫu Pro`, `${TOTAL_TEMPLATE_COUNT} mẫu, gồm ${PRO_TEMPLATE_COUNT} mẫu Pro`],
                ["Tạo nhanh từ văn bản, tự chia trang & xuất .pptx/.docx thật", "Có", "Có", "Có"],
                ["Số trang tối đa mỗi tài liệu", "15 trang", "50 trang", "100 trang"],
                ["Lưu trữ tài liệu Studio trên đám mây (Supabase)", "3 tài liệu", "50 tài liệu", "1.000 tài liệu"],
                ["12 bảng màu, 12 phong cách và bảng dữ liệu", "Đầy đủ", "Đầy đủ", "Đầy đủ"],
                ["Academy Pro · Pentest nâng cao", "—", "—", "2 khóa"],
                ["Huy hiệu trên hồ sơ & bảng tin", "—", "Slide Pro", "Creator+"],
              ].map(([label, freeVal, proVal, plusVal]) => (
                <tr key={label} className="hover:bg-muted/20">
                  <td className="px-6 py-3 font-medium">{label}</td>
                  <td className="px-4 py-3 text-muted-foreground">{freeVal}</td>
                  <td className="px-4 py-3 font-semibold text-violet-700 dark:text-violet-300">
                    {proVal}
                  </td>
                  <td className="px-4 py-3 font-medium">{plusVal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      </>}
      {entitlement.isAuthenticated ? (
        <section className="rounded-3xl border bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Clock className="h-5 w-5 text-primary" aria-hidden="true" />
                Lịch sử yêu cầu nâng hạng của bạn
              </h2>
              <p className="text-xs text-muted-foreground">
                Theo dõi trạng thái xét duyệt và kích hoạt gói trực tiếp từ quản trị viên.
              </p>
            </div>
            {entitlement.isAdmin ? (
              <Link href="/admin" className={buttonVariants({ variant: "outline", size: "sm" })}>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Mở trang duyệt quản trị
              </Link>
            ) : null}
          </div>

          {requests.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Bạn chưa gửi yêu cầu nâng hạng nào.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {requests.map((req) => {
                const st = statusMap[req.status] ?? statusMap.pending;
                return (
                  <li
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3 text-sm"
                  >
                    <div className="space-y-0.5">
                      <p className="font-semibold">
                        Gói {planNames.get(req.plan_code) ?? req.plan_code} ·{" "}
                        {req.billing_cycle === "yearly" ? "Theo năm" : "Theo tháng"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Gửi lúc {formatDateTime(req.created_at)}
                        {req.contact_note ? ` · Ghi chú: ${req.contact_note}` : ""}
                      </p>
                      {req.admin_note ? (
                        <p className="text-xs text-primary">Phản hồi quản trị: {req.admin_note}</p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={st.tone}>{st.label}</Badge>
                      {req.status === "pending" ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={pending}
                          onClick={() => handleCancel(req.id)}
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          Hủy
                        </Button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}

      <Dialog open={Boolean(selectedPlan)} onOpenChange={(open) => !open && setSelectedPlan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" aria-hidden="true" />
              Yêu cầu nâng hạng gói {selectedPlan?.name}
            </DialogTitle>
            <DialogDescription>
              Gói {selectedPlan?.name} ({cycle === "yearly" ? "Theo năm" : "Theo tháng"}:{" "}
              <strong>
                {selectedPlan
                  ? formatVnd(
                      cycle === "yearly"
                        ? selectedPlan.price_yearly_vnd
                        : selectedPlan.price_monthly_vnd,
                    )
                  : ""}
              </strong>
              ). Hệ thống chưa thu tiền thẻ tự động — quản trị viên sẽ xác nhận và kích hoạt gói
              trực tiếp trên cơ sở dữ liệu cho tài khoản của bạn.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitRequest} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="upgrade-contact-note">
                Thông tin liên hệ / ghi chú (Zalo, SĐT hoặc mục đích sử dụng)
              </Label>
              <Textarea
                id="upgrade-contact-note"
                rows={3}
                maxLength={500}
                placeholder="Ví dụ: Mình cần kích hoạt gói Slide Pro để làm bài thuyết trình khóa luận..."
                value={contactNote}
                onChange={(e) => setContactNote(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedPlan(null)}
                disabled={pending}
              >
                Đóng
              </Button>
              <Button type="submit" variant="gradient" disabled={pending}>
                {pending ? "Đang gửi..." : "Gửi yêu cầu kích hoạt"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
