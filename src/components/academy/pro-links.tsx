import Link from "next/link";
import {
  ShieldCheck,
  Gamepad2,
  Languages,
  ChartColumn,
  Network,
  AudioLines,
  ClipboardCheck,
  ArrowUpRight,
} from "lucide-react";

export function ProLinks() {
  return (
    <section
      aria-label="Công cụ & Chuyên ngành nổi bật"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
    >
      {(
        [
          [
            "/learn/pro?stage=pentest",
            "Pentest nâng cao",
            "Academy Pro",
            ClipboardCheck,
            "text-emerald-300",
          ],
          [
            "/learn/pro",
            "Lộ trình thực hành",
            "SOC • Web • Server",
            ShieldCheck,
            "text-cyan-300",
          ],
          [
            "/learn/pro/technical-english?lang=en",
            "English for IT",
            "Viết báo cáo sự cố",
            Languages,
            "text-amber-300",
          ],
          [
            "/learn/pro/game-development",
            "Làm game 2D",
            "Chuyển động & va chạm",
            Gamepad2,
            "text-violet-300",
          ],
          [
            "/learn/pro/ads-performance",
            "Chạy quảng cáo",
            "CTR • CPA • ROAS",
            ChartColumn,
            "text-lime-300",
          ],
          [
            "/studio/diagram",
            "Diagram Design",
            "Văn bản → Sơ đồ",
            Network,
            "text-sky-300",
          ],
          [
            "/music/voice",
            "VoiceStudio",
            "Đọc • Lọc âm • Chép lời",
            AudioLines,
            "text-pink-300",
          ],
        ] as const
      ).map(([href, title, desc, Icon, tone]) => (
        <Link
          href={href}
          key={href}
          className="group flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950 p-3.5 text-white transition-colors hover:border-cyan-400"
        >
          <Icon className={`shrink-0 ${tone}`} size={24} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xs font-bold sm:text-sm">{title}</h2>
            <p className="truncate text-[11px] text-slate-300">{desc}</p>
          </div>
          <ArrowUpRight className="hidden shrink-0 text-slate-400 sm:block" size={14} />
        </Link>
      ))}
    </section>
  );
}
