import { LabIcon } from "@/components/academy/lab-icon";
import Link from "next/link";
import { ArrowRight, ChevronRight, LockKeyhole, Languages } from "lucide-react";
import { tracks } from "@/lib/academy/pro";
import { stages, goals, advanced, mapHref } from "@/lib/academy/lab-map";
import { getCurrentProfile } from "@/lib/auth";
import { hasAcademyPlus } from "@/lib/academy/lab-access.server";
import { LabProgress } from "@/components/academy/lab-progress";

export const metadata = { title: "Lộ trình thực hành · Academy" };

export default async function ProHome({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string; stage?: string }>;
}) {
  const { lang, stage } = await searchParams;
  const en = lang === "en",
    l = Number(en);
  const selected = stages.find((s) => s.id === stage) ?? stages[0];
  const profile = await getCurrentProfile();
  const locked = selected.id === "pentest" && !(await hasAcademyPlus(profile));
  const next = stages[stages.indexOf(selected) + 1];
  return (
    <div lang={en ? "en" : "vi"} className="lab-page">
      <nav className="lab-crumb">
        <Link href="/learn">Academy</Link>
        <ChevronRight size={14} />
        <Link href="/learn/catalog">{en ? "Catalog" : "Danh mục"}</Link>
        <Link href={mapHref(selected.id, !en)}>
          <Languages size={16} />
          {en ? "Tiếng Việt" : "English"}
        </Link>
      </nav>
      <div className="map-layout">
        <aside>
          <h1>{en ? "Learning path" : "Lộ trình thực hành"}</h1>
          <nav
            aria-label={en ? "Stages" : "Các chặng học"}
            className="map-stages"
          >
            {stages.map((s, i) => (
              <Link
                key={s.id}
                href={mapHref(s.id, en)}
                aria-current={selected === s ? "step" : undefined}
              >
                <span>
                  {s.id === "extra" ? "+" : String(i + 1).padStart(2, "0")}
                </span>
                {s.title[l]}
                {s.id === "pentest" && <small>Pro</small>}
              </Link>
            ))}
          </nav>
        </aside>
        <section>
          <header className="map-head">
            <h2>{selected.title[l]}</h2>
            <span>
              {selected.codes.length} {en ? "lessons" : "bài học"}
            </span>
          </header>
          <div className="map-rows">
            {selected.codes.map((code, i) => {
              const basic = tracks.find((t) => t.code === code);
              const paid = advanced.find((t) => t.code === code);
              if (!basic && !paid) return null;
              const slug = basic?.slug ?? paid!.slug;
              return (
                <Link
                  key={code}
                  className="map-lesson"
                  href={"/learn/pro/" + slug + (en ? "?lang=en" : "?lang=vi")}
                >
                  <LabIcon code={code} />
                  <div>
                    <div className="lesson-number">
                      {en ? "Lesson" : "Bài"} {i + 1}
                      {paid ? (
                        <small>{locked && <LockKeyhole size={12} />}Pro</small>
                      ) : (
                        <LabProgress
                          slug={slug}
                          id={profile?.id ?? "guest"}
                          en={en}
                        />
                      )}
                    </div>
                    <h3>
                      {basic ? (en ? basic.en : basic.vi) : paid!.title[l]}
                    </h3>
                    <p>{goals[code][l]}</p>
                  </div>
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
          {next && (
            <Link className="map-next" href={mapHref(next.id, en)}>
              {en ? "Next" : "Tiếp theo"} · {next.title[l]}{" "}
              <ArrowRight size={16} />
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
