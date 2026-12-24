"use client";

import * as React from "react";
import Link from "next/link";
import { Award, CheckCircle2, Clock, Code2, Lock, Play, ShieldCheck, Terminal } from "lucide-react";
import type { RoomPlanSpec } from "@/lib/academy/types";

const OFFSET_PATTERN = [
  "translate-x-0",
  "sm:translate-x-14",
  "sm:translate-x-24",
  "sm:translate-x-10",
  "sm:-translate-x-12",
  "sm:-translate-x-24",
  "sm:-translate-x-10",
];

/**
 * Duolingo-style winding S-curve lesson map for courses.
 * Big tactile 3D-pressable lesson nodes with icons, clear open/locked states,
 * and minimal text so learners stay energized instead of overwhelmed.
 */
export function DuolingoPathMap({
  courseCode,
  rooms,
  hasProjectAndExam = true,
}: {
  courseCode: string;
  rooms: readonly RoomPlanSpec[];
  hasProjectAndExam?: boolean;
}) {
  const Icon =
    courseCode.startsWith("SEC")
      ? ShieldCheck
      : courseCode.startsWith("JS")
        ? Terminal
        : Code2;

  return (
    <div className="relative mx-auto flex max-w-xl flex-col items-center py-4">
      {rooms.map((room, idx) => {
        const isOpen = room.status === "published";
        const offset = OFFSET_PATTERN[idx % OFFSET_PATTERN.length];
        return (
          <div key={room.id} className="relative flex w-full flex-col items-center">
            {idx > 0 ? (
              <div
                aria-hidden="true"
                className="my-1 h-7 w-1 rounded-full bg-border"
              />
            ) : null}

            <Link
              href={`/learn/rooms/${room.slug}`}
              className={`group relative flex flex-col items-center transition-transform ${offset}`}
            >
              {isOpen ? (
                <span className="mb-1.5 rounded-full border border-teal-500/40 bg-teal-500/15 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  Bắt đầu ngay
                </span>
              ) : null}

              <div
                className={`flex h-20 w-20 items-center justify-center rounded-full border-4 border-b-[7px] transition-all group-hover:-translate-y-1 group-active:translate-y-0.5 ${
                  isOpen
                    ? "border-teal-700 bg-teal-500 text-white shadow-lg shadow-teal-500/30"
                    : "border-border bg-muted text-muted-foreground"
                }`}
              >
                {isOpen ? (
                  <Play className="ml-0.5 h-8 w-8 fill-current" aria-hidden="true" />
                ) : (
                  <Lock className="h-6 w-6" aria-hidden="true" />
                )}
              </div>

              <div className="mt-2 flex flex-col items-center text-center">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold">
                  <Icon className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  {room.id}
                  {isOpen ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  ) : null}
                </span>
                <span className="mt-0.5 max-w-[220px] text-sm font-bold leading-snug">
                  {room.title}
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {room.minutes} phút · {isOpen ? "Mở thử M1" : `Mốc ${room.milestone}`}
                </span>
              </div>
            </Link>
          </div>
        );
      })}

      {hasProjectAndExam ? (
        <div className="mt-2 flex flex-col items-center">
          <div aria-hidden="true" className="my-1 h-7 w-1 rounded-full bg-border" />
          <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-amber-500/40 bg-amber-500/5 px-5 py-3.5 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300">
              <Award className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-1.5 text-xs font-extrabold">Dự án + Kỳ thi + Chứng nhận nội bộ</p>
            <p className="text-[11px] text-muted-foreground">Mở khóa khi hoàn thành đủ phòng</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
