import { ProLinks } from "@/components/academy/pro-links";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BrainCircuit, Bug, ClipboardCheck, Code2, LayoutGrid, ShieldCheck, Terminal, Wifi } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ROOM_PLANS } from "@/lib/academy/curriculum";

export const metadata: Metadata = {
  title: "Luyện tập theo kỹ năng",
  description: "Ôn lại các bài thực hành theo kỹ năng, tách biệt hoàn toàn với kỳ thi chính thức.",
};

export default function LearnPracticePage() {
  const m1Rooms = ROOM_PLANS.filter((r) => r.status === "published" && !r.course.startsWith("LAB"));

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
          Khu luyện tập tự do
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight">Luyện tập theo kỹ năng</h1>
        <p className="text-sm text-muted-foreground">
          Kết quả luyện tập tại đây tách biệt với kỳ thi chính thức. Bạn có thể làm lại nhiều lần,
          thử các ca biên và xem giải thích lỗi mà không mất điểm tốt nhất.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/learn/cyber" className="inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-3 text-sm font-bold text-white"><ShieldCheck size={18}/> Phòng thủ mạng · 10 thử thách <ArrowRight size={18}/></Link>
          <Link href="/learn/labs/css-overflow" className="inline-flex items-center gap-2 rounded-xl border bg-card px-4 py-3 text-sm font-bold hover:border-teal-500"><LayoutGrid size={18} className="text-teal-600"/> Lab CSS Sandbox 360/768/1366 <ArrowRight size={16}/></Link>
          <Link href="/learn/pro" className="inline-flex items-center gap-2 rounded-xl border bg-card px-4 py-3 text-sm font-bold hover:border-cyan-500"><ClipboardCheck size={18} className="text-cyan-600"/> Lộ trình thực hành <ArrowRight size={16}/></Link>
        </div>
      </header>
      <ProLinks />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {m1Rooms.map((room) => {
          const Icon =
            room.course === "WEB1"
              ? Code2
              : room.course === "JS1"
                ? Terminal
                : room.course === "VAPT1"
                  ? Bug
                  : room.course === "AI1"
                    ? BrainCircuit
                    : room.course === "WIFI1"
                      ? Wifi
                      : ShieldCheck;
          return (
            <article key={room.id} className="flex flex-col justify-between rounded-2xl border bg-card p-5">
              <div className="space-y-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                  {room.id} · {room.minutes} phút
                </p>
                <h2 className="text-base font-bold">{room.title}</h2>
                <p className="text-xs leading-relaxed text-muted-foreground">{room.acceptance}</p>
              </div>
              <div className="mt-4">
                <Link
                  href={`/learn/rooms/${room.slug}`}
                  className={buttonVariants({
                    size: "sm",
                    className: "w-full bg-teal-600 text-white hover:bg-teal-700",
                  })}
                >
                  Vào luyện tập
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
