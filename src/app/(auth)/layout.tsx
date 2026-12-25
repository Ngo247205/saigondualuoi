import Link from "next/link";
import { ArrowRight, Bug, Code2, Cpu, ShieldCheck, Terminal, Wifi } from "lucide-react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { PolicyLinks } from "@/components/layout/social-header";
import { WindingRoadmapHeroSvg } from "@/components/academy/visual-illustrations";
import { DEFAULT_APP_HOME } from "@/lib/navigation";

const LAB_CHIPS = [
  { href: "/learn/rooms/web1-01", code: "WEB1-01", label: "Web", icon: Code2, cls: "border-cyan-400/35 bg-cyan-500/10 text-cyan-100", ic: "text-cyan-300" },
  { href: "/learn/rooms/js1-01", code: "JS1-01", label: "JavaScript", icon: Terminal, cls: "border-amber-400/35 bg-amber-500/10 text-amber-100", ic: "text-amber-300" },
  { href: "/learn/rooms/sec1-01", code: "SEC1-01", label: "Bảo mật", icon: ShieldCheck, cls: "border-emerald-400/35 bg-emerald-500/10 text-emerald-100", ic: "text-emerald-300" },
  { href: "/learn/rooms/vapt1-01", code: "VAPT1-01", label: "Test IO", icon: Bug, cls: "border-blue-400/35 bg-blue-500/10 text-blue-100", ic: "text-blue-300" },
  { href: "/learn/rooms/ai1-01", code: "AI1-01", label: "Train AI", icon: Cpu, cls: "border-violet-400/35 bg-violet-500/10 text-violet-100", ic: "text-violet-300" },
  { href: "/learn/rooms/wifi1-01", code: "WIFI1-01", label: "Wi-Fi PRO", icon: Wifi, cls: "border-amber-400/45 bg-amber-500/15 text-amber-100", ic: "text-amber-300" },
] as const;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="academy-shell min-h-dvh">
      <div className="grid min-h-dvh lg:grid-cols-2">
        <aside className="academy-hero-tech relative hidden flex-col justify-between overflow-hidden rounded-none border-0 border-r p-9 text-slate-100 lg:flex">
          <div className="relative z-10 flex items-center justify-between">
            <Link href={DEFAULT_APP_HOME} aria-label="saigondualuoi — Học tập">
              <Brand />
            </Link>
            <Link
              href={DEFAULT_APP_HOME}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-bold text-cyan-200 transition-colors hover:bg-cyan-500/20"
            >
              Vào học thử ngay
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="relative z-10 mx-auto my-auto w-full max-w-[560px] space-y-6 py-6 text-center">
            <div className="flex flex-col items-center space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" aria-hidden="true" />
                saigondualuoi Academy · IT Lab
              </span>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white xl:text-5xl">
                Học CNTT theo bản đồ.
                <br />
                <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                  Làm bài ngay từng bước.
                </span>
              </h1>
              <p className="font-mono text-xs text-slate-400">
                <span className="text-cyan-300">$</span> 40 lộ trình · Cơ bản → Nâng cao → PRO PREMIUM
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-cyan-400/25 bg-slate-950/70 shadow-[0_0_40px_-12px_rgba(34,211,238,0.45)]">
              <div className="flex items-center gap-1.5 border-b border-cyan-400/15 bg-slate-900/80 px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span className="ml-2 font-mono text-[11px] text-slate-400">roadmap.sdl — 17 paths</span>
              </div>
              <div className="flex justify-center p-4">
                <WindingRoadmapHeroSvg />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              {LAB_CHIPS.map((chip) => (
                <Link
                  key={chip.code}
                  href={chip.href}
                  className={`flex flex-col items-center gap-1 rounded-2xl border p-2.5 font-bold transition-transform hover:-translate-y-0.5 ${chip.cls}`}
                >
                  <chip.icon className={`h-4 w-4 shrink-0 ${chip.ic}`} aria-hidden="true" />
                  <span className="font-mono text-[11px]">{chip.code}</span>
                  <span className="text-[10px] font-semibold opacity-80">{chip.label}</span>
                </Link>
              ))}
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
                className="text-xs font-bold text-cyan-700 hover:underline dark:text-cyan-300"
              >
                Về Học tập
              </Link>
              <ThemeToggle />
            </div>
          </header>
          <div className="mx-auto my-auto w-full max-w-[480px] px-5 py-8">
            <div className="academy-glass-panel rounded-3xl border p-6 shadow-[0_20px_50px_-30px_rgba(34,211,238,0.45)] sm:p-7">
              {children}
            </div>
          </div>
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
