import type { Metadata } from "next";
import { DocumentStudio } from "@/components/studio/document-studio";
import { getCurrentProfile } from "@/lib/auth";
import { getMyStudioCloudDocs, getUserEntitlement } from "@/lib/subscriptions";

export const metadata: Metadata = { title: "Tạo slide & Word" };

export default async function StudioPage() {
  const profile = await getCurrentProfile();
  const [entitlement, cloudDocs] = await Promise.all([
    getUserEntitlement(profile?.id ?? null, Boolean(profile?.is_admin)),
    profile ? getMyStudioCloudDocs(profile.id) : Promise.resolve([]),
  ]);

  return (
    <DocumentStudio
      entitlement={entitlement}
      initialCloudDocs={cloudDocs}
    />
  );
}
