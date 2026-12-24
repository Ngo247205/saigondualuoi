import Link from "next/link";
import { Code2, ShieldCheck, Terminal, ArrowRight } from "lucide-react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { PolicyLinks } from "@/components/layout/social-header";
import { WindingRoadmapHeroSvg } from "@/components/academy/visual-illustrations";
import { DEFAULT_APP_HOME } from "@/lib/navigation";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <div className="grid min-h-dvh lg:grid-cols-[1.08fr_1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r bg-slate-950 p-9 text-slate-100 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_18%,rgba(20,184,166,0.25),transparent_55%),radial-gradient(ellipse_at_85%_82%,rgba(245,158,11,0.16),transparent_58%)]"
          />
          <div className="relative z-10 flex items-center justify-between">
            <Link href={DEFAULT_APP_HOME} aria-label="saigondualuoi — Học tập">
              <Brand />
            </Link>
            <Link
              href={DEFAULT_APP_HOME}
              className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/35 bg-teal-500/15 px-3.5 py-1.5 text-xs font-bold text-teal-200 transition-colors hover:bg-teal-500/25"
            >
              Vào học thử ngay
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="relative z-10 my-auto space-y-6 py-6">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-200">
                saigondualuoi Academy
              </span>
              <h1 className="text-4xl font-extrabold tracking-tight text-white xl:text-5xl">
                Học CNTT theo bản đồ.
                <br />
                Làm bài ngay từng bước.
              </h1>
            </div>

            <div className="flex justify-center rounded-3xl border border-slate-800 bg-slate-900/70 p-4">
              <WindingRoadmapHeroSvg />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
              <Link
                href="/learn/rooms/web1-01"
                className="flex items-center gap-1.5 rounded-2xl border border-teal-500/30 bg-teal-500/10 p-2.5 font-bold text-teal-100 transition-transform hover:-translate-y-0.5"
              >
                <Code2 className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                <span>WEB1-01</span>
              </Link>
              <Link
                href="/learn/rooms/js1-01"
                className="flex items-center gap-1.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-2.5 font-bold text-amber-100 transition-transform hover:-translate-y-0.5"
              >
                <Terminal className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                <span>JS1-01</span>
              </Link>
              <Link
                href="/learn/rooms/sec1-01"
                className="flex items-center gap-1.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 font-bold text-emerald-100 transition-transform hover:-translate-y-0.5"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>SEC1-01</span>
              </Link>
              <Link
                href="/learn/rooms/vapt1-01"
                className="flex items-center gap-1.5 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-2.5 font-bold text-sky-100 transition-transform hover:-translate-y-0.5"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
                <span>VAPT1-01</span>
              </Link>
              <Link
                href="/learn/rooms/ai1-01"
                className="flex items-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-2.5 font-bold text-rose-100 transition-transform hover:-translate-y-0.5 sm:col-span-2"
              >
                <Code2 className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                <span>AI1-01 · Train Model AI</span>
              </Link>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-slate-400">
            <span>Học tập · Slide &amp; Word · Nhạc · Game</span>
            <span>saigondualuoi © 2026</span>
          </div>
        </aside>

        <main className="flex min-w-0 flex-col">
          <header className="flex items-center justify-between border-b px-5 py-3.5 lg:justify-end lg:border-b-0">
            <Link href={DEFAULT_APP_HOME} className="lg:hidden" aria-label="saigondualuoi — Học tập">
              <Brand />
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href={DEFAULT_APP_HOME}
                className="text-xs font-bold text-teal-700 hover:underline dark:text-teal-300"
              >
                Về Học tập
              </Link>
              <ThemeToggle />
            </div>
          </header>
          <div className="mx-auto my-auto w-full max-w-[480px] px-5 py-8">{children}</div>
          <footer className="px-6 pb-4">
            <div className="flex justify-center">
              <PolicyLinks />
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
