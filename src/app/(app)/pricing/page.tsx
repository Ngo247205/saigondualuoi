import type { Metadata } from "next";
import { PricingClient } from "@/components/pricing/pricing-client";
import { getCurrentProfile } from "@/lib/auth";
import {
  getMyUpgradeRequests,
  getSubscriptionPlans,
  getUserEntitlement,
} from "@/lib/subscriptions";

export const metadata: Metadata = { title: "Gói Slide Pro & Nâng hạng" };

export default async function PricingPage() {
  const profile = await getCurrentProfile();
  const [plans, entitlement, requests] = await Promise.all([
    getSubscriptionPlans(),
    getUserEntitlement(profile?.id ?? null, Boolean(profile?.is_admin)),
    profile ? getMyUpgradeRequests(profile.id) : Promise.resolve([]),
  ]);

  return (
    <PricingClient
      plans={plans}
      entitlement={entitlement}
      initialRequests={requests}
    />
  );
}
