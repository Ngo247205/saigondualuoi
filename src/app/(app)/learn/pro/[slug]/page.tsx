import { notFound } from "next/navigation";
import { LabIcon } from "@/components/academy/lab-icon";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { tracks } from "@/lib/academy/pro";
import { advanced, goals, mapHref, stages } from "@/lib/academy/lab-map";
import { hasAcademyPlus } from "@/lib/academy/lab-access.server";
import { plusCases } from "@/lib/academy/plus-cases.server";
import { PlusWorkshop } from "@/components/academy/plus-workshop";
import { ProLab } from "@/components/academy/pro-lab";
import { getCurrentProfile } from "@/lib/auth";

export default async function Lab({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { slug } = await params;
  const item = tracks.find((t) => t.slug === slug);
  const course = advanced.find((t) => t.slug === slug);
  if (!item && !course) notFound();
  const profile = await getCurrentProfile();
  const en = (await searchParams).lang === "en",
    l = +en;
  if (course) {
    const unlocked = await hasAcademyPlus(profile);
    return (
      <div lang={en ? "en" : "vi"} className="lab-page">
        <nav className="lab-crumb">
          <Link href={mapHref("pentest", en)}>
            ← {en ? "Advanced pentest" : "Pentest nâng cao"}
          </Link>
          <span className="plus-label">Pro</span>
          <Link href={"/learn/pro/" + slug + (en ? "" : "?lang=en")}>
            {en ? "Tiếng Việt" : "English"}
          </Link>
        </nav>
        <h1 className="lab-title">{course.title[l]}</h1>
        {unlocked ? (
          <PlusWorkshop
            key={slug}
            title={course.title[l]}
            code={course.code}
            en={en}
            steps={plusCases(course.code)}
          />
        ) : (
          <section className="lab-split mt-7">
            <div className="case-outline">
              <LabIcon code={course.code} size={32} />
              <h2>{en ? "What you will submit" : "Sản phẩm cuối bài"}</h2>
              <p>
                {en
                  ? "A handover with three pieces of evidence, a decision and a follow-up plan."
                  : "Báo cáo bàn giao gồm ba bằng chứng, kết luận và kế hoạch kiểm tra tiếp theo."}
              </p>
              <ol>
                {(course.code === "pentest"
                  ? en
                    ? [
                        "Check authorization",
                        "Compare evidence",
                        "Write a finding",
                      ]
                    : [
                        "Xác nhận phạm vi",
                        "Đối chiếu bằng chứng",
                        "Viết phát hiện",
                      ]
                  : en
                    ? [
                        "Match the fixture",
                        "Verify both roles",
                        "Decide on closure",
                      ]
                    : [
                        "Chọn mẫu đối chiếu",
                        "Kiểm tra cả hai vai trò",
                        "Quyết định đóng phiếu",
                      ]
                ).map((x, i) => (
                  <li key={x}>
                    {i + 1}. {x}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="lesson-number">
                <LockKeyhole size={16} />
                Academy Pro · Creator Plus
              </p>
              <h2>{goals[course.code][l]}</h2>
              <p className="lab-intro">
                {en
                  ? "Unlock both courses with a paid Creator Plus subscription. An administrator verifies your upgrade before activation."
                  : "Gói trả phí Creator Plus mở cả hai khóa Pentest. Quản trị viên sẽ xác nhận yêu cầu và kích hoạt gói cho tài khoản của bạn."}
              </p>
              <div className="lab-tools">
                <Link className="lab-action" href="/pricing?academy=1">
                  {en ? "View price and subscribe" : "Xem giá và đăng ký"}
                </Link>
                <Link
                  href={
                    "/learn/pro/web-defense" + (en ? "?lang=en" : "?lang=vi")
                  }
                >
                  {en ? "Try a free lab" : "Học thử miễn phí"}
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }
  if (!item) notFound();
  const sequence = stages.flatMap((s) => s.codes);
  const nextCode = sequence[sequence.indexOf(item.code) + 1];
  const next =
    [...tracks, ...advanced].find((t) => t.code === nextCode)?.slug ??
    tracks[0].slug;
  return (
    <ProLab
      key={slug + profile?.id}
      id={profile?.id ?? "guest"}
      item={item}
      next={next}
      english={en}
    />
  );
}
