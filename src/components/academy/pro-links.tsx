import Link from "next/link";
import {
  ShieldCheck,
  Gamepad2,
  Languages,
  ChartColumn,
  Network,
  AudioLines,
  ArrowUpRight,
} from "lucide-react";
export function ProLinks() {
  return (
    <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {(
        [
          [
            "/learn/pro",
            "20 lộ trình an ninh mạng",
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
          className="group flex flex-wrap items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950 p-4 text-white hover:border-cyan-400"
        >
          <Icon className={tone} size={28} />
          <div className="flex-1">
            <h2 className="text-sm font-bold">{title}</h2>
            <p className="text-xs text-slate-300">{desc}</p>
          </div>
          <ArrowUpRight className="hidden text-slate-400 sm:block" size={16} />
        </Link>
      ))}
    </section>
  );
}
