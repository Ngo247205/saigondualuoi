import "./defense.css";
import { DefenseStudio } from "@/components/academy/defense-studio";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata = { title: "Thực hành phòng thủ mạng" };
export default async function CyberPage() {
  const profile = isSupabaseConfigured ? await getCurrentProfile() : null;
  return (
    <DefenseStudio
      key={profile?.id ?? "guest"}
      userId={profile?.id ?? "guest"}
    />
  );
}
