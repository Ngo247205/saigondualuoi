import type { Metadata } from "next";
import { DocumentStudio } from "@/components/studio/document-studio";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getMyStudioCloudDocs, getUserEntitlement } from "@/lib/subscriptions";
import { getStudioCatalogForViewer } from "@/lib/studio-pro.server";

export const metadata: Metadata = { title: "Tạo slide & Word" };

export default async function StudioPage() {
  const profile = await getCurrentProfile();
  let verifiedAdmin = false;
  if (profile?.is_admin) {
    const supabase = await createClient();
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    verifiedAdmin = aal?.currentLevel === "aal2";
  }

  const [entitlement, cloudDocs] = await Promise.all([
    getUserEntitlement(profile?.id ?? null, verifiedAdmin),
    profile ? getMyStudioCloudDocs(profile.id) : Promise.resolve([]),
  ]);

  const catalog = getStudioCatalogForViewer(entitlement.unlocksProTemplates);

  return (
    <DocumentStudio
      catalog={catalog}
      entitlement={entitlement}
      initialCloudDocs={cloudDocs}
    />
  );
}
