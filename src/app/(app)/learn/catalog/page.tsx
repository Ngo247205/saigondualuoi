import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, ExternalLink, Search, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CourseIcon } from "@/components/academy/course-artwork";
import { CatalogContinueBanner } from "@/components/academy/course-progress-bar";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { LEVEL_LABELS, getCourseByCode } from "@/lib/academy/curriculum";
import {
  ACADEMY_FACULTIES,
  COMPETENCY_TIERS,
  getCourseTaxonomy,
  getFacultyById,
  getMajorById,
  searchTaxonomyCatalog,
  type CompetencyTier,
  type FacultyId,
} from "@/lib/academy/taxonomy";
import type { CourseLevel } from "@/lib/academy/types";

export const metadata: Metadata = {
  title: "Danh mục Khoa & Khóa học · Academy",
  description:
    "Phân loại đầy đủ 9 Khoa, 5 cấp độ năng lực (Cấp 0 → Cấp 4), 75 khóa học và 29 phòng thực hành mở thử.",
};

type SearchParams = Promise<{
  q?: string;
  faculty?: string;
  major?: string;
  tier?: string;
  level?: string;
  lang?: string;
  duration?: string;
  status?: string;
  path?: string;
  open?: string;
}>;

const VALID_FACULTIES = new Set<string>(ACADEMY_FACULTIES.map((f) => f.id));

export default async function LearnCatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const profile = isSupabaseConfigured ? await getCurrentProfile() : null;

  const query = (sp.q ?? "").trim().slice(0, 80);
  const faculty = (VALID_FACULTIES.has(sp.faculty ?? "") ? sp.faculty : "") as
    | FacultyId
    | "";
  const major = (sp.major ?? "").trim();
  const tierRaw = sp.tier ?? "";
  const tier = (["0", "1", "2", "3", "4"].includes(tierRaw)
    ? (Number(tierRaw) as CompetencyTier)
    : "") as CompetencyTier | "";
  const level = (["co-ban", "trung-cap", "chuyen-sau"].includes(sp.level ?? "")
    ? sp.level
    : "") as CourseLevel | "";
  const language = (["vi", "vi-en"].includes(sp.lang ?? "") ? sp.lang : "") as
    | "vi"
    | "vi-en"
    | "";
  const duration = (["short", "medium", "long"].includes(sp.duration ?? "")
    ? sp.duration
    : "") as "short" | "medium" | "long" | "";
  const status = (["published", "planned"].includes(sp.status ?? "")
    ? sp.status
    : "") as "published" | "planned" | "";
  const pathSlug = (sp.path ?? "").trim();
  const onlyOpen = sp.open === "1" || sp.open === "true";

  const { courses, rooms } = searchTaxonomyCatalog({
    query,
    faculty,
    major,
    tier,
    level,
    language,
    duration,
    status,
    pathSlug,
    onlyOpen,
  });

  const activeFaculty = faculty ? getFacultyById(faculty) : null;
  const hasFilters = Boolean(
    query ||
      faculty ||
      major ||
      tier !== "" ||
      level ||
      language ||
      duration ||
      status ||
      pathSlug ||
      onlyOpen,
  );

  return (
    <div className="mx-auto max-w-[1260px] space-y-6">
      <header className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-muted-foreground">
          <Link href="/learn" className="hover:underline">
            Học tập
          </Link>{" "}
          / <span>Danh mục theo Khoa &amp; Cấp độ</span>
          {activeFaculty ? (
            <>
              {" "}
              / <span className="text-foreground">{activeFaculty.titleVi}</span>
            </>
          ) : null}
        </nav>
        <h1 className="text-3xl font-extrabold tracking-tight">
          {activeFaculty ? activeFaculty.titleVi : "Danh mục Khoa, Chuyên ngành & Khóa học"}
        </h1>
          {(!faculty || faculty==="cybersecurity") && <Link className="inline-block font-bold text-cyan-700 underline dark:text-cyan-300" href="/learn/pro?stage=pentest">Academy Pro · Pentest web và kiểm chứng bản vá</Link>}
        <p className="max-w-3xl text-sm text-muted-foreground">
          {activeFaculty
            ? activeFaculty.descriptionVi
            : "Phân loại thực sự 75 khóa học và 80 phòng theo 9 Khoa và 5 cấp độ năng lực (Cấp 0 → Cấp 4). Bộ lọc được đồng bộ URL khi quay lại."}
        </p>
      </header>

      <CatalogContinueBanner userId={profile?.id ?? null} />

      {/* Faculty Quick-Filter Pills */}
      <nav aria-label="Chọn Khoa" className="flex flex-wrap gap-2">
        <Link
          href="/learn/catalog"
          aria-current={!faculty ? "page" : undefined}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
            !faculty
              ? "border-cyan-500 bg-cyan-600 text-white"
              : "bg-card hover:border-cyan-500/60"
          }`}
        >
          Tất cả 9 Khoa
        </Link>
        {ACADEMY_FACULTIES.map((fac) => (
          <Link
            key={fac.id}
            href={`/learn/catalog?faculty=${fac.id}`}
            aria-current={faculty === fac.id ? "page" : undefined}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              faculty === fac.id
                ? "border-cyan-500 bg-cyan-600 text-white"
                : "bg-card hover:border-cyan-500/60"
            }`}
          >
            {fac.shortTitle}
          </Link>
        ))}
      </nav>

      {/* URL-Synced Full Filter Bar */}
      <form
        method="GET"
        action="/learn/catalog"
        className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2 text-sm sm:col-span-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Tìm không dấu theo khóa, kỹ năng, mã phòng</span>
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Tìm không dấu: bao mat, sql, game, ads, css, airgorah, WEB1-01..."
            className="w-full min-w-0 bg-transparent outline-none"
          />
        </label>

        <select
          name="faculty"
          defaultValue={faculty}
          aria-label="Lọc theo Khoa"
          className="h-10 rounded-xl border bg-background px-3 text-xs font-semibold"
        >
          <option value="">Tất cả 9 Khoa</option>
          {ACADEMY_FACULTIES.map((f) => (
            <option key={f.id} value={f.id}>
              {f.titleVi}
            </option>
          ))}
        </select>

        <select
          name="tier"
          defaultValue={tier === "" ? "" : String(tier)}
          aria-label="Lọc theo Cấp năng lực 0 đến 4"
          className="h-10 rounded-xl border bg-background px-3 text-xs font-semibold"
        >
          <option value="">Mọi cấp (Cấp 0 → Cấp 4)</option>
          {COMPETENCY_TIERS.map((t) => (
            <option key={t.tier} value={String(t.tier)}>
              {t.code} · {t.labelVi}
            </option>
          ))}
        </select>

        <select
          name="lang"
          defaultValue={language}
          aria-label="Lọc theo ngôn ngữ"
          className="h-10 rounded-xl border bg-background px-3 text-xs font-semibold"
        >
          <option value="">Mọi ngôn ngữ</option>
          <option value="vi">Tiếng Việt</option>
          <option value="vi-en">Song ngữ VI / EN</option>
        </select>

        <select
          name="duration"
          defaultValue={duration}
          aria-label="Lọc theo thời lượng"
          className="h-10 rounded-xl border bg-background px-3 text-xs font-semibold"
        >
          <option value="">Mọi thời lượng</option>
          <option value="short">Ngắn (≤ 60 phút)</option>
          <option value="medium">Trung bình (61–200 phút)</option>
          <option value="long">Chuyên sâu (&gt; 200 phút)</option>
        </select>

        <select
          name="status"
          defaultValue={status || (onlyOpen ? "published" : "")}
          aria-label="Lọc theo trạng thái"
          className="h-10 rounded-xl border bg-background px-3 text-xs font-semibold"
        >
          <option value="">Mọi trạng thái</option>
          <option value="published">Đang mở thực hành</option>
          <option value="planned">Kế hoạch biên soạn</option>
        </select>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className={buttonVariants({
              size: "sm",
              className: "h-10 flex-1 bg-cyan-600 px-4 font-bold text-white hover:bg-cyan-700",
            })}
          >
            Áp dụng lọc
          </button>
          {hasFilters ? (
            <Link
              href="/learn/catalog"
              aria-label="Xóa toàn bộ bộ lọc"
              className={buttonVariants({ variant: "outline", size: "sm", className: "h-10" })}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Xóa
            </Link>
          ) : null}
        </div>
      </form>

      {/* Active Faculty Majors Sub-navigation + Studio Tools (e.g. Creative Media) */}
      {activeFaculty ? (
        <section className="space-y-3 rounded-2xl border bg-card p-4">
          <h2 className="text-sm font-extrabold">
            Chuyên ngành thuộc {activeFaculty.titleVi}
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {activeFaculty.majors.map((m) => (
              <Link
                key={m.id}
                href={`/learn/catalog?faculty=${activeFaculty.id}&major=${m.id}`}
                className={`rounded-xl border p-3 text-xs transition-colors ${
                  major === m.id
                    ? "border-cyan-500 bg-cyan-500/10"
                    : "hover:border-cyan-500/50"
                }`}
              >
                <span className="font-mono text-[10px] font-extrabold text-cyan-700 dark:text-cyan-300">
                  {m.code}
                </span>
                <p className="mt-0.5 font-bold text-foreground">{m.titleVi}</p>
                <p className="mt-1 text-muted-foreground">{m.summaryVi}</p>
              </Link>
            ))}
          </div>

          {activeFaculty.studioLinks ? (
            <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
              {activeFaculty.studioLinks.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="flex flex-col justify-between rounded-2xl border border-cyan-500/40 bg-cyan-500/10 p-4 text-xs transition-transform hover:-translate-y-0.5"
                >
                  <div>
                    <strong className="flex items-center justify-between text-sm font-extrabold text-foreground">
                      {tool.labelVi}
                      <ExternalLink className="h-4 w-4 text-cyan-600" aria-hidden="true" />
                    </strong>
                    <p className="mt-1 text-muted-foreground">{tool.descVi}</p>
                  </div>
                  <span className="mt-3 font-bold text-cyan-700 dark:text-cyan-300">
                    Mở công cụ thực hành →
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Matching Courses with Unique Icons & 16:9 WebP Covers */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">
            Khóa học ({courses.length} kết quả ·{" "}
            {courses.filter((c) => c.openRoomsCount > 0).length} khóa đang mở bài thực hành)
          </h2>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
            {activeFaculty?.studioLinks ? (
              <p>
                Khoa Sáng tạo Media sử dụng trực tiếp bộ công cụ thực hành phía trên (
                Slide &amp; Word, Diagram Design, VoiceStudio) mà không nhân bản khóa giả.
              </p>
            ) : (
              <>
                <p className="font-semibold text-foreground">Không tìm thấy khóa học phù hợp</p>
                <p className="mt-1 text-xs">
                  Thử bỏ bớt bộ lọc hoặc tìm từ khóa như “bao mat”, “sql”, “css”, “game”, “ads”.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => {
              const tax = getCourseTaxonomy(course.code);
              const fac = getFacultyById(tax.facultyId);
              const maj = getMajorById(tax.majorId);
              const isOpen = course.openRoomsCount > 0;
              return (
                <article
                  key={course.code}
                  className="academy-glow-card flex flex-col overflow-hidden rounded-2xl border bg-card"
                >
                  <div className="flex flex-1 flex-col p-4 pt-3">
                    <div className="flex items-start gap-2.5">
                      <CourseIcon courseCode={course.code} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                          <span className={`rounded-full px-2 py-0.5 ${fac.badgeClass}`}>
                            {fac.shortTitle}
                          </span>
                          <span className="rounded bg-muted px-1.5 py-0.5 font-mono">
                            Cấp {tax.tier}
                          </span>
                          <span className="rounded bg-muted px-1.5 py-0.5">
                            {LEVEL_LABELS[course.level]}
                          </span>
                          {tax.language === "vi-en" ? (
                            <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-indigo-700 dark:text-indigo-300">
                              VI/EN
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-1 text-sm font-extrabold leading-snug">
                          <Link
                            href={`/learn/courses/${course.slug}`}
                            className="hover:text-cyan-600"
                          >
                            {course.title}
                          </Link>
                        </h3>
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                      {maj?.titleVi ? `${maj.code} · ` : ""}
                      {course.summary}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />~{course.estimatedMinutes}p
                      </span>
                      {isOpen ? (
                        <Link
                          href={`/learn/courses/${course.slug}`}
                          className="inline-flex items-center gap-1 rounded-xl bg-cyan-600 px-3 py-1.5 font-bold text-white hover:bg-cyan-700"
                        >
                          Vào khóa ({course.openRoomsCount} bài mở)
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ) : (
                        <Link
                          href={`/learn/courses/${course.slug}`}
                          className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 font-semibold text-muted-foreground hover:bg-accent"
                        >
                          Xem lộ trình (Kế hoạch)
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Matching Rooms — Honest Published vs Planned (NO "Học ngay" for unpublished rooms!) */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold">
          Phòng thực hành ({rooms.length} kết quả ·{" "}
          {rooms.filter((r) => r.status === "published").length} đang mở)
        </h2>

        {rooms.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
            Không có phòng thực hành khớp bộ lọc hiện tại.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => {
              const course = getCourseByCode(room.course);
              const isOpen = room.status === "published";
              const href = room.course.startsWith("LAB") && course
                ? `/learn/pro/${course.slug}`
                : `/learn/rooms/${room.slug}`;
              return (
                <article
                  key={room.id}
                  className="flex flex-col justify-between rounded-2xl border bg-card p-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded bg-muted px-2 py-0.5 font-mono font-bold">
                        {room.id}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isOpen
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isOpen ? "Mở thực hành" : `Chưa xuất bản (${room.milestone})`}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold">{room.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      {course?.code ?? room.course} · {room.module} · {room.minutes} phút
                    </p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{room.task}</p>
                  </div>
                  <div className="mt-3 pt-2">
                    {isOpen ? (
                      <Link
                        href={href}
                        className={buttonVariants({
                          size: "sm",
                          className: "w-full bg-cyan-600 font-bold text-white hover:bg-cyan-700",
                        })}
                      >
                        Mở phòng thực hành
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <p className="rounded-xl border border-dashed px-3 py-2 text-center text-[11px] font-semibold text-muted-foreground">
                        Phòng đang biên soạn — chưa mở học thử
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
