"use client";
import { ProLinks } from "@/components/academy/pro-links";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Crown,
  Play,
} from "lucide-react";
import { NetworkMap } from "./network-map";
import {
  listLocalDrafts,
  readLearnerGoal,
  writeLearnerGoal,
  type LocalRoomDraft,
} from "@/components/academy/local-draft-store";
import { RoadmapBoard } from "@/components/academy/roadmap-board";
import { PathIllustration } from "@/components/academy/visual-illustrations";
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
  WIFI1: "an-ninh-mang-khong-day-pro",
};

const SUB_NAV = [
  { href: "/learn", label: "Tổng quan", icon: Compass },
  { href: "/learn/catalog", label: "Tìm kiếm khóa", icon: BookOpen },
  { href: "/learn/practice", label: "Luyện tập nhanh", icon: Code2 },
  { href: "/learn/me", label: "Tiến độ của tôi", icon: CheckCircle2 },
  { href: "/learn/certificates", label: "Chứng nhận", icon: Award },
] as const;

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">
        {kicker}
      </span>
      <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
        {title}
      </h2>
      <span className="academy-heading-bar" aria-hidden="true" />
    </div>
  );
}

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
  const [selectedGoal, setSelectedGoal] =
    React.useState<LearnerGoalId>("explore");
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

  const m1Rooms = ROOM_PLANS.filter((r) => r.status === "published" && !r.course.startsWith("LAB"));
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
    <div className="mx-auto w-full max-w-[1240px] space-y-5">
      {/* Centered symmetric sub-navigation */}
      <nav aria-label="Điều hướng Học tập" className="flex justify-center">
        <div className="academy-glass-panel inline-flex max-w-full flex-wrap justify-center gap-1 rounded-2xl border p-1.5">
          {SUB_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === "/learn" ? "page" : undefined}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-[current=page]:bg-cyan-500/15 aria-[current=page]:text-cyan-700 dark:aria-[current=page]:text-cyan-300 sm:text-sm"
            >
              <item.icon
                className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400"
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {!supabaseConfigured ? (
        <div
          role="status"
          className="mx-auto flex max-w-3xl items-center justify-center gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-center text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Chế độ luyện thử cục bộ — mở ngay {m1Rooms.length} phòng trên thiết
            bị này.
          </span>
        </div>
      ) : null}

      <section className="academy-hero-tech grid items-center gap-4 overflow-hidden rounded-3xl border p-5 text-white sm:p-8 lg:grid-cols-[1fr_0.94fr] lg:px-12">
        <div className="space-y-4">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">
            saigondualuoi Academy · An ninh mạng
          </p>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Bạn sẽ mở tuyến nào
            <br />
            <span className="text-cyan-300">cho Wi-Fi khách?</span>
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-slate-200 sm:text-base">
            Chạm vào sơ đồ, kiểm tra quyền truy cập và thử xử lý sự cố qua 10
            bài tập mô phỏng.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-sm font-bold">
            <Link
              href="/learn/cyber"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-slate-950 hover:bg-cyan-200"
            >
              Vào phòng thủ mạng <ArrowRight size={18} />
            </Link>
            <Link
              href="/learn/rooms/wifi1-01"
              className="rounded-xl border border-slate-500 bg-slate-900/50 px-4 py-3 hover:bg-slate-800"
            >
              Lab Wi-Fi
            </Link>
          </div>
        </div>
        <Link
          href="/learn/cyber"
          aria-label="Thực hành sơ đồ phân vùng mạng"
          className="mx-auto w-full max-w-[530px]"
        >
          <NetworkMap value={3} />
        </Link>
      </section>

      <ProLinks />
      {/* Continue Learning Strip */}
      {activeDraftRoom && activeDraft ? (
        <section className="academy-glass-panel mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 rounded-2xl border-2 border-cyan-500/40 px-5 py-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3.5">
            <PathIllustration
              slug={ROOM_TO_PATH[activeDraftRoom.course] ?? "lam-web"}
              className="h-11 w-11 shrink-0"
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                Tiếp tục bài đang dở
              </p>
              <h2 className="text-base font-extrabold">
                {activeDraftRoom.id} · {activeDraftRoom.title}
              </h2>
            </div>
          </div>
          <Link
            href={`/learn/rooms/${activeDraftRoom.slug}`}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-cyan-800 border-b-4 bg-cyan-600 px-4 py-2 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Học tiếp
          </Link>
        </section>
      ) : null}

      {/* 6 playable labs — exact symmetric 3x2 grid on desktop */}
      <section className="space-y-5">
        <SectionHeading
          kicker="Học bằng cách làm"
          title={`${m1Rooms.length} phòng thực hành tương tác`}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {m1Rooms.map((room) => {
            const draft = recentDrafts.find((d) => d.roomSlug === room.slug);
            const score =
              typeof draft?.lastScore === "number" ? draft.lastScore : 0;
            const isPro = Boolean(room.isPremiumPro);
            return (
              <Link
                key={room.id}
                href={`/learn/rooms/${room.slug}`}
                className={`academy-glow-card group relative flex flex-col rounded-3xl border-2 bg-card p-5 text-center transition-all hover:-translate-y-1 ${
                  isPro
                    ? "border-amber-400/60 shadow-[0_0_28px_-12px_rgba(251,191,36,0.45)]"
                    : "border-border"
                }`}
              >
                {isPro ? (
                  <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-amber-600 dark:text-amber-300">
                    <Crown className="h-3 w-3" aria-hidden="true" />
                    PRO PREMIUM
                  </span>
                ) : null}
                <div className="flex flex-col items-center">
                  <PathIllustration
                    slug={ROOM_TO_PATH[room.course] ?? "lam-web"}
                    className="h-14 w-14 transition-transform group-hover:scale-105"
                  />
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300">
                      {room.id}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold">
                      <Clock
                        className="h-3 w-3 text-cyan-600"
                        aria-hidden="true"
                      />
                      {room.minutes}p
                    </span>
                  </div>
                  <h3 className="mt-2 text-[15px] font-extrabold leading-snug">
                    {room.title}
                  </h3>
                </div>

                <div className="mt-auto space-y-3 pt-4">
                  <div className="space-y-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isPro
                            ? "bg-gradient-to-r from-amber-400 via-cyan-400 to-blue-500"
                            : "bg-gradient-to-r from-cyan-400 to-blue-500"
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(score, 0))}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      {draft && typeof draft.lastScore === "number"
                        ? `Điểm luyện: ${draft.lastScore}/100`
                        : isPro
                          ? "Mô phỏng Wi-Fi"
                          : "Chưa luyện tập"}
                    </p>
                  </div>
                  <div
                    className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 py-2 text-xs font-extrabold ${
                      isPro
                        ? "border-amber-600 bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
                        : "border-cyan-800 bg-cyan-600 text-white"
                    }`}
                  >
                    <Play
                      className="h-3.5 w-3.5 fill-current"
                      aria-hidden="true"
                    />
                    {isPro ? "Mở mô phỏng" : "Vào phòng"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="flex justify-center">
          <Link
            href="/learn/catalog?open=1"
            className="text-xs font-bold text-cyan-700 hover:underline dark:text-cyan-300"
          >
            Xem toàn bộ phòng đang mở →
          </Link>
        </div>
      </section>

      {/* Centered goal & daily pace selector */}
      <section className="academy-glass-panel flex flex-col items-center gap-3 rounded-2xl border p-4">
        <div className="flex flex-wrap justify-center gap-1.5">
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
                    ? "border-cyan-600 bg-cyan-600 text-white"
                    : "bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {goal.title}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
          <span className="text-muted-foreground">Nhịp học:</span>
          {[15, 30, 60].map((min) => (
            <button
              key={min}
              type="button"
              aria-pressed={dailyMinutes === min}
              onClick={() => chooseGoal(selectedGoal, min)}
              className={`rounded-lg border px-2.5 py-1 font-bold ${
                dailyMinutes === min
                  ? "border-cyan-600 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {min}p/ngày
            </button>
          ))}
        </div>
      </section>

      <SectionHeading
        kicker={displayName ? "Lộ trình của " + displayName : "Khám phá thêm"}
        title={stats.totalPaths + " lộ trình CNTT"}
      />
      <RoadmapBoard paths={filteredPaths} activeGoal={selectedGoal} />

      <Link
        href="/learn/certificates"
        className="flex items-center justify-center gap-2 rounded-2xl border bg-card p-5 font-bold"
      >
        <Award size={20} /> Xem mẫu chứng nhận <ArrowRight size={17} />
      </Link>
    </div>
  );
}
