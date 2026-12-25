import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Lock, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PathIllustration } from "@/components/academy/visual-illustrations";
import {
  LEVEL_LABELS,
  getCourseSkills,
  getCoursesForPath,
  getPathBySlug,
  getRoomsForCourse,
} from "@/lib/academy/curriculum";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const path = getPathBySlug(slug);
  return { title: path ? path.title : "Lộ trình học tập" };
}

export default async function LearningPathPage({ params }: { params: Params }) {
  const { slug } = await params;
  const path = getPathBySlug(slug);
  if (!path) notFound();
  if (path.order >= 18) redirect("/learn/pro/"+path.slug);

  const courses = getCoursesForPath(path.slug);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/learn" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Bản đồ lộ trình
        </Link>
        <Link
          href={`/learn/catalog?path=${encodeURIComponent(path.slug)}`}
          className="text-xs font-bold text-teal-700 hover:underline dark:text-teal-300"
        >
          Xem dạng danh sách →
        </Link>
      </div>

      {/* Compact Visual Header */}
      <header className="flex flex-wrap items-center gap-4 rounded-3xl border bg-card p-6">
        <PathIllustration slug={path.slug} className="h-16 w-16 shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
            Lộ trình kiểu roadmap.sh · {courses.length} chặng
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{path.title}</h1>
          <p className="text-sm text-muted-foreground">{path.summary}</p>
        </div>
      </header>

      {/* Visual Connected Flowchart Spine */}
      <section aria-label="Sơ đồ các chặng khóa học" className="relative flex flex-col items-center">
        {courses.map((course, idx) => {
          const rooms = getRoomsForCourse(course.code);
          const openRooms = rooms.filter((r) => r.status === "published");
          const isOpen = openRooms.length > 0;
          return (
            <div key={course.code} className="flex w-full flex-col items-center">
              {idx > 0 ? (
                <div className="flex flex-col items-center py-1" aria-hidden="true">
                  <span className="h-6 w-1 rounded-full bg-teal-500/40" />
                  <span className="text-xs font-bold text-teal-600 dark:text-teal-400">▼</span>
                </div>
              ) : null}

              <div
                className={`w-full rounded-3xl border-2 p-5 transition-all ${
                  isOpen
                    ? "border-teal-500/60 bg-card shadow-sm"
                    : "border-border bg-card/80"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 font-mono text-sm font-extrabold ${
                        isOpen
                          ? "border-teal-700 bg-teal-500 text-white"
                          : "border-border bg-muted text-muted-foreground"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-mono font-extrabold text-teal-700 dark:text-teal-300">
                          {course.code}
                        </span>
                        <span className="rounded bg-muted px-2 py-0.5 font-semibold">
                          {LEVEL_LABELS[course.level]}
                        </span>
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {course.estimatedMinutes}p
                        </span>
                        {isOpen ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Mở {openRooms.length}/{rooms.length} phòng
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Kế hoạch
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1 text-base font-extrabold">{course.title}</h2>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {openRooms[0] ? (
                      <Link
                        href={`/learn/rooms/${openRooms[0].slug}`}
                        className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-teal-700 border-b-4 bg-teal-600 px-3.5 py-2 text-xs font-extrabold text-white transition-transform hover:-translate-y-0.5"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        Học {openRooms[0].id}
                      </Link>
                    ) : null}
                    <Link
                      href={`/learn/courses/${course.slug}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      Bản đồ bài học
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* Detailed roadmap.sh Skill Pills for Cơ bản / Nâng cao / PRO */}
                <div className="mt-3.5 flex flex-wrap gap-1.5 border-t pt-3">
                  {getCourseSkills(course).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border bg-muted/40 px-2 py-0.5 text-[11px] font-semibold text-foreground"
                    >
                      ✓ {skill}
                    </span>
                  ))}
                </div>

                {/* Quick Room Pills inside this Course */}
                {rooms.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {rooms.map((r) => (
                      <Link
                        key={r.id}
                        href={`/learn/rooms/${r.slug}`}
                        className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-bold transition-colors ${
                          r.status === "published"
                            ? "border-teal-500/50 bg-teal-500/15 text-teal-800 hover:bg-teal-500/25 dark:text-teal-200"
                            : "bg-muted/50 text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        {r.id}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
