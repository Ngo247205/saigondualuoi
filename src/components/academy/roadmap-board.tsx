"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { PathIllustration } from "@/components/academy/visual-illustrations";
import type { LearningPathSpec } from "@/lib/academy/types";

const OPEN_PATH_SLUGS = new Set(["lam-web", "lap-trinh-javascript", "an-toan-thong-tin"]);

/**
 * roadmap.sh-inspired visual flowchart & track grid.
 * Splits Role-Based tracks (Nghề nghiệp) and Skill-Based tracks (Kỹ năng),
 * uses visual SVG icons, short punchy labels, and clear open vs planned pills.
 */
export function RoadmapBoard({
  paths,
  activeGoal,
}: {
  paths: readonly LearningPathSpec[];
  activeGoal: string;
}) {
  const roleSlugs = new Set([
    "lam-web",
    "frontend",
    "backend-va-api",
    "an-toan-thong-tin",
    "cloud-va-devops",
    "kiem-thu-phan-mem",
  ]);

  const rolePaths = paths.filter((p) => roleSlugs.has(p.slug));
  const skillPaths = paths.filter((p) => !roleSlugs.has(p.slug));

  const renderCard = (p: LearningPathSpec) => {
    const isOpen = OPEN_PATH_SLUGS.has(p.slug);
    return (
      <Link
        key={p.id}
        href={`/learn/paths/${p.slug}`}
        className={`group relative flex items-center gap-3.5 rounded-2xl border-2 bg-card p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-md ${
          isOpen
            ? "border-teal-500/45 shadow-sm hover:border-teal-500"
            : "border-border hover:border-teal-500/35"
        }`}
      >
        <div className="shrink-0 rounded-xl bg-muted/40 p-1.5 transition-transform group-hover:scale-105">
          <PathIllustration slug={p.slug} className="h-11 w-11" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-extrabold group-hover:text-teal-700 dark:group-hover:text-teal-300">
              {p.shortTitle}
            </h3>
            {isOpen ? (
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
                  <span className="text-[10px] text-muted-foreground" aria-hidden="true">
                    →
                  </span>
                ) : null}
              </React.Fragment>
            ))}
          </div>
        </div>
        <ArrowRight
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600"
          aria-hidden="true"
        />
      </Link>
    );
  };

  return (
    <div className="space-y-6">
      {/* Visual Core Spine (roadmap.sh style) */}
      <div className="rounded-3xl border bg-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <h2 className="text-base font-extrabold">Bản đồ lộ trình chuẩn (kiểu roadmap.sh)</h2>
          </div>
          <span className="text-xs text-muted-foreground">
            {activeGoal === "explore" ? "12 lộ trình · 37 khóa dự kiến" : "Đang lọc theo mục tiêu"}
          </span>
        </div>

        {/* Visual Connected Starting Spine */}
        <div className="mb-5 overflow-x-auto pb-1">
          <div className="flex min-w-[540px] items-center justify-between gap-2 rounded-2xl border border-dashed bg-muted/25 p-3">
            {[
              { code: "WEB1-01", label: "HTML", href: "/learn/rooms/web1-01", color: "bg-teal-500 border-teal-700 text-white" },
              { code: "JS1-01", label: "JavaScript", href: "/learn/rooms/js1-01", color: "bg-amber-400 border-amber-600 text-slate-950" },
              { code: "SEC1-01", label: "Bảo mật MFA", href: "/learn/rooms/sec1-01", color: "bg-emerald-500 border-emerald-700 text-white" },
              { code: "M3 · 21 phòng", label: "Dự án & Thi", href: "/learn/catalog", color: "bg-card border-border text-muted-foreground" },
              { code: "M4 · 36 SEC", label: "Phòng thủ sâu", href: "/learn/paths/an-toan-thong-tin", color: "bg-card border-border text-muted-foreground" },
            ].map((node, idx, arr) => (
              <React.Fragment key={node.code}>
                <Link
                  href={node.href}
                  className={`flex flex-col items-center rounded-xl border-2 border-b-4 px-3 py-2 text-center transition-transform hover:-translate-y-0.5 active:translate-y-0 ${node.color}`}
                >
                  <span className="font-mono text-xs font-extrabold">{node.code}</span>
                  <span className="text-[10px] font-semibold opacity-90">{node.label}</span>
                </Link>
                {idx < arr.length - 1 ? (
                  <span className="text-sm font-bold text-muted-foreground" aria-hidden="true">
                    ──▶
                  </span>
                ) : null}
              </React.Fragment>
            ))}
          </div>
        </div>

        {rolePaths.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-px flex-1 bg-border" />
              <span className="rounded-full border bg-background px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Lộ trình theo nghề nghiệp
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rolePaths.map(renderCard)}
            </div>
          </div>
        ) : null}

        {skillPaths.length > 0 ? (
          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-px flex-1 bg-border" />
              <span className="rounded-full border bg-background px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Lộ trình theo kỹ năng &amp; nền tảng
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {skillPaths.map(renderCard)}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
