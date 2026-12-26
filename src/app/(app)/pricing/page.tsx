import type { Metadata } from "next";
import { PricingClient } from "@/components/pricing/pricing-client";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  getMyUpgradeRequests,
  getSubscriptionPlans,
  getUserEntitlement,
} from "@/lib/subscriptions";
import { getProShowcaseItemsServer } from "@/lib/studio-pro.server";

export const metadata: Metadata = { title: "Gói Slide Pro & Nâng hạng" };

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ academy?: string }> }) {
  const academy = (await searchParams).academy === "1";
  const profile = await getCurrentProfile();
  let verifiedAdmin = false;
  if (profile?.is_admin) {
    const supabase = await createClient();
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    verifiedAdmin = aal?.currentLevel === "aal2";
  }

  const [plans, entitlement, requests] = await Promise.all([
    getSubscriptionPlans(),
    getUserEntitlement(profile?.id ?? null, verifiedAdmin),
    profile ? getMyUpgradeRequests(profile.id) : Promise.resolve([]),
  ]);

  const showcaseItems = academy ? [] : getProShowcaseItemsServer();

  return (
    <PricingClient
      academy={academy}
      plans={plans}
      entitlement={entitlement}
      initialRequests={requests}
      showcaseItems={showcaseItems}
    />
  );
}
