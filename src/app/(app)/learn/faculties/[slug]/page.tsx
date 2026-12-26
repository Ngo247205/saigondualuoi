import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
  Lock,
  Play,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { CourseCover } from "@/components/academy/course-cover";
import { buttonVariants } from "@/components/ui/button";
import {
  LEVEL_LABELS,
  getCourseByCode,
  getCourseSkills,
  getRoomsForCourse,
} from "@/lib/academy/curriculum";
import {
  ACADEMY_FACULTIES,
  COMPETENCY_TIERS,
  getCourseTaxonomy,
  getCoursesForFaculty,
  getTierMeta,
  searchTaxonomyCatalog,
  type CompetencyTier,
} from "@/lib/academy/taxonomy";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{
  q?: string;
  tier?: string;
  lang?: string;
  duration?: string;
  status?: string;
}>;

function findFacultyBySlug(slug: string) {
  return ACADEMY_FACULTIES.find((f) => f.slug === slug || f.id === slug);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const faculty = findFacultyBySlug(slug);
  return {
    title: faculty ? `${faculty.titleVi} · Academy` : "Khoa đào tạo",
    description: faculty?.descriptionVi,
  };
}

export default async function FacultyPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const faculty = findFacultyBySlug(slug);
  if (!faculty) notFound();

  const sp = await searchParams;
  const query = (sp.q ?? "").trim().slice(0, 80);
  const tierVal =
    sp.tier !== undefined && ["0", "1", "2", "3", "4"].includes(sp.tier)
      ? (Number(sp.tier) as CompetencyTier)
      : "";
  const language = sp.lang === "vi" || sp.lang === "vi-en" ? sp.lang : "";
  const duration =
    sp.duration === "short" || sp.duration === "medium" || sp.duration === "long"
      ? sp.duration
      : "";
  const status = sp.status === "published" || sp.status === "planned" ? sp.status : "";

  const allFacultyCourses = getCoursesForFaculty(faculty.id);
  const { courses: filteredCourses } = searchTaxonomyCatalog({
    faculty: faculty.id,
    query,
    tier: tierVal,
    language,
    duration,
    status,
  });

  const hasFilters = Boolean(query || tierVal !== "" || language || duration || status);
  const firstPlayableCourse = allFacultyCourses.find((c) => c.openRoomsCount > 0);
  const firstPlayableRoom = firstPlayableCourse
    ? getRoomsForCourse(firstPlayableCourse.code).find((r) => r.status === "published")
    : undefined;
  const continueHref = firstPlayableRoom
    ? firstPlayableRoom.course.startsWith("LAB")
      ? `/learn/pro/${firstPlayableCourse!.slug}`
      : `/learn/rooms/${firstPlayableRoom.slug}`
    : faculty.studioLinks?.[0]?.href ?? null;

  return (
    <div className="mx-auto max-w-[1220px] space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Link href="/learn" className="hover:text-foreground hover:underline">
          Học tập
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/learn/catalog" className="hover:text-foreground hover:underline">
          Các khoa
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-bold text-foreground">{faculty.titleVi}</span>
      </nav>

      {/* Faculty Hero */}
      <header
        className="rounded-3xl border-2 bg-card p-6"
        style={{ borderColor: `${faculty.colorHex}55` }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-0.5 font-bold ${faculty.badgeClass}`}>
                Khoa 0{faculty.order} · {faculty.shortTitle}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-bold">
                {faculty.majors.length} chuyên ngành · {allFacultyCourses.length} khóa ·{" "}
                {allFacultyCourses.filter((c) => c.openRoomsCount > 0).length} khóa đang mở
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">{faculty.titleVi}</h1>
            <p className="text-xs font-semibold text-muted-foreground">{faculty.titleEn}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {faculty.descriptionVi}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {continueHref ? (
              <Link
                href={continueHref}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border-2 border-cyan-800 border-b-4 bg-cyan-600 px-4 text-xs font-extrabold text-white transition-transform hover:-translate-y-0.5"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Học tiếp ngay
              </Link>
            ) : null}
            <Link
              href="/learn"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Tất cả khoa
            </Link>
          </div>
        </div>

        {/* Faculty Switcher Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t pt-4">
          {ACADEMY_FACULTIES.map((fac) => (
            <Link
              key={fac.id}
              href={`/learn/faculties/${fac.slug}`}
              aria-current={fac.id === faculty.id ? "page" : undefined}
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                fac.id === faculty.id
                  ? "border-cyan-600 bg-cyan-600 text-white"
                  : "bg-background hover:bg-accent"
              }`}
            >
              {fac.shortTitle}
            </Link>
          ))}
        </div>
      </header>

      {/* URL-Synced Faculty Filters */}
      <form
        method="GET"
        action={`/learn/faculties/${faculty.slug}`}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]"
      >
        <label className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2 text-xs">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Tìm trong khoa</span>
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Tìm không dấu theo tên, kỹ năng, mã..."
            className="w-full min-w-0 bg-transparent outline-none"
          />
        </label>

        <select
          name="tier"
          defaultValue={tierVal === "" ? "" : String(tierVal)}
          aria-label="Lọc theo cấp độ 0 đến 4"
          className="h-10 rounded-xl border bg-background px-2.5 text-xs font-semibold"
        >
          <option value="">Mọi cấp (Cấp 0 → 4)</option>
          {COMPETENCY_TIERS.map((t) => (
            <option key={t.tier} value={t.tier}>
              {t.code} · {t.labelVi}
            </option>
          ))}
        </select>

        <select
          name="lang"
          defaultValue={language}
          aria-label="Lọc theo ngôn ngữ"
          className="h-10 rounded-xl border bg-background px-2.5 text-xs font-semibold"
        >
          <option value="">Mọi ngôn ngữ</option>
          <option value="vi">Tiếng Việt</option>
          <option value="vi-en">Song ngữ VI / EN</option>
        </select>

        <select
          name="duration"
          defaultValue={duration}
          aria-label="Lọc theo thời lượng"
          className="h-10 rounded-xl border bg-background px-2.5 text-xs font-semibold"
        >
          <option value="">Mọi thời lượng</option>
          <option value="short">Nhanh (≤ 60 phút)</option>
          <option value="medium">Vừa (61–200 phút)</option>
          <option value="long">Chuyên sâu (&gt; 200 phút)</option>
        </select>

        <select
          name="status"
          defaultValue={status}
          aria-label="Lọc theo trạng thái"
          className="h-10 rounded-xl border bg-background px-2.5 text-xs font-semibold"
        >
          <option value="">Mọi trạng thái</option>
          <option value="published">Đang mở học ngay</option>
          <option value="planned">Kế hoạch xuất bản</option>
        </select>

        <div className="flex items-center gap-1.5">
          <button
            type="submit"
            className="h-10 rounded-xl bg-cyan-600 px-4 text-xs font-extrabold text-white hover:bg-cyan-700"
          >
            Lọc
          </button>
          {hasFilters ? (
            <Link
              href={`/learn/faculties/${faculty.slug}`}
              className="inline-flex h-10 items-center gap-1 rounded-xl border px-3 text-xs font-bold hover:bg-accent"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Xóa
            </Link>
          ) : null}
        </div>
      </form>

      {/* Studio Tools for Creative Media Faculty (and cross-faculty tools) */}
      {faculty.studioLinks && faculty.studioLinks.length > 0 ? (
        <section className="space-y-3 rounded-3xl border border-sky-500/35 bg-sky-500/5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Sparkles className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              Phòng thực hành &amp; Công cụ Sáng tạo Media
            </h2>
            <Link
              href="/video-studio?mode=media-lab"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-xs font-extrabold text-white hover:bg-sky-700"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Mở Lab Media 15 giây (3 cảnh)
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {faculty.studioLinks.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="flex flex-col justify-between rounded-2xl border bg-card p-4 transition-colors hover:border-sky-500"
              >
                <div>
                  <h3 className="text-sm font-extrabold">{tool.labelVi}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{tool.descVi}</p>
                </div>
                <span className="mt-3 text-xs font-bold text-sky-700 dark:text-sky-300">
                  Mở công cụ →
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Majors & Courses Breakdown */}
      <div className="space-y-6">
        {faculty.majors.map((major) => {
          const majorCourses = filteredCourses.filter(
            (c) => getCourseTaxonomy(c.code).majorId === major.id,
          );
          if (hasFilters && majorCourses.length === 0) return null;

          return (
            <section key={major.id} className="space-y-3 rounded-3xl border bg-card/70 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-3">
                <div>
                  <span className="font-mono text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300">
                    {major.code}
                  </span>
                  <h2 className="text-lg font-extrabold">{major.titleVi}</h2>
                  <p className="text-xs text-muted-foreground">{major.summaryVi}</p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 font-mono text-[11px] font-bold">
                  {majorCourses.length} khóa
                </span>
              </div>

              {majorCourses.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {faculty.id === "creative-media"
                    ? "Thực hành trực tiếp trên Video Studio, Slide & Word Studio và VoiceStudio ở khu công cụ phía trên."
                    : "Chưa có khóa học khớp bộ lọc hiện tại trong chuyên ngành này."}
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {majorCourses.map((course) => {
                    const tax = getCourseTaxonomy(course.code);
                    const tierMeta = getTierMeta(tax.tier);
                    const rooms = getRoomsForCourse(course.code);
                    const openRooms = rooms.filter((r) => r.status === "published");
                    const isOpen = openRooms.length > 0;
                    const primaryHref = course.code.startsWith("LAB")
                      ? `/learn/pro/${course.slug}`
                      : `/learn/courses/${course.slug}`;

                    return (
                      <article
                        key={course.code}
                        className="flex flex-col justify-between rounded-2xl border bg-card p-4"
                      >
                        <div className="space-y-2.5">
                          <CourseCover code={course.code} />

                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                            <span className="rounded bg-muted px-2 py-0.5 font-mono font-extrabold">
                              {course.code} · {tierMeta.code}
                            </span>
                            <span className="rounded bg-muted px-2 py-0.5 font-semibold">
                              {LEVEL_LABELS[course.level]}
                            </span>
                            {tax.language === "vi-en" ? (
                              <span className="inline-flex items-center gap-0.5 rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono font-bold text-cyan-700 dark:text-cyan-300">
                                <Globe className="h-3 w-3" aria-hidden="true" />
                                VI/EN
                              </span>
                            ) : null}
                            <span
                              className={`ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${
                                isOpen
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {isOpen ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  Mở {openRooms.length} phòng
                                </>
                              ) : (
                                <>
                                  <Lock className="h-3 w-3" aria-hidden="true" />
                                  Kế hoạch
                                </>
                              )}
                            </span>
                          </div>

                          <h3 className="text-sm font-extrabold leading-snug">
                            <Link href={primaryHref} className="hover:text-cyan-600 hover:underline">
                              {course.title}
                            </Link>
                          </h3>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {tax.chapterTitle}
                          </p>

                          <div className="space-y-1 rounded-xl bg-muted/40 p-2.5 text-[11px]">
                            <p>
                              <strong>Đầu vào:</strong> {tax.entryRequirementVi}
                            </p>
                            <p>
                              <strong>Tiêu chí qua:</strong> {tax.passCriteriaVi}
                            </p>
                            <p className="flex items-center gap-2 text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" aria-hidden="true" />~{course.estimatedMinutes}p
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Layers className="h-3 w-3" aria-hidden="true" />
                                {getCourseSkills(course).length} kỹ năng
                              </span>
                            </p>
                          </div>

                          {/* Clickable prerequisites */}
                          {course.prerequisiteCourseCodes.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1 text-[11px]">
                              <span className="font-semibold text-muted-foreground">Tiên quyết:</span>
                              {course.prerequisiteCourseCodes.map((preCode) => {
                                const preCourse = getCourseByCode(preCode);
                                return preCourse ? (
                                  <Link
                                    key={preCode}
                                    href={`/learn/courses/${preCourse.slug}`}
                                    className="rounded border bg-background px-1.5 py-0.5 font-mono font-bold hover:border-cyan-500"
                                  >
                                    {preCode}
                                  </Link>
                                ) : null;
                              })}
                            </div>
                          ) : null}

                          {/* Secondary tags */}
                          <div className="flex flex-wrap gap-1">
                            {tax.secondaryTags.slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Honest action buttons — NEVER display Start button for unpublished rooms! */}
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
                          {isOpen ? (
                            <Link
                              href={
                                course.code.startsWith("LAB")
                                  ? `/learn/pro/${course.slug}`
                                  : `/learn/rooms/${openRooms[0].slug}`
                              }
                              className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 text-xs font-extrabold text-white hover:bg-teal-700"
                            >
                              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                              Vào thực hành
                            </Link>
                          ) : null}
                          <Link
                            href={primaryHref}
                            className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl border px-3 text-xs font-bold hover:bg-accent ${
                              isOpen ? "" : "w-full"
                            }`}
                          >
                            {isOpen ? "Chi tiết" : "Xem đặc tả kế hoạch"}
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
