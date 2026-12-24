import { AppShell } from "@/components/layout/app-shell";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { getUserEntitlement } from "@/lib/subscriptions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) {
    return (
      <AppShell
        profile={null}
        planBadge={null}
        planCode="free"
        supabaseConfigured={false}
      >
        {children}
      </AppShell>
    );
  }

  const profile = await getCurrentProfile();
  const entitlement = profile ? await getUserEntitlement(profile.id, false) : null;

  return (
    <AppShell
      profile={profile}
      planBadge={entitlement?.badgeLabel ?? null}
      planCode={entitlement?.planCode ?? "free"}
      supabaseConfigured={true}
    >
      {children}
    </AppShell>
  );
}
