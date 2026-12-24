"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Cloud,
  Crown,
  Database,
  FileText,
  Headphones,
  History,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  adminReviewUpgradeRequestAction,
  adminSetUserPlanAction,
  adminToggleAdminRoleAction,
  adminUpdatePlanAction,
  adminUpdateReportStatusAction,
} from "@/app/actions/admin";
import { adminReplySupportTicketAction } from "@/app/actions/support";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateTime } from "@/lib/format";
import { formatVnd } from "@/lib/studio-plans";
import type { AdminAuditLogDTO, SubscriptionPlanDTO, UpgradeRequestDTO } from "@/lib/types";

export interface AdminUserRow {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  is_admin: boolean;
  created_at: string;
  plan_code: string;
  plan_status: string;
  billing_cycle: string;
  expires_at: string | null;
  cloud_docs: number;
}

export interface AdminReportRow {
  id: string;
  target_type: string;
  target_id: string;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
  reporter: { id: string; username: string; display_name: string; avatar_url: string | null } | null;
}

export interface AdminSupportRow {
  id: string;
  user_id: string | null;
  sender_name: string;
  contact: string;
  category: string;
  subject: string;
  message: string;
  page_url: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  admin_reply: string;
  replied_at: string | null;
  created_at: string;
}

type TabKey = "requests" | "support" | "users" | "plans" | "reports" | "audit";

export function AdminDashboard({
  currentAdminId,
  stats,
  initialUsers,
  initialRequests,
  initialPlans,
  initialReports,
  initialSupportTickets = [],
  initialAuditLogs,
}: {
  currentAdminId: string;
  stats: {
    totalUsers: number;
    totalPosts: number;
    totalCloudDocs: number;
    pendingRequests: number;
    openReports: number;
    openSupport: number;
  };
  initialUsers: AdminUserRow[];
  initialRequests: UpgradeRequestDTO[];
  initialPlans: SubscriptionPlanDTO[];
  initialReports: AdminReportRow[];
  initialSupportTickets?: AdminSupportRow[];
  initialAuditLogs: AdminAuditLogDTO[];
}) {
  const [tab, setTab] = React.useState<TabKey>("requests");
  const [users, setUsers] = React.useState(initialUsers);
  const [requests, setRequests] = React.useState(initialRequests);
  const [plans, setPlans] = React.useState(initialPlans);
  const [reports, setReports] = React.useState(initialReports);
  const [supportTickets, setSupportTickets] = React.useState(initialSupportTickets);
  const [replyByTicket, setReplyByTicket] = React.useState<Record<string, string>>({});
  const [userSearch, setUserSearch] = React.useState("");
  const [noteByRequest, setNoteByRequest] = React.useState<Record<string, string>>({});
  const [pending, startTransition] = React.useTransition();

  const filteredUsers = React.useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.display_name.toLowerCase().includes(q) ||
        u.plan_code.toLowerCase().includes(q),
    );
  }, [users, userSearch]);

  const handleReview = (requestId: string, decision: "approved" | "rejected") => {
    const adminNote = noteByRequest[requestId] ?? "";
    startTransition(async () => {
      const res = await adminReviewUpgradeRequestAction({ requestId, decision, adminNote });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: decision, admin_note: adminNote } : r)),
      );
      if (decision === "approved") {
        const req = requests.find((r) => r.id === requestId);
        if (req) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === req.user_id
                ? { ...u, plan_code: req.plan_code, plan_status: "active", billing_cycle: req.billing_cycle }
                : u,
            ),
          );
        }
      }
      toast.success(res.message ?? "Đã xử lý yêu cầu.");
    });
  };

  const handleSetPlan = (
    targetUserId: string,
    planCode: "free" | "slide_pro" | "creator_plus",
    billingCycle: "monthly" | "yearly" | "lifetime",
  ) => {
    startTransition(async () => {
      const res = await adminSetUserPlanAction({
        targetUserId,
        planCode,
        billingCycle,
        notes: "Cập nhật trực tiếp từ Trung tâm quản trị",
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUserId
            ? { ...u, plan_code: planCode, plan_status: "active", billing_cycle: billingCycle }
            : u,
        ),
      );
      toast.success(res.message ?? "Đã cập nhật gói.");
    });
  };

  const handleToggleAdmin = (targetUserId: string, nextAdmin: boolean) => {
    startTransition(async () => {
      const res = await adminToggleAdminRoleAction({ targetUserId, isAdmin: nextAdmin });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUserId ? { ...u, is_admin: nextAdmin } : u)),
      );
      toast.success(res.message ?? "Đã cập nhật quyền.");
    });
  };

  const handleReportStatus = (reportId: string, status: "reviewing" | "resolved" | "dismissed") => {
    startTransition(async () => {
      const res = await adminUpdateReportStatusAction({ reportId, status });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
      toast.success(res.message ?? "Đã cập nhật báo cáo.");
    });
  };

  const handleSavePlan = (plan: SubscriptionPlanDTO) => {
    startTransition(async () => {
      const res = await adminUpdatePlanAction({
        code: plan.code as "free" | "slide_pro" | "creator_plus",
        priceMonthlyVnd: plan.price_monthly_vnd,
        priceYearlyVnd: plan.price_yearly_vnd,
        maxSlides: plan.max_slides,
        maxCloudDocs: plan.max_cloud_docs,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Đã lưu cấu hình gói.");
    });
  };

  const handleReplySupport = (
    ticketId: string,
    status: "open" | "in_progress" | "resolved" | "closed",
  ) => {
    const existing = supportTickets.find((t) => t.id === ticketId);
    const adminReply = replyByTicket[ticketId] ?? existing?.admin_reply ?? "";
    startTransition(async () => {
      const res = await adminReplySupportTicketAction({ ticketId, status, adminReply });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setSupportTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status, admin_reply: adminReply } : t)),
      );
      toast.success(res.message ?? "Đã cập nhật hỗ trợ.");
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-10">
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border bg-card p-6 shadow-sm">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            saigondualuoi · Trung tâm quản trị cơ sở dữ liệu
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Quản lý người dùng, Slide Pro & kiểm duyệt</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Dữ liệu đồng bộ trực tiếp với Supabase Postgres. Mọi thao tác quản trị được ghi vào nhật
            ký kiểm tra và không truy cập tin nhắn riêng tư của người dùng.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/pricing"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold hover:bg-accent"
          >
            <Crown className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            Xem trang gói Pro
          </Link>
          <Link
            href="/admin/reports"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold hover:bg-accent"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Trang báo cáo đầy đủ
          </Link>
        </div>
      </header>

      <section aria-label="Thống kê tổng quan" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: "Tổng tài khoản", value: stats.totalUsers, icon: Users, tone: "text-violet-500" },
          { label: "Bài viết & video", value: stats.totalPosts, icon: FileText, tone: "text-blue-500" },
          { label: "Tài liệu Studio mây", value: stats.totalCloudDocs, icon: Cloud, tone: "text-cyan-500" },
          { label: "Yêu cầu Pro chờ duyệt", value: stats.pendingRequests, icon: Crown, tone: "text-amber-500" },
          { label: "Hỗ trợ chờ xử lý", value: stats.openSupport, icon: Headphones, tone: "text-emerald-500" },
          { label: "Báo cáo đang mở", value: stats.openReports, icon: ShieldAlert, tone: "text-rose-500" },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{item.label}</span>
              <item.icon className={`h-4 w-4 ${item.tone}`} aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-extrabold">{item.value}</p>
          </div>
        ))}
      </section>

      <nav
        aria-label="Mục quản trị"
        className="flex flex-wrap gap-2 rounded-2xl border bg-card p-2 shadow-sm"
      >
        {(
          [
            ["requests", `Yêu cầu nâng hạng (${requests.filter((r) => r.status === "pending").length})`, Crown],
            ["support", `Hỗ trợ (${supportTickets.filter((t) => t.status === "open" || t.status === "in_progress").length})`, Headphones],
            ["users", `Người dùng & gói (${users.length})`, Users],
            ["plans", `Cấu hình gói Pro (${plans.length})`, Database],
            ["reports", `Báo cáo (${reports.filter((r) => r.status === "open").length})`, ShieldAlert],
            ["audit", `Nhật ký (${initialAuditLogs.length})`, History],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
              tab === key
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      {tab === "requests" && (
        <section className="space-y-3 rounded-3xl border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-bold">Duyệt yêu cầu nâng hạng Slide Pro & Creator Plus</h2>
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có yêu cầu nâng hạng nào.</p>
          ) : (
            <ul className="space-y-3">
              {requests.map((req) => (
                <li key={req.id} className="rounded-2xl border bg-muted/20 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={req.user?.avatar_url}
                        name={req.user?.display_name ?? "Người dùng"}
                        size="sm"
                      />
                      <div>
                        <p className="text-sm font-semibold">
                          {req.user?.display_name ?? "Người dùng"}{" "}
                          <span className="font-normal text-muted-foreground">
                            @{req.user?.username ?? req.user_id.slice(0, 8)}
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Gói yêu cầu: <strong>{req.plan_code}</strong> ({req.billing_cycle === "yearly" ? "Theo năm" : "Theo tháng"}) ·{" "}
                          {formatDateTime(req.created_at)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={req.status === "pending" ? "warning" : "secondary"}>
                      {req.status}
                    </Badge>
                  </div>
                  {req.contact_note ? (
                    <p className="mt-2 rounded-xl bg-card px-3 py-2 text-xs text-muted-foreground">
                      Ghi chú khách hàng: {req.contact_note}
                    </p>
                  ) : null}
                  {req.status === "pending" ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Input
                        placeholder="Ghi chú duyệt / lý do từ chối (tùy chọn)..."
                        value={noteByRequest[req.id] ?? ""}
                        onChange={(e) =>
                          setNoteByRequest((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        className="max-w-md text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="gradient"
                        disabled={pending}
                        onClick={() => handleReview(req.id, "approved")}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Duyệt & kích hoạt
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pending}
                        onClick={() => handleReview(req.id, "rejected")}
                      >
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        Từ chối
                      </Button>
                    </div>
                  ) : req.admin_note ? (
                    <p className="mt-2 text-xs text-primary">Phản hồi đã lưu: {req.admin_note}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "support" && (
        <section className="space-y-3 rounded-3xl border bg-card p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Headphones className="h-5 w-5 text-emerald-500" aria-hidden="true" />
            Hộp thư hỗ trợ khách hàng (Khách & Thành viên)
          </h2>
          {supportTickets.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có yêu cầu hỗ trợ nào.</p>
          ) : (
            <ul className="space-y-3">
              {supportTickets.map((ticket) => (
                <li key={ticket.id} className="rounded-2xl border bg-muted/20 p-4 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{ticket.subject}</p>
                      <p className="text-xs text-muted-foreground">
                        Từ <strong>{ticket.sender_name}</strong> · Liên hệ:{" "}
                        <strong>{ticket.contact}</strong> · Nhóm: {ticket.category} ·{" "}
                        {formatDateTime(ticket.created_at)}
                        {ticket.page_url ? ` · Trang: ${ticket.page_url}` : ""}
                      </p>
                    </div>
                    <Badge variant={ticket.status === "resolved" ? "secondary" : "warning"}>
                      {ticket.status}
                    </Badge>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap rounded-xl bg-card px-3 py-2 text-xs">
                    {ticket.message}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Input
                      placeholder="Nhập phản hồi cho người dùng..."
                      value={replyByTicket[ticket.id] ?? ticket.admin_reply ?? ""}
                      onChange={(e) =>
                        setReplyByTicket((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                      }
                      className="max-w-lg text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => handleReplySupport(ticket.id, "in_progress")}
                    >
                      Đang xử lý
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="gradient"
                      disabled={pending}
                      onClick={() => handleReplySupport(ticket.id, "resolved")}
                    >
                      Gửi phản hồi & Hoàn tất
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "users" && (
        <section className="space-y-4 rounded-3xl border bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Quản lý tài khoản & hạng gói dịch vụ</h2>
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Tìm tên, @username hoặc gói..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-muted-foreground">
                  <th className="py-2.5 pr-4">Người dùng</th>
                  <th className="px-3 py-2.5">Gói hiện tại</th>
                  <th className="px-3 py-2.5">Tài liệu mây</th>
                  <th className="px-3 py-2.5">Chuyển gói nhanh</th>
                  <th className="pl-3 py-2.5">Quyền</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="align-middle">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={u.avatar_url} name={u.display_name} size="sm" />
                        <div>
                          <Link href={`/profile/${u.username}`} className="font-semibold hover:underline">
                            {u.display_name}
                          </Link>
                          <p className="text-xs text-muted-foreground">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant={u.plan_code === "free" ? "outline" : "secondary"}>
                        {u.plan_code}
                      </Badge>
                      <span className="ml-1.5 text-xs text-muted-foreground">{u.billing_cycle}</span>
                    </td>
                    <td className="px-3 py-3 text-xs font-medium">{u.cloud_docs} bài</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={u.plan_code === "free" ? "secondary" : "outline"}
                          disabled={pending}
                          onClick={() => handleSetPlan(u.id, "free", "monthly")}
                        >
                          Miễn phí
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={u.plan_code === "slide_pro" ? "gradient" : "outline"}
                          disabled={pending}
                          onClick={() => handleSetPlan(u.id, "slide_pro", "monthly")}
                        >
                          Slide Pro (30d)
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={u.plan_code === "creator_plus" ? "gradient" : "outline"}
                          disabled={pending}
                          onClick={() => handleSetPlan(u.id, "creator_plus", "yearly")}
                        >
                          Creator+ (1 năm)
                        </Button>
                      </div>
                    </td>
                    <td className="pl-3 py-3">
                      {u.id === currentAdminId ? (
                        <Badge variant="secondary">
                          <ShieldCheck className="mr-1 h-3 w-3" />
                          Admin (Bạn)
                        </Badge>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={pending}
                          onClick={() => handleToggleAdmin(u.id, !u.is_admin)}
                        >
                          {u.is_admin ? "Gỡ Admin" : "Cấp Admin"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "plans" && (
        <section className="space-y-4 rounded-3xl border bg-card p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold">Cấu hình giá & hạn mức gói Slide Pro (Database trực tiếp)</h2>
            <p className="text-xs text-muted-foreground">
              Thay đổi tại đây cập nhật ngay bảng <code>subscription_plans</code> trên trang /pricing và hạn mức Studio.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((plan, index) => (
              <div key={plan.code} className="space-y-3 rounded-2xl border p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">{plan.name}</h3>
                  <Badge variant="outline">{plan.code}</Badge>
                </div>
                <div className="space-y-2 text-xs">
                  <label className="block space-y-1">
                    <span className="text-muted-foreground">
                      Giá tháng (VND) · Hiện tại: {formatVnd(plan.price_monthly_vnd)}
                    </span>
                    <Input
                      type="number"
                      min={0}
                      value={plan.price_monthly_vnd}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setPlans((prev) =>
                          prev.map((p, i) => (i === index ? { ...p, price_monthly_vnd: val } : p)),
                        );
                      }}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-muted-foreground">
                      Giá năm (VND) · Hiện tại: {formatVnd(plan.price_yearly_vnd)}
                    </span>
                    <Input
                      type="number"
                      min={0}
                      value={plan.price_yearly_vnd}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setPlans((prev) =>
                          prev.map((p, i) => (i === index ? { ...p, price_yearly_vnd: val } : p)),
                        );
                      }}
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="text-muted-foreground">Tối đa slide</span>
                      <Input
                        type="number"
                        min={5}
                        max={200}
                        value={plan.max_slides}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 15;
                          setPlans((prev) =>
                            prev.map((p, i) => (i === index ? { ...p, max_slides: val } : p)),
                          );
                        }}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-muted-foreground">Tối đa bài mây</span>
                      <Input
                        type="number"
                        min={0}
                        max={10000}
                        value={plan.max_cloud_docs}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setPlans((prev) =>
                            prev.map((p, i) => (i === index ? { ...p, max_cloud_docs: val } : p)),
                          );
                        }}
                      />
                    </label>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="w-full"
                  disabled={pending}
                  onClick={() => handleSavePlan(plan)}
                >
                  Lưu thay đổi gói {plan.name}
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "reports" && (
        <section className="space-y-3 rounded-3xl border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-bold">Xử lý báo cáo vi phạm</h2>
          {reports.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có báo cáo vi phạm nào.</p>
          ) : (
            <ul className="space-y-3">
              {reports.map((report) => (
                <li key={report.id} className="rounded-2xl border bg-muted/20 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">
                      [{report.target_type}] {report.reason}
                    </p>
                    <Badge variant={report.status === "open" ? "warning" : "outline"}>
                      {report.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Người báo cáo: {report.reporter?.display_name ?? "Ẩn danh"} ·{" "}
                    {formatDateTime(report.created_at)}
                  </p>
                  {report.details ? <p className="mt-2 text-xs">{report.details}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => handleReportStatus(report.id, "reviewing")}
                    >
                      Đang xem xét
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="default"
                      disabled={pending}
                      onClick={() => handleReportStatus(report.id, "resolved")}
                    >
                      Đánh dấu đã xử lý
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={pending}
                      onClick={() => handleReportStatus(report.id, "dismissed")}
                    >
                      Bỏ qua
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "audit" && (
        <section className="space-y-3 rounded-3xl border bg-card p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Clock className="h-5 w-5 text-primary" aria-hidden="true" />
            Nhật ký hoạt động quản trị (bất biến)
          </h2>
          {initialAuditLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có thao tác quản trị nào được ghi nhận.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {initialAuditLogs.map((log) => (
                <li key={log.id} className="rounded-xl border bg-muted/20 px-3.5 py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">
                      {log.admin?.display_name ?? "Quản trị viên"} → <code>{log.action}</code> ({log.target_type})
                    </span>
                    <span className="text-muted-foreground">{formatDateTime(log.created_at)}</span>
                  </div>
                  <p className="mt-1 truncate text-muted-foreground">
                    Đối tượng: {log.target_id} · {JSON.stringify(log.details)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
