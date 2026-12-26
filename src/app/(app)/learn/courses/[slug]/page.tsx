import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  GitBranch,
  Play,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CourseCover, CourseIcon } from "@/components/academy/course-artwork";
import { CourseProgressStrip } from "@/components/academy/course-progress-bar";
import { DuolingoPathMap } from "@/components/academy/duolingo-path-map";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import {
  LEVEL_LABELS,
  getCourseByCode,
  getCourseBySlug,
  getCourseSkills,
  getPathBySlug,
  getRoomsForCourse,
} from "@/lib/academy/curriculum";
import {
  getCourseTaxonomy,
  getFacultyById,
  getMajorById,
  getNextCoursesFor,
  getTierMeta,
} from "@/lib/academy/taxonomy";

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
  if (course.code.startsWith("LAB")) redirect("/learn/pro/" + course.slug);

  const profile = isSupabaseConfigured ? await getCurrentProfile() : null;
  const path = getPathBySlug(course.pathSlug);
  const tax = getCourseTaxonomy(course.code);
  const faculty = getFacultyById(tax.facultyId);
  const major = getMajorById(tax.majorId);
  const tierMeta = getTierMeta(tax.tier);
  const rooms = getRoomsForCourse(course.code);
  const openRooms = rooms.filter((r) => r.status === "published");
  const prereqCourses = course.prerequisiteCourseCodes
    .map((code) => getCourseByCode(code))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const nextCourses = getNextCoursesFor(course.code);
  const crossCourses = tax.crossLinks
    .map((code) => getCourseByCode(code))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Structured Taxonomy Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Link href="/learn" className="hover:underline">
          Học tập
        </Link>
        <span>/</span>
        <Link href={`/learn/catalog?faculty=${faculty.id}`} className="hover:underline">
          {faculty.titleVi}
        </Link>
        {major ? (
          <>
            <span>/</span>
            <Link
              href={`/learn/catalog?faculty=${faculty.id}&major=${major.id}`}
              className="hover:underline"
            >
              {major.code}
            </Link>
          </>
        ) : null}
        <span>/</span>
        <span className="text-foreground">{course.code}</span>
      </nav>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/learn/catalog?faculty=${faculty.id}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Về {faculty.shortTitle}
        </Link>
        {path ? (
          <Link
            href={`/learn/paths/${path.slug}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Lộ trình {path.shortTitle}
          </Link>
        ) : null}
      </div>

      {/* Course Hero with Dedicated 16:9 Artwork + Unique Icon */}
      <header className="overflow-hidden rounded-3xl border bg-card">
        <div className="grid gap-5 p-5 md:grid-cols-[1.05fr_1fr] md:p-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CourseIcon courseCode={course.code} size={52} />
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className={`rounded-full px-2.5 py-0.5 font-bold ${faculty.badgeClass}`}>
                  {faculty.shortTitle}
                </span>
                <span className="rounded bg-muted px-2 py-0.5 font-mono font-extrabold">
                  {course.code} · {tierMeta.code}
                </span>
                <span className="rounded bg-muted px-2 py-0.5 font-semibold">
                  {LEVEL_LABELS[course.level]}
                </span>
              </div>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight">{course.title}</h1>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {tax.chapterTitle} — {course.deliverable}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Clock className="h-3.5 w-3.5 text-cyan-600" aria-hidden="true" />
                Dự tính ~{course.estimatedMinutes} phút
              </span>
              <span className="font-semibold">{tierMeta.labelVi}</span>
            </div>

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

            {/* Honest CTA: ONLY show start button when a published demo room actually exists! */}
            <div className="pt-2">
              {openRooms[0] ? (
                <Link
                  href={`/learn/rooms/${openRooms[0].slug}`}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border-2 border-cyan-800 border-b-4 bg-cyan-600 px-5 py-2 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  Học thử bài {openRooms[0].id}
                </Link>
              ) : (
                <p className="inline-block rounded-xl border border-dashed bg-muted/40 px-3.5 py-2 text-xs font-semibold text-muted-foreground">
                  Khóa học đang ở trạng thái kế hoạch — chưa mở phòng thực hành.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <CourseCover courseCode={course.code} size="lg" priority />
          </div>
        </div>
      </header>

      {/* Progress calculated from completed published rooms */}
      <CourseProgressStrip
        userId={profile?.id ?? null}
        courseCode={course.code}
        openRoomSlugs={openRooms.map((r) => r.slug)}
      />

      {/* Entry, Pass Criteria, Clickable Prerequisites & Next Courses */}
      <section className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2 rounded-2xl border bg-card p-4 text-xs">
          <p className="font-extrabold text-foreground">Đầu vào &amp; Tiêu chí qua</p>
          <p className="text-muted-foreground">
            <strong className="text-foreground">Đầu vào:</strong> {tax.entryRequirementVi}
          </p>
          <p className="text-muted-foreground">
            <strong className="text-foreground">Tiêu chí đạt:</strong> {tax.passCriteriaVi}
          </p>
          <p className="text-[11px] text-muted-foreground">{course.certificateNote}</p>
        </div>

        <div className="space-y-2.5 rounded-2xl border bg-card p-4 text-xs">
          <p className="flex items-center gap-1.5 font-extrabold text-foreground">
            <GitBranch className="h-4 w-4 text-cyan-600" aria-hidden="true" />
            Môn tiên quyết &amp; Liên kết học chéo
          </p>
          <div>
            <span className="font-semibold text-muted-foreground">Môn trước: </span>
            {prereqCourses.length === 0 ? (
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                Không bắt buộc (vào học ngay)
              </span>
            ) : (
              <span className="inline-flex flex-wrap gap-1.5">
                {prereqCourses.map((pre) => (
                  <Link
                    key={pre.code}
                    href={`/learn/courses/${pre.slug}`}
                    className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 font-mono font-bold text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300"
                  >
                    {pre.code}
                  </Link>
                ))}
              </span>
            )}
          </div>
          {nextCourses.length > 0 ? (
            <div>
              <span className="font-semibold text-muted-foreground">Môn tiếp theo: </span>
              <span className="inline-flex flex-wrap gap-1.5">
                {nextCourses.map((nxt) => (
                  <Link
                    key={nxt.code}
                    href={`/learn/courses/${nxt.slug}`}
                    className="rounded-lg border px-2 py-0.5 font-mono font-bold hover:border-cyan-500"
                  >
                    {nxt.code} →
                  </Link>
                ))}
              </span>
            </div>
          ) : null}
          {crossCourses.length > 0 ? (
            <div>
              <span className="font-semibold text-muted-foreground">Học chéo liên khoa: </span>
              <span className="inline-flex flex-wrap gap-1.5">
                {crossCourses.map((cr) => (
                  <Link
                    key={cr.code}
                    href={`/learn/courses/${cr.slug}`}
                    className="rounded-lg bg-muted px-2 py-0.5 font-mono font-semibold hover:bg-accent"
                  >
                    {cr.code}
                  </Link>
                ))}
              </span>
            </div>
          ) : null}
        </div>
      </section>

      {/* Stepping-Stone Lesson Map (Only published rooms show playable links) */}
      <section className="rounded-3xl border bg-card p-6">
        <h2 className="text-center text-base font-extrabold">
          Bản đồ chương &amp; bài thực hành (
          {rooms.length > 0 ? `${openRooms.length}/${rooms.length} phòng đang mở` : "Đang biên soạn"})
        </h2>
        {rooms.length === 0 ? (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Các phòng thực hành của khóa {course.code} đang được chuẩn bị và chưa xuất bản.
          </p>
        ) : (
          <DuolingoPathMap
            courseCode={course.code}
            rooms={rooms}
            hasProjectAndExam={Boolean(course.projectSummary || course.examSummary)}
          />
        )}
      </section>

      {/* Capstone & Exam Summary */}
      {course.projectSummary || course.examSummary ? (
        <section className="grid gap-3 sm:grid-cols-2">
          {course.projectSummary ? (
            <div className="rounded-2xl border bg-card p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-foreground">
                <FileCheck2 className="h-4 w-4 text-cyan-600" aria-hidden="true" />
                Đồ án cuối khóa (Cấp {tax.tier})
              </p>
              <p className="mt-1 leading-relaxed text-muted-foreground">{course.projectSummary}</p>
            </div>
          ) : null}
          {course.examSummary ? (
            <div className="rounded-2xl border bg-card p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-foreground">
                <Award className="h-4 w-4 text-cyan-600" aria-hidden="true" />
                Kỳ thi &amp; Chứng nhận nội bộ
              </p>
              <p className="mt-1 leading-relaxed text-muted-foreground">{course.examSummary}</p>
            </div>
          ) : null}
        </section>
      ) : (
        <section className="rounded-2xl border bg-card p-4 text-xs">
          <p className="flex items-center gap-1.5 font-bold text-foreground">
            <CheckCircle2 className="h-4 w-4 text-cyan-600" aria-hidden="true" />
            Sản phẩm đầu ra của khóa
          </p>
          <p className="mt-1 text-muted-foreground">{tax.capstoneBriefVi}</p>
          <Link
            href="/learn/catalog?status=published"
            className="mt-2 inline-flex items-center gap-1 font-bold text-cyan-700 underline dark:text-cyan-300"
          >
            Xem các phòng đang mở thực hành ngay <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      )}
    </div>
  );
}
