import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminDashboard, type AdminReportRow, type AdminSupportRow, type AdminUserRow } from "@/components/admin/admin-dashboard";
import { AdminMfaGate } from "@/components/admin/admin-mfa-gate";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSubscriptionPlans } from "@/lib/subscriptions";
import type { AdminAuditLogDTO, UpgradeRequestDTO } from "@/lib/types";

export const metadata: Metadata = { title: "Trung tâm quản trị" };

export default async function AdminPage() {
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

  const [
    { data: profilesData },
    { data: subsData },
    { data: docsData },
    { count: totalPosts },
    { data: requestsData },
    { data: reportsData },
    { data: supportData },
    { data: auditData },
    plans,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, display_name, avatar_url, is_admin, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("user_subscriptions")
      .select("user_id, plan_code, status, billing_cycle, expires_at"),
    supabase.from("studio_documents").select("id, user_id"),
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase
      .from("upgrade_requests")
      .select(
        "id, user_id, plan_code, billing_cycle, contact_note, status, admin_note, reviewed_by, reviewed_at, created_at, user:profiles!upgrade_requests_user_id_fkey(id, username, display_name, avatar_url)",
      )
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("reports")
      .select(
        "id, target_type, target_id, reason, details, status, created_at, reporter:profiles!reports_reporter_id_fkey(id, username, display_name, avatar_url)",
      )
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("support_tickets")
      .select("id, user_id, sender_name, contact, category, subject, message, page_url, status, admin_reply, replied_at, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("admin_audit_logs")
      .select(
        "id, admin_id, action, target_type, target_id, details, created_at, admin:profiles!admin_audit_logs_admin_id_fkey(id, username, display_name, avatar_url)",
      )
      .order("created_at", { ascending: false })
      .limit(50),
    getSubscriptionPlans(),
  ]);

  const subByUser = new Map<string, any>((subsData ?? []).map((row: any) => [row.user_id, row]));
  const docCountByUser = new Map<string, number>();
  for (const doc of docsData ?? []) {
    const uid = (doc as any).user_id as string;
    docCountByUser.set(uid, (docCountByUser.get(uid) ?? 0) + 1);
  }

  const users: AdminUserRow[] = (profilesData ?? []).map((p: any) => {
    const sub = subByUser.get(p.id);
    return {
      id: p.id,
      username: p.username,
      display_name: p.display_name,
      avatar_url: p.avatar_url,
      is_admin: Boolean(p.is_admin),
      created_at: p.created_at,
      plan_code: sub?.plan_code ?? "free",
      plan_status: sub?.status ?? "active",
      billing_cycle: sub?.billing_cycle ?? "monthly",
      expires_at: sub?.expires_at ?? null,
      cloud_docs: docCountByUser.get(p.id) ?? 0,
    };
  });

  const requests = (requestsData ?? []) as unknown as UpgradeRequestDTO[];
  const reports = (reportsData ?? []) as unknown as AdminReportRow[];
  const supportTickets = (supportData ?? []) as unknown as AdminSupportRow[];
  const auditLogs = (auditData ?? []) as unknown as AdminAuditLogDTO[];

  return (
    <AdminDashboard
      currentAdminId={profile.id}
      stats={{
        totalUsers: users.length,
        totalPosts: totalPosts ?? 0,
        totalCloudDocs: (docsData ?? []).length,
        pendingRequests: requests.filter((r) => r.status === "pending").length,
        openReports: reports.filter((r) => r.status === "open").length,
        openSupport: supportTickets.filter((t) => t.status === "open" || t.status === "in_progress").length,
      }}
      initialUsers={users}
      initialRequests={requests}
      initialPlans={plans}
      initialReports={reports}
      initialSupportTickets={supportTickets}
      initialAuditLogs={auditLogs}
    />
  );
}
