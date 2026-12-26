"use client";

import * as React from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { listLocalDrafts, type LocalRoomDraft } from "@/components/academy/local-draft-store";
import { ROOM_PLANS } from "@/lib/academy/curriculum";

export function CatalogContinueBanner({ userId }: { userId: string | null }) {
  const [draft, setDraft] = React.useState<LocalRoomDraft | null>(null);

  React.useEffect(() => {
    const list = listLocalDrafts(userId);
    setDraft(list[0] ?? null);
  }, [userId]);

  if (!draft) return null;
  const room = ROOM_PLANS.find((r) => r.slug === draft.roomSlug);
  if (!room || room.status !== "published") return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-cyan-500/40 bg-cyan-500/10 px-4 py-3 text-xs sm:text-sm">
      <div>
        <span className="font-mono text-[11px] font-bold uppercase text-cyan-700 dark:text-cyan-300">
          Đang học dở trên thiết bị này
        </span>
        <p className="font-extrabold">
          {room.id} · {room.title}
          {typeof draft.lastScore === "number" ? ` (${draft.lastScore}/100)` : ""}
        </p>
      </div>
      <Link
        href={`/learn/rooms/${room.slug}`}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-cyan-600 px-4 text-xs font-extrabold text-white hover:bg-cyan-700"
      >
        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
        Học tiếp
      </Link>
    </div>
  );
}

export function CourseProgressStrip({
  userId,
  courseCode,
  openRoomSlugs,
}: {
  userId: string | null;
  courseCode: string;
  openRoomSlugs: string[];
}) {
  const [completedCount, setCompletedCount] = React.useState(0);
  const [bestScore, setBestScore] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (openRoomSlugs.length === 0) return;
    const drafts = listLocalDrafts(userId).filter((d) =>
      openRoomSlugs.includes(d.roomSlug),
    );
    const passed = drafts.filter((d) => (d.lastScore ?? 0) >= 80).length;
    setCompletedCount(passed);
    if (drafts.length > 0) {
      setBestScore(
        Math.max(...drafts.map((d) => (typeof d.lastScore === "number" ? d.lastScore : 0))),
      );
    }
  }, [userId, openRoomSlugs]);

  if (openRoomSlugs.length === 0) return null;
  const pct = Math.round((completedCount / openRoomSlugs.length) * 100);

  return (
    <div className="space-y-1.5 rounded-2xl border bg-muted/35 p-3.5 text-xs">
      <div className="flex items-center justify-between font-bold">
        <span>
          Tiến độ khóa {courseCode}: {completedCount}/{openRoomSlugs.length} bài đạt
        </span>
        <span className="font-mono text-cyan-700 dark:text-cyan-300">
          {pct}%{bestScore !== null ? ` · Cao nhất ${bestScore}/100` : ""}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
