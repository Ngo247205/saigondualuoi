"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Bug,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Cpu,
  Play,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { CertificateShowcase } from "@/components/academy/certificate-artwork";
import {
  listLocalDrafts,
  readLearnerGoal,
  writeLearnerGoal,
  type LocalRoomDraft,
} from "@/components/academy/local-draft-store";
import { RoadmapBoard } from "@/components/academy/roadmap-board";
import {
  PathIllustration,
  WindingRoadmapHeroSvg,
} from "@/components/academy/visual-illustrations";
import {
  GOAL_CARDS,
  LEARNING_PATHS,
  ROOM_PLANS,
  getAcademyStats,
} from "@/lib/academy/curriculum";
import type { LearnerGoalId } from "@/lib/academy/types";

const ROOM_TO_PATH: Record<string, string> = {
  WEB1: "lam-web",
  JS1: "lap-trinh-javascript",
  SEC1: "an-toan-thong-tin",
  VAPT1: "kiem-thu-bao-mat-va-lo-hong",
  AI1: "ai-va-huan-luyen-model",
};

export function LearnDashboard({
  userId,
  displayName,
  supabaseConfigured,
}: {
  userId: string | null;
  displayName: string | null;
  supabaseConfigured: boolean;
}) {
  const stats = getAcademyStats();
  const [selectedGoal, setSelectedGoal] = React.useState<LearnerGoalId>("explore");
  const [dailyMinutes, setDailyMinutes] = React.useState<number>(30);
  const [recentDrafts, setRecentDrafts] = React.useState<LocalRoomDraft[]>([]);

  React.useEffect(() => {
    setRecentDrafts(listLocalDrafts(userId));
    const saved = readLearnerGoal(userId);
    if (saved) {
      setSelectedGoal((saved.goal as LearnerGoalId) || "explore");
      setDailyMinutes(saved.minutesPerDay || 30);
    }
  }, [userId]);

  const activeDraft = recentDrafts[0] ?? null;
  const activeDraftRoom = activeDraft
    ? ROOM_PLANS.find((r) => r.slug === activeDraft.roomSlug)
    : null;

  const m1Rooms = ROOM_PLANS.filter((r) => r.status === "published");
  const filteredPaths =
    selectedGoal === "explore"
      ? LEARNING_PATHS
      : LEARNING_PATHS.filter((p) => p.goalTags.includes(selectedGoal));

  const chooseGoal = (goal: LearnerGoalId, minutes = dailyMinutes) => {
    setSelectedGoal(goal);
    setDailyMinutes(minutes);
    writeLearnerGoal(userId, goal, minutes);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[224px_minmax(0,1fr)]">
      {/* Compact Left Rail */}
      <aside aria-label="Điều hướng Học tập" className="hidden space-y-4 lg:block">
        <div className="rounded-2xl border bg-card p-3.5">
          <nav className="space-y-1 text-sm">
            {[
              { href: "/learn", label: "Bản đồ lộ trình", icon: Compass },
              { href: "/learn/catalog", label: "Tìm kiếm khóa", icon: BookOpen },
              { href: "/learn/practice", label: "Luyện tập nhanh", icon: Code2 },
              { href: "/learn/me", label: "Tiến độ của tôi", icon: CheckCircle2 },
              { href: "/learn/certificates", label: "Chứng nhận", icon: Award },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <item.icon className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="rounded-2xl border bg-card p-4 text-xs">
          <p className="font-bold text-foreground">Học liệu hiện tại</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-teal-500/10 p-2">
              <p className="font-mono text-lg font-extrabold text-teal-700 dark:text-teal-300">
                {stats.openRoomsCount}
              </p>
              <p className="text-[10px] text-muted-foreground">Mở thử M1</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-2">
              <p className="font-mono text-lg font-extrabold">{stats.totalPlannedRooms}</p>
              <p className="text-[10px] text-muted-foreground">Phòng dự kiến</p>
            </div>
            <div className="rounded-xl bg-emerald-500/10 p-2">
              <p className="font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
                {stats.securityPlannedRooms}
              </p>
              <p className="text-[10px] text-muted-foreground">Phòng SEC</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-2">
              <p className="font-mono text-lg font-extrabold">{stats.totalPaths}</p>
              <p className="text-[10px] text-muted-foreground">Lộ trình</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Visual Content */}
      <div className="min-w-0 space-y-6">
        {!supabaseConfigured ? (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Chế độ luyện thử cục bộ — mở ngay 3 phòng M1 không cần kết nối DB.
            </span>
          </div>
        ) : null}

        {/* Duolingo x roadmap.sh Visual Hero */}
        <section className="relative overflow-hidden rounded-3xl border bg-slate-950 p-6 text-slate-100 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_18%,rgba(20,184,166,0.26),transparent_54%),radial-gradient(ellipse_at_88%_82%,rgba(245,158,11,0.16),transparent_55%)]"
          />
          <div className="relative z-10 grid items-center gap-6 md:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/35 bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-200">
                Học thực hành từng bước · Ít chữ, làm ngay
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {displayName ? `Chào ${displayName}, hôm nay bạn muốn xây gì?` : "Hôm nay bạn muốn xây gì?"}
              </h1>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/learn/rooms/web1-01"
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-teal-700 border-b-4 bg-teal-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  Làm Web
                </Link>
                <Link
                  href="/learn/rooms/js1-01"
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-amber-600 border-b-4 bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                  Code JS
                </Link>
                <Link
                  href="/learn/rooms/vapt1-01"
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-sky-700 border-b-4 bg-sky-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Bug className="h-4 w-4" aria-hidden="true" />
                  Test IO / Lỗ hổng
                </Link>
                <Link
                  href="/learn/rooms/ai1-01"
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-rose-700 border-b-4 bg-rose-500 px-3.5 py-2 text-xs font-extrabold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Cpu className="h-4 w-4" aria-hidden="true" />
                  Train Model AI
                </Link>
                <Link
                  href="/learn/rooms/sec1-01"
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-emerald-700 border-b-4 bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Bảo mật MFA
                </Link>
              </div>
            </div>

            <div className="flex justify-center">
              <WindingRoadmapHeroSvg />
            </div>
          </div>
        </section>

        {/* Continue Learning Strip */}
        {activeDraftRoom && activeDraft ? (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-teal-500/40 bg-teal-500/5 px-5 py-4">
            <div className="flex items-center gap-3.5">
              <PathIllustration
                slug={ROOM_TO_PATH[activeDraftRoom.course] ?? "lam-web"}
                className="h-11 w-11 shrink-0"
              />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  Tiếp tục bài đang dở
                </p>
                <h2 className="text-base font-extrabold">
                  {activeDraftRoom.id} · {activeDraftRoom.title}
                </h2>
              </div>
            </div>
            <Link
              href={`/learn/rooms/${activeDraftRoom.slug}`}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-teal-700 border-b-4 bg-teal-600 px-4 py-2 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Học tiếp
            </Link>
          </section>
        ) : null}

        {/* 5 Visual M1 Stepping-Stone Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Bắt đầu ngay · {m1Rooms.length} phòng thực hành tương tác</h2>
            <Link
              href="/learn/catalog?open=1"
              className="text-xs font-bold text-teal-700 hover:underline dark:text-teal-300"
            >
              Xem tất cả →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {m1Rooms.map((room) => {
              const draft = recentDrafts.find((d) => d.roomSlug === room.slug);
              const score = typeof draft?.lastScore === "number" ? draft.lastScore : 0;
              return (
                <Link
                  key={room.id}
                  href={`/learn/rooms/${room.slug}`}
                  className="group flex flex-col justify-between rounded-3xl border-2 bg-card p-5 transition-all hover:-translate-y-1 hover:border-teal-500 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <PathIllustration
                        slug={ROOM_TO_PATH[room.course] ?? "lam-web"}
                        className="h-14 w-14 transition-transform group-hover:scale-105"
                      />
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-bold">
                        <Clock className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                        {room.minutes}p
                      </span>
                    </div>
                    <p className="mt-3 font-mono text-xs font-extrabold text-teal-700 dark:text-teal-300">
                      {room.id}
                    </p>
                    <h3 className="mt-0.5 text-base font-extrabold">{room.title}</h3>

                    {/* Compact Visual Progress Bar */}
                    <div className="mt-3 space-y-1">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-teal-500 transition-all"
                          style={{ width: `${Math.min(100, Math.max(score, 6))}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-semibold text-muted-foreground">
                        {draft && typeof draft.lastScore === "number"
                          ? `Điểm luyện: ${draft.lastScore}/100`
                          : "Sẵn sàng chơi & học ngay"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-center gap-1.5 rounded-2xl border-2 border-teal-700 border-b-4 bg-teal-600 py-2 text-xs font-extrabold text-white">
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    Vào phòng ngay
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Compact Goal & Daily Pace Pills */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {GOAL_CARDS.map((goal) => {
              const active = selectedGoal === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => chooseGoal(goal.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-teal-600 bg-teal-600 text-white"
                      : "bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {goal.title}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">Nhịp học:</span>
            {[15, 30, 60].map((min) => (
              <button
                key={min}
                type="button"
                aria-pressed={dailyMinutes === min}
                onClick={() => chooseGoal(selectedGoal, min)}
                className={`rounded-lg border px-2 py-1 font-bold ${
                  dailyMinutes === min
                    ? "border-teal-600 bg-teal-500/15 text-teal-700 dark:text-teal-300"
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                {min}p/ngày
              </button>
            ))}
          </div>
        </section>

        {/* roadmap.sh-Style Interactive Visual Skill Tree & Tracks */}
        <RoadmapBoard paths={filteredPaths} activeGoal={selectedGoal} />

        {/* Bespoke 4-Tier SVG Certificate Gallery */}
        <CertificateShowcase defaultRecipientName={displayName ?? undefined} />
      </div>
    </div>
  );
}

