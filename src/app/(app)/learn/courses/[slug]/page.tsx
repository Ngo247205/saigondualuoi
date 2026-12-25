import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, Clock, FileCheck2, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { DuolingoPathMap } from "@/components/academy/duolingo-path-map";
import { PathIllustration } from "@/components/academy/visual-illustrations";
import {
  LEVEL_LABELS,
  getCourseBySlug,
  getCourseSkills,
  getPathBySlug,
  getRoomsForCourse,
} from "@/lib/academy/curriculum";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  return { title: course ? course.title : "Khóa học" };
}

export default async function LearningCoursePage({ params }: { params: Params }) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) notFound();
  if (course.code.startsWith("LAB")) redirect("/learn/pro/"+course.slug);

  const path = getPathBySlug(course.pathSlug);
  const rooms = getRoomsForCourse(course.code);
  const openRooms = rooms.filter((r) => r.status === "published");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href={path ? `/learn/paths/${path.slug}` : "/learn"}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại {path?.shortTitle ?? "Học tập"}
      </Link>

      {/* Compact Visual Course Banner */}
      <header className="flex flex-wrap items-center gap-4 rounded-3xl border bg-card p-6">
        <PathIllustration slug={course.pathSlug} className="h-16 w-16 shrink-0" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded bg-teal-500/15 px-2 py-0.5 font-mono font-extrabold text-teal-700 dark:text-teal-300">
              {course.code}
            </span>
            <span className="rounded bg-muted px-2 py-0.5 font-semibold">
              {LEVEL_LABELS[course.level]}
            </span>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />~{course.estimatedMinutes}p
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">{course.title}</h1>
          <p className="text-xs text-muted-foreground">{course.deliverable}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {getCourseSkills(course).map((skill) => (
              <span
                key={skill}
                className="rounded-lg border bg-muted/40 px-2 py-0.5 text-[11px] font-semibold"
              >
                ✓ {skill}
              </span>
            ))}
          </div>
        </div>
        {openRooms[0] ? (
          <Link
            href={`/learn/rooms/${openRooms[0].slug}`}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-teal-700 border-b-4 bg-teal-600 px-4 py-2.5 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Bắt đầu {openRooms[0].id}
          </Link>
        ) : null}
      </header>

      {/* Duolingo-Style Winding S-Curve Stepping-Stone Path */}
      <section className="rounded-3xl border bg-card p-6">
        <h2 className="text-center text-base font-extrabold">
          Bản đồ bài học ({rooms.length > 0 ? `${openRooms.length}/${rooms.length} phòng mở thử` : "Kế hoạch M5"})
        </h2>
        {rooms.length === 0 ? (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Các phòng thực hành của khóa {course.code} đang được biên soạn cho đợt M5.
          </p>
        ) : (
          <DuolingoPathMap
            courseCode={course.code}
            rooms={rooms}
            hasProjectAndExam={Boolean(course.projectSummary || course.examSummary)}
          />
        )}
      </section>

      {/* Compact Milestone Summary */}
      {course.projectSummary || course.examSummary ? (
        <section className="grid gap-3 sm:grid-cols-2">
          {course.projectSummary ? (
            <div className="rounded-2xl border bg-card p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-foreground">
                <FileCheck2 className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Dự án cuối khóa (≥ 75/100)
              </p>
              <p className="mt-1 leading-relaxed text-muted-foreground">{course.projectSummary}</p>
            </div>
          ) : null}
          {course.examSummary ? (
            <div className="rounded-2xl border bg-card p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-foreground">
                <Award className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Kỳ thi &amp; Chứng nhận nội bộ
              </p>
              <p className="mt-1 leading-relaxed text-muted-foreground">{course.examSummary}</p>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
