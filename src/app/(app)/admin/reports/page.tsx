import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { AdminMfaGate } from "@/components/admin/admin-mfa-gate";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Quản trị báo cáo" };

const targetLabels: Record<string, string> = {
  post: "Bài viết",
  user: "Tài khoản",
  comment: "Bình luận",
  message: "Tin nhắn",
};

const statusLabels: Record<string, string> = {
  open: "Mới",
  reviewing: "Đang xem xét",
  resolved: "Đã xử lý",
  dismissed: "Bỏ qua",
};

export default async function AdminReportsPage() {
  const profile = await requireProfile();
  if (!profile.is_admin) notFound();

  const supabase = await createClient();
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") {
    const { data: factors } = await supabase.auth.mfa.listFactors();
    const verified = (factors?.totp ?? []).find((f) => f.status === "verified");
    return (
      <AdminMfaGate
        hasVerifiedFactor={Boolean(verified)}
        verifiedFactorId={verified?.id ?? null}
      />
    );
  }
  const { data } = await supabase
    .from("reports")
    .select(
      "id, target_type, target_id, reason, details, status, created_at, reporter:profiles!reports_reporter_id_fkey(id, username, display_name, avatar_url)",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const reports = (data ?? []) as any[];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          Quản trị báo cáo
        </h1>
        <p className="text-sm text-muted-foreground">
          Chỉ tài khoản có cờ quản trị mới đọc được danh sách này. MVP hiển thị để xem xét,
          chưa có công cụ xử lý hàng loạt.
        </p>
      </div>

      {reports.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="Không có báo cáo"
          description="Khi người dùng báo cáo nội dung, báo cáo sẽ xuất hiện tại đây."
        />
      ) : (
        <ul className="space-y-3">
          {reports.map((report) => (
            <li key={report.id} className="rounded-2xl border bg-card p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Avatar
                    src={report.reporter?.avatar_url}
                    name={report.reporter?.display_name ?? "Người báo cáo"}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-semibold">
                      {report.reporter?.display_name ?? "Người dùng"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {report.reporter?.username ? `@${report.reporter.username} · ` : ""}
                      {formatDateTime(report.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{targetLabels[report.target_type] ?? report.target_type}</Badge>
                  <Badge variant={report.status === "open" ? "warning" : "outline"}>
                    {statusLabels[report.status] ?? report.status}
                  </Badge>
                </div>
              </div>

              <p className="mt-3 text-sm font-medium">{report.reason}</p>
              {report.details ? (
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                  {report.details}
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                <Link
                  href={
                    report.target_type === "post"
                      ? `/posts/${report.target_id}`
                      : `/notifications`
                  }
                  className="font-medium text-primary hover:underline"
                >
                  Mở nội dung bị báo cáo
                </Link>
                <span className="text-muted-foreground">
                  Mã đối tượng: {report.target_id}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
