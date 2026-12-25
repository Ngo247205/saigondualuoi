import Link from "next/link";
import { tracks } from "@/lib/academy/pro";
import { ArrowUpRight } from "lucide-react";
export const metadata = { title: "Academy Pro · VI / EN" };
export default async function ProHome({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const en = (await searchParams).lang === "en";
  return (
    <div lang={en ? "en" : "vi"} className="mx-auto max-w-6xl space-y-6">
      <nav className="flex justify-between font-bold">
        <Link href="/learn">← Academy</Link>
        <Link href={en ? "/learn/pro" : "/learn/pro?lang=en"}>
          {en ? "Tiếng Việt" : "English"}
        </Link>
      </nav>
      <h1 className="text-3xl font-extrabold">
        {en
          ? "Network defense · 20 case studies"
          : "An ninh mạng · 20 lộ trình tình huống"}
      </h1>
      <p>
        {en
          ? "Use the evidence to make three decisions. Finish with a field report."
          : "Quan sát dữ liệu, đưa ra ba quyết định và viết báo cáo thực hành."}
      </p>
      {[
        [0, 5, "01 / Web & IAM"],
        [5, 10, "02 / AppSec & Data"],
        [10, 15, "03 / Cloud & DevSecOps"],
        [15, 20, "04 / SOC & Recovery"],
        [20, 23, "05 / English • Game • Ads"],
      ].map(([a, b, label]) => (
        <section key={label}>
          <h2 className="mb-3 font-mono text-sm font-bold text-cyan-800 dark:text-cyan-300">
            {label}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tracks.slice(+a, +b).map((t) => (
              <Link
                key={t.slug}
                className="academy-glow-card rounded-2xl border bg-card p-4"
                href={"/learn/pro/" + t.slug + (en ? "?lang=en" : "")}
              >
                <ArrowUpRight size={18} className="float-right" />
                <strong>{en ? t.en : t.vi}</strong>
                <p className="mt-2 text-sm text-muted-foreground">
                  {en ? t.scenario : t.context}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
