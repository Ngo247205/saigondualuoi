import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, GraduationCap, ShieldCheck } from "lucide-react";
import { AdminMfaGate } from "@/components/admin/admin-mfa-gate";
import { buttonVariants } from "@/components/ui/button";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ROOM_PLANS, getAcademyStats } from "@/lib/academy/curriculum";

export const metadata: Metadata = {
  title: "Quản trị học liệu Academy",
  robots: { index: false, follow: false },
};

export default async function AdminAcademyPage() {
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

  const stats = getAcademyStats();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border bg-card p-6">
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Quản trị học liệu · Xác minh AAL2
          </p>
          <h1 className="text-2xl font-extrabold">Bảng điều phối {stats.totalPlannedRooms} phòng thực hành</h1>
          <p className="text-sm text-muted-foreground">
            Quy trình biên soạn → kiểm duyệt → phát hành phiên bản sẽ nối DB ở mốc M2. Dưới đây là
            trạng thái kiểm kê thực tế của {stats.totalPlannedRooms} phòng thuộc {stats.totalPaths} lộ trình.
          </p>
        </div>
        <Link href="/admin" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Trung tâm quản trị chung
        </Link>
      </header>

      <section className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Phòng mở thử M1", value: stats.openRoomsCount },
          { label: "Phòng kế hoạch (M3–M4)", value: stats.totalPlannedRooms - stats.openRoomsCount },
          { label: "Phòng An toàn thông tin", value: stats.securityPlannedRooms },
          { label: "Lộ trình / Khóa dự kiến", value: `${stats.totalPaths} / ${stats.plannedCourses}` },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">{card.label}</p>
            <p className="mt-1 font-mono text-2xl font-extrabold">{card.value}</p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <GraduationCap className="h-4 w-4 text-teal-600" aria-hidden="true" />
            Danh mục {stats.totalPlannedRooms} phòng theo mã &amp; mốc xuất bản
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b bg-muted/40 text-muted-foreground">
                <th className="px-4 py-2.5">Mã</th>
                <th className="px-4 py-2.5">Khóa</th>
                <th className="px-4 py-2.5">Tên phòng</th>
                <th className="px-4 py-2.5">Phút</th>
                <th className="px-4 py-2.5">Mốc</th>
                <th className="px-4 py-2.5">Trạng thái</th>
                <th className="px-4 py-2.5">Xem thử</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {ROOM_PLANS.map((room) => (
                <tr key={room.id} className="hover:bg-muted/20">
                  <td className="px-4 py-2.5 font-mono font-bold">{room.id}</td>
                  <td className="px-4 py-2.5">{room.course}</td>
                  <td className="px-4 py-2.5 font-medium">{room.title}</td>
                  <td className="px-4 py-2.5 font-mono">{room.minutes}</td>
                  <td className="px-4 py-2.5">{room.milestone}</td>
                  <td className="px-4 py-2.5">
                    {room.status === "published" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Mở thử M1
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Kế hoạch
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/learn/rooms/${room.slug}`}
                      className="font-semibold text-teal-700 hover:underline dark:text-teal-300"
                    >
                      Mở phòng
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
