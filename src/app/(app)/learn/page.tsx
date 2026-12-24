import type { Metadata } from "next";
import { LearnDashboard } from "@/components/academy/learn-dashboard";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Học tập",
  description:
    "Nền tảng học CNTT thực hành theo lộ trình và phòng nhiệm vụ: HTML/CSS, JavaScript và An toàn thông tin phòng thủ.",
};

export default async function LearnHomePage() {
  const profile = isSupabaseConfigured ? await getCurrentProfile() : null;

  return (
    <LearnDashboard
      userId={profile?.id ?? null}
      displayName={profile?.display_name ?? null}
      supabaseConfigured={isSupabaseConfigured}
    />
  );
}
