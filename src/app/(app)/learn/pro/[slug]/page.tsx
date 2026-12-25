import { notFound } from "next/navigation";
import { tracks } from "@/lib/academy/pro";
import { ProLab } from "@/components/academy/pro-lab";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
export default async function Lab({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { slug } = await params;
  const at = tracks.findIndex((t) => t.slug === slug);
  if (at < 0) notFound();
  const profile = isSupabaseConfigured ? await getCurrentProfile() : null;
  return (
    <ProLab
      key={slug + profile?.id}
      id={profile?.id ?? "guest"}
      item={tracks[at]}
      next={tracks[(at + 1) % tracks.length].slug}
      english={(await searchParams).lang === "en"}
    />
  );
}
