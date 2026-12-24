"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, StickyNote, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  listLocalDrafts,
  removeLocalDraft,
  type LocalRoomDraft,
} from "@/components/academy/local-draft-store";
import { ROOM_PLANS } from "@/lib/academy/curriculum";

const NOTE_STORAGE_PREFIX = "saigondualuoi:academy:notes:";

export function LearnerProfileClient({
  userId,
  displayName,
  username,
}: {
  userId: string;
  displayName: string;
  username: string;
}) {
  const [drafts, setDrafts] = React.useState<LocalRoomDraft[]>([]);
  const [notes, setNotes] = React.useState("");
  const [noteStatus, setNoteStatus] = React.useState("");

  React.useEffect(() => {
    setDrafts(listLocalDrafts(userId));
    try {
      const saved = localStorage.getItem(`${NOTE_STORAGE_PREFIX}${userId}`);
      if (saved) setNotes(saved);
    } catch {
      // Ignore
    }
  }, [userId]);

  const saveNotes = () => {
    try {
      localStorage.setItem(`${NOTE_STORAGE_PREFIX}${userId}`, notes);
      setNoteStatus("Đã lưu ghi chú học tập riêng trên thiết bị này.");
    } catch {
      setNoteStatus("Không thể lưu ghi chú vào bộ nhớ trình duyệt.");
    }
  };

  const handleDeleteDraft = (slug: string) => {
    removeLocalDraft(userId, slug);
    setDrafts(listLocalDrafts(userId));
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1 rounded-3xl border bg-card p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
          Hồ sơ học tập cá nhân
        </p>
        <h1 className="text-2xl font-extrabold">{displayName}</h1>
        <p className="text-sm text-muted-foreground">
          @{username} · Bản M1 lưu bản nháp và ghi chú riêng theo tài khoản trên thiết bị này; đồng
          bộ đám mây có phân quyền RLS sẽ mở ở M2.
        </p>
      </header>

      <section className="space-y-3 rounded-2xl border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <BookOpen className="h-4 w-4 text-teal-600" aria-hidden="true" />
            Phòng thực hành đang làm trên thiết bị ({drafts.length})
          </h2>
          <Link href="/learn/catalog?open=1" className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300">
            Mở thêm phòng →
          </Link>
        </div>

        {drafts.length === 0 ? (
          <div className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
            Bạn chưa bắt đầu phòng thực hành nào trên thiết bị này. Hãy thử mở{" "}
            <Link href="/learn/rooms/web1-01" className="font-semibold text-teal-700 underline dark:text-teal-300">
              WEB1-01
            </Link>
            ,{" "}
            <Link href="/learn/rooms/js1-01" className="font-semibold text-teal-700 underline dark:text-teal-300">
              JS1-01
            </Link>{" "}
            hoặc{" "}
            <Link href="/learn/rooms/sec1-01" className="font-semibold text-teal-700 underline dark:text-teal-300">
              SEC1-01
            </Link>
            .
          </div>
        ) : (
          <ul className="space-y-2.5">
            {drafts.map((d) => {
              const room = ROOM_PLANS.find((r) => r.slug === d.roomSlug);
              return (
                <li
                  key={d.roomSlug}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-3.5"
                >
                  <div>
                    <p className="flex items-center gap-2 text-sm font-bold">
                      <span className="font-mono text-teal-700 dark:text-teal-300">
                        {room?.id ?? d.roomSlug.toUpperCase()}
                      </span>
                      <span>{room?.title ?? "Phòng thực hành"}</span>
                      {d.lastPassed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {typeof d.lastScore === "number"
                        ? `Luyện gần nhất: ${d.lastScore}/100 (${d.lastPassed ? "Đạt luyện tập" : "Chưa đạt"})`
                        : "Đã lưu nháp, chưa nhấn kiểm tra"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/learn/rooms/${d.roomSlug}`}
                      className={buttonVariants({
                        size: "sm",
                        className: "bg-teal-600 text-white hover:bg-teal-700",
                      })}
                    >
                      Tiếp tục
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Button
                      type="button"
                      size="iconSm"
                      variant="ghost"
                      aria-label={`Xóa nháp ${d.roomSlug}`}
                      onClick={() => handleDeleteDraft(d.roomSlug)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border bg-card p-5">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <StickyNote className="h-4 w-4 text-amber-500" aria-hidden="true" />
          Ghi chú học tập cá nhân
        </h2>
        <Textarea
          rows={5}
          maxLength={4000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ghi lại các lỗi thường gặp, khái niệm cần ôn hoặc dàn ý sản phẩm cuối khóa của bạn..."
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="sm" onClick={saveNotes} className="bg-teal-600 text-white hover:bg-teal-700">
            Lưu ghi chú
          </Button>
          {noteStatus ? (
            <span role="status" className="text-xs font-medium text-teal-700 dark:text-teal-300">
              {noteStatus}
            </span>
          ) : null}
        </div>
      </section>
    </div>
  );
}
