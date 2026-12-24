import { requireProfile } from "@/lib/auth";
import { PrivacySettings } from "@/components/privacy-settings";
import { SettingsCenter } from "@/components/settings-center";

export default async function PrivacyPage() {
  const profile = await requireProfile();
  return (
    <SettingsCenter username={profile.username}>
      <PrivacySettings userId={profile.id} />
    </SettingsCenter>
  );
}
