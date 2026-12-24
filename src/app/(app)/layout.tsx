import { ConfigNotice } from "@/components/config-notice";
import { AppShell } from "@/components/layout/app-shell";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { getUnreadMessageCount, getUnreadNotificationCount } from "@/lib/queries";
import { getUserEntitlement } from "@/lib/subscriptions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-10">
        <ConfigNotice />
      </div>
    );
  }

  const profile = await getCurrentProfile();
  const [unreadMessages, unreadNotifications, entitlement] = profile
    ? await Promise.all([
        getUnreadMessageCount(),
        getUnreadNotificationCount(profile.id),
        getUserEntitlement(profile.id, profile.is_admin),
      ])
    : [0, 0, null];

  return (
    <AppShell
      profile={profile}
      unreadMessages={unreadMessages}
      unreadNotifications={unreadNotifications}
      planBadge={entitlement?.badgeLabel ?? null}
      planCode={entitlement?.planCode ?? "free"}
    >
      {children}
    </AppShell>
  );
}
