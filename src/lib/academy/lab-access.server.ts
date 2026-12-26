import "server-only";
import { getUserEntitlement } from "@/lib/subscriptions";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function hasAcademyPlus(profile: Profile | null) {
  if (!profile) return false;
  if (profile.is_admin) {
    const client = await createClient();
    const { data } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (data?.currentLevel === "aal2") return true;
  }
  const access = await getUserEntitlement(profile.id);
  return access.planCode === "creator_plus" && access.status === "active";
}
