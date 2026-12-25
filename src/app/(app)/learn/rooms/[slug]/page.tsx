import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { RoomPlayer } from "@/components/academy/room-player";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { getCourseByCode, getRoomPlanBySlug } from "@/lib/academy/curriculum";
import { getM1RoomContent } from "@/lib/academy/m1-rooms";

type Params = Promise<{ slug: string }>;

const M1_NEXT_MAP: Record<string, { slug: string; title: string }> = {
  "web1-01": { slug: "js1-01", title: "JS1-01 · Tính thời gian học (JavaScript)" },
  "js1-01": { slug: "sec1-01", title: "SEC1-01 · Giữ quyền truy cập khi đổi điện thoại" },
  "sec1-01": { slug: "vapt1-01", title: "VAPT1-01 · Báo cáo lỗ hổng IDOR chuẩn Test IO" },
  "vapt1-01": { slug: "ai1-01", title: "AI1-01 · Tách dữ liệu & Huấn luyện Model AI" },
  "ai1-01": { slug: "wifi1-01", title: "WIFI1-01 · Kiểm định Wi-Fi PRO (Airgorah-Inspired)" },
  "wifi1-01": { slug: "web1-01", title: "WEB1-01 · Trang học đầu tiên (HTML)" },
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const plan = getRoomPlanBySlug(slug);
  return {
    title: plan ? `${plan.id} · ${plan.title}` : "Phòng thực hành",
  };
}

export default async function LearningRoomPage({ params }: { params: Params }) {
  const { slug } = await params;
  const plan = getRoomPlanBySlug(slug);
  if (!plan) notFound();
  if (plan.course.startsWith("LAB")) redirect("/learn/pro/"+getCourseByCode(plan.course)!.slug);

  const course = getCourseByCode(plan.course);
  const m1Content = getM1RoomContent(plan.slug);

  if (m1Content) {
    const profile = isSupabaseConfigured ? await getCurrentProfile() : null;
    const nextRoom = M1_NEXT_MAP[m1Content.slug];
    return (
      <RoomPlayer
        room={m1Content}
        courseTitle={course?.title ?? plan.course}
        courseSlug={course?.slug ?? plan.course.toLowerCase()}
        userId={profile?.id ?? null}
        nextRoomSlug={nextRoom?.slug}
        nextRoomTitle={nextRoom?.title}
      />
    );
  }

  // Honest specification preview for planned rooms (never fake empty exercises)
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        href={course ? `/learn/courses/${course.slug}` : "/learn/catalog"}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại {course?.code ?? "Danh mục"}
      </Link>

      <section className="space-y-4 rounded-3xl border bg-card p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded bg-muted px-2 py-0.5 font-mono font-bold">{plan.id}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-800 dark:text-amber-300">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Đang lên kế hoạch xuất bản ({plan.milestone})
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Dự kiến {plan.minutes} phút
          </span>
        </div>

        <h1 className="text-2xl font-extrabold">{plan.title}</h1>
        <p className="text-xs text-muted-foreground">
          Thuộc khóa {course?.title ?? plan.course} · Chương: {plan.module}
        </p>

        <dl className="space-y-3 rounded-2xl border bg-background p-4 text-sm">
          <div>
            <dt className="text-xs font-bold uppercase text-muted-foreground">Dữ liệu đầu vào dự kiến</dt>
            <dd className="mt-0.5 text-sm">{plan.input}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase text-muted-foreground">Nhiệm vụ thực hành</dt>
            <dd className="mt-0.5 text-sm">{plan.task}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase text-muted-foreground">Tiêu chí nghiệm thu</dt>
            <dd className="mt-0.5 text-sm">{plan.acceptance}</dd>
          </div>
        </dl>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Phòng này mới có đặc tả kế hoạch và chưa qua duyệt xuất bản nên chưa mở bài làm hoặc tính
          điểm. Bạn có thể thử các bài sau:
        </p>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/learn/rooms/web1-01"
            className={buttonVariants({ size: "sm", className: "bg-teal-600 text-white hover:bg-teal-700" })}
          >
            WEB1-01 · HTML
          </Link>
          <Link href="/learn/rooms/js1-01" className={buttonVariants({ variant: "outline", size: "sm" })}>
            JS1-01 · JavaScript
          </Link>
          <Link href="/learn/cyber" className={buttonVariants({ variant: "outline", size: "sm" })}>
            10 bài phòng thủ mạng
          </Link>
          <Link href="/learn/rooms/sec1-01" className={buttonVariants({ variant: "outline", size: "sm" })}>
            SEC1-01 · Bảo mật MFA
          </Link>
        </div>
      </section>
    </div>
  );
}
