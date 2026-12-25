import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Search, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  LEARNING_PATHS,
  LEVEL_LABELS,
  getCourseByCode,
  searchCatalog,
} from "@/lib/academy/curriculum";
import type { CourseLevel } from "@/lib/academy/types";

export const metadata: Metadata = {
  title: "Danh mục học tập",
  description: "Tìm kiếm 17 lộ trình (Cơ bản → Nâng cao → PRO PREMIUM), 52 khóa học và 57 phòng thực hành CNTT.",
};

type SearchParams = Promise<{
  q?: string;
  path?: string;
  level?: string;
  open?: string;
}>;

export default async function LearnCatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const query = (sp.q ?? "").trim().slice(0, 80);
  const pathSlug = (sp.path ?? "").trim();
  const level = (["co-ban", "trung-cap", "chuyen-sau"].includes(sp.level ?? "")
    ? sp.level
    : "") as CourseLevel | "";
  const onlyOpen = sp.open === "1" || sp.open === "true";

  const { courses, rooms } = searchCatalog({ query, pathSlug, level, onlyOpen });
  const hasFilters = Boolean(query || pathSlug || level || onlyOpen);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
          Danh mục học liệu saigondualuoi
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight">Tìm kiếm lộ trình, khóa &amp; phòng</h1>
        <p className="text-sm text-muted-foreground">
          Hỗ trợ tìm kiếm có hoặc không dấu tiếng Việt, từ đồng nghĩa (ví dụ “airgorah”, “wifi”,
          “test io”, “train model”, “bao mat”) và mã phòng (WEB1-01, JS1-01, SEC1-01, VAPT1-01,
          AI1-01, WIFI1-01).
        </p>
      </header>

      {/* URL-Synced Filter Form */}
      <form
        method="GET"
        action="/learn/catalog"
        className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto_auto]"
      >
        <label className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2 text-sm">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Từ khóa tìm kiếm</span>
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Ví dụ: airgorah, wifi, test io, AI, WIFI1-01..."
            className="w-full min-w-0 bg-transparent outline-none"
          />
        </label>

        <select
          name="path"
          defaultValue={pathSlug}
          aria-label="Lọc theo lộ trình"
          className="h-10 rounded-xl border bg-background px-3 text-sm"
        >
          <option value="">Tất cả {LEARNING_PATHS.length} lộ trình</option>
          {LEARNING_PATHS.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.title}
            </option>
          ))}
        </select>

        <select
          name="level"
          defaultValue={level}
          aria-label="Lọc theo cấp độ"
          className="h-10 rounded-xl border bg-background px-3 text-sm"
        >
          <option value="">Mọi cấp độ</option>
          <option value="co-ban">Cơ bản</option>
          <option value="trung-cap">Nâng cao</option>
          <option value="chuyen-sau">PRO</option>
        </select>

        <label className="flex items-center gap-2 rounded-xl border bg-background px-3 text-xs font-medium">
          <input type="checkbox" name="open" value="1" defaultChecked={onlyOpen} className="accent-teal-600" />
          <span>Chỉ bài đã mở</span>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className={buttonVariants({
              size: "sm",
              className: "h-10 bg-teal-600 px-4 text-white hover:bg-teal-700",
            })}
          >
            Lọc
          </button>
          {hasFilters ? (
            <Link
              href="/learn/catalog"
              aria-label="Xóa toàn bộ bộ lọc"
              className={buttonVariants({ variant: "outline", size: "sm", className: "h-10" })}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Xóa lọc
            </Link>
          ) : null}
        </div>
      </form>

      {/* Matching Rooms */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">
            Phòng thực hành ({rooms.length} kết quả ·{" "}
            {rooms.filter((r) => r.status === "published").length} đang mở thử M1)
          </h2>
        </div>

        {rooms.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">Không tìm thấy phòng phù hợp</p>
            <p className="mt-1 text-xs">
              Thử từ khóa khác như “bao mat”, “JavaScript”, “HTML”, “WEB1-01” hoặc xóa bộ lọc.
            </p>
            <div className="mt-3">
              <Link href="/learn/catalog" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Xóa bộ lọc
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => {
              const course = getCourseByCode(room.course);
              const isOpen = room.status === "published";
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
                        {isOpen ? "Mở thử M1" : `Kế hoạch ${room.milestone}`}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold">{room.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      {course?.code ?? room.course} · {room.module} ·{" "}
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="h-3 w-3" aria-hidden="true" /> {room.minutes} phút
                      </span>
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{room.task}</p>
                  </div>
                  <div className="mt-3 pt-2">
                    <Link
                      href={`/learn/rooms/${room.slug}`}
                      className={buttonVariants({
                        variant: isOpen ? "default" : "outline",
                        size: "sm",
                        className: isOpen
                          ? "w-full bg-teal-600 text-white hover:bg-teal-700"
                          : "w-full",
                      })}
                    >
                      {isOpen ? "Mở phòng thực hành" : "Xem đặc tả kế hoạch"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Matching Courses */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">Khóa học ({courses.length} kết quả)</h2>
        {courses.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
            Không có khóa học nào khớp bộ lọc hiện tại.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Link
                key={course.code}
                href={`/learn/courses/${course.slug}`}
                className="flex flex-col justify-between rounded-2xl border bg-card p-4 transition-colors hover:border-teal-500/45"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-teal-700 dark:text-teal-300">
                      {course.code} · {LEVEL_LABELS[course.level]}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        course.openRoomsCount > 0
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {course.openRoomsCount > 0
                        ? `Mở ${course.openRoomsCount}/${course.plannedRoomsCount} phòng`
                        : "Đang lên kế hoạch"}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold">{course.title}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{course.summary}</p>
                </div>
                <p className="mt-3 text-xs font-semibold text-teal-700 dark:text-teal-300">
                  Xem chi tiết khóa →
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
