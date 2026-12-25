"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Crown, Lock } from "lucide-react";
import { PathIllustration } from "@/components/academy/visual-illustrations";
import type { LearningPathSpec } from "@/lib/academy/types";

const OPEN_PATH_SLUGS = new Set([
  "lam-web",
  "lap-trinh-javascript",
  "an-toan-thong-tin",
  "kiem-thu-bao-mat-va-lo-hong",
  "ai-va-huan-luyen-model",
  "an-ninh-mang-khong-day-pro",
]);

const ROLE_SLUGS = new Set([
  "lam-web",
  "frontend",
  "backend-va-api",
  "an-toan-thong-tin",
  "kiem-thu-bao-mat-va-lo-hong",
  "an-ninh-mang-khong-day-pro",
  "ai-va-huan-luyen-model",
  "phat-trien-di-dong",
  "cloud-va-devops",
  "kiem-thu-phan-mem",
]);

const SPINE = [
  { code: "WEB1-01", label: "HTML Web", href: "/learn/rooms/web1-01", color: "bg-cyan-400 border-cyan-700 text-slate-950" },
  { code: "JS1-01", label: "JavaScript", href: "/learn/rooms/js1-01", color: "bg-amber-400 border-amber-600 text-slate-950" },
  { code: "SEC1-01", label: "Phòng thủ MFA", href: "/learn/rooms/sec1-01", color: "bg-emerald-400 border-emerald-700 text-slate-950" },
  { code: "VAPT1-01", label: "Test IO / IDOR", href: "/learn/rooms/vapt1-01", color: "bg-blue-500 border-blue-800 text-white" },
  { code: "AI1-01", label: "Train Model AI", href: "/learn/rooms/ai1-01", color: "bg-violet-500 border-violet-800 text-white" },
  { code: "WIFI1-01", label: "Wi-Fi PRO", href: "/learn/rooms/wifi1-01", color: "bg-gradient-to-r from-cyan-400 to-amber-300 border-amber-600 text-slate-950" },
] as const;

/** Card width classes: 1 → 2 → 3 columns; incomplete last rows stay centered (symmetric). */
const CARD_WIDTH =
  "w-full sm:w-[calc((100%_-_0.75rem)/2)] xl:w-[calc((100%_-_1.5rem)/3)]";

function GroupDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-500/40" />
      <span className="rounded-full border border-cyan-500/30 bg-background px-3 py-0.5 text-center text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cyan-500/40" />
    </div>
  );
}

/**
 * roadmap.sh-inspired visual track grid for all 16 modern IT paths.
 * Displays Cơ bản → Nâng cao → PRO progression with custom SVG icons.
 */
export function RoadmapBoard({
  paths,
  activeGoal,
}: {
  paths: readonly LearningPathSpec[];
  activeGoal: string;
}) {
  const rolePaths = paths.filter((p) => ROLE_SLUGS.has(p.slug));
  const skillPaths = paths.filter((p) => !ROLE_SLUGS.has(p.slug));

  const renderCard = (p: LearningPathSpec) => {
    const isOpen = p.order >= 18 || OPEN_PATH_SLUGS.has(p.slug);
    const isPro = Boolean(p.isPremiumPro);
    return (
      <Link
        key={p.id}
        href={`/learn/paths/${p.slug}`}
        className={`academy-glow-card group relative flex items-center gap-3.5 rounded-2xl border-2 bg-card p-3.5 transition-all hover:-translate-y-0.5 ${CARD_WIDTH} ${
          isPro
            ? "border-amber-400/60 shadow-[0_0_24px_-12px_rgba(251,191,36,0.4)]"
            : isOpen
              ? "border-cyan-500/45"
              : "border-border"
        }`}
      >
        <div className="shrink-0 rounded-xl bg-muted/40 p-1.5 transition-transform group-hover:scale-105">
          <PathIllustration slug={p.slug} className="h-11 w-11" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-extrabold leading-snug group-hover:text-cyan-700 dark:group-hover:text-cyan-300">
              {p.shortTitle}
            </h3>
            {isPro ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/50 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                <Crown className="h-3 w-3" aria-hidden="true" />
                PRO
              </span>
            ) : isOpen ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Mở ngay
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                Kế hoạch
              </span>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            {p.courseCodes.map((code, idx) => (
              <React.Fragment key={code}>
                <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                  {code}
                </span>
                {idx < p.courseCodes.length - 1 ? (
                  <span className="text-[10px] text-cyan-600 dark:text-cyan-400" aria-hidden="true">
                    →
                  </span>
                ) : null}
              </React.Fragment>
            ))}
          </div>
          <p className="mt-1 text-[10px] font-semibold text-muted-foreground">{p.order >= 18 ? "VI / EN · Thực hành" : "Cơ bản → Nâng cao → PRO"}</p>
        </div>
        <ArrowRight
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-500"
          aria-hidden="true"
        />
      </Link>
    );
  };

  return (
    <section className="academy-glass-panel space-y-6 rounded-3xl border p-5 sm:p-6">
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">
          Bản đồ lộ trình
        </span>
        <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
          {paths.length} lộ trình · Cơ bản → Nâng cao → PRO
        </h2>
        <span className="academy-heading-bar" aria-hidden="true" />
        <span className="mt-1 text-xs text-muted-foreground">
          {activeGoal === "explore"
            ? "6 phòng cơ bản và 23 chuyên đề song ngữ"
            : "Đang lọc theo mục tiêu đã chọn"}
        </span>
      </div>

      {/* Connected starting spine (6 playable labs) */}
      <div className="overflow-x-auto pb-1">
        <div className="mx-auto flex min-w-[740px] max-w-5xl items-center justify-between gap-2 rounded-2xl border border-dashed border-cyan-500/30 bg-muted/25 p-3">
          {SPINE.map((node, idx) => (
            <React.Fragment key={node.code}>
              <Link
                href={node.href}
                className={`flex min-w-[104px] flex-col items-center rounded-xl border-2 border-b-4 px-3 py-2 text-center transition-transform hover:-translate-y-0.5 active:translate-y-0 ${node.color}`}
              >
                <span className="font-mono text-xs font-extrabold">{node.code}</span>
                <span className="text-[10px] font-semibold opacity-95">{node.label}</span>
              </Link>
              {idx < SPINE.length - 1 ? (
                <span className="academy-spine-link flex-1" aria-hidden="true" />
              ) : null}
            </React.Fragment>
          ))}
        </div>
      </div>

      {rolePaths.length > 0 ? (
        <div className="space-y-3">
          <GroupDivider label="Lộ trình nghề nghiệp · Web · AI · Bảo mật · Test IO · Mobile · DevOps" />
          <div className="flex flex-wrap justify-center gap-3">{rolePaths.map(renderCard)}</div>
        </div>
      ) : null}

      {skillPaths.length > 0 ? (
        <div className="space-y-3">
          <GroupDivider label="Nền tảng · Dữ liệu · System Design PRO" />
          <div className="flex flex-wrap justify-center gap-3">{skillPaths.map(renderCard)}</div>
        </div>
      ) : null}
    </section>
  );
}
