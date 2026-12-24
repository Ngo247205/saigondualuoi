import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PrivacySettings } from "@/components/privacy-settings";
import { SettingsCenter } from "@/components/settings-center";
export default async function PrivacyPage() {
  const profile = await requireProfile();
  const {data,error} = await (await createClient()).from("privacy_settings").select("default_visibility,messages_from").eq("user_id",profile.id).maybeSingle();
  const {data:blocks} = await (await createClient()).from("blocks").select("blocked_id, profile:profiles!blocks_blocked_id_fkey(display_name)").eq("blocker_id",profile.id);
  const blocked = (blocks ?? []).map((row:any) => ({id:row.blocked_id,name:row.profile?.display_name??"Người dùng"}));
  return <SettingsCenter username={profile.username} initialBlocked={blocked}><PrivacySettings userId={profile.id} initial={data ?? {default_visibility:"friends",messages_from:"everyone"}} available={!error} /></SettingsCenter>;
}
