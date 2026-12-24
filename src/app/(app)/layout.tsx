import { ConfigNotice } from "@/components/config-notice";
import { AppShell } from "@/components/layout/app-shell";
import { requireProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { getUnreadMessageCount, getUnreadNotificationCount } from "@/lib/queries";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-10">
        <ConfigNotice />
      </div>
    );
  }

  const profile = await requireProfile();
  const [unreadMessages, unreadNotifications] = await Promise.all([
    getUnreadMessageCount(),
    getUnreadNotificationCount(profile.id),
  ]);

  return (
    <AppShell
      profile={profile}
      unreadMessages={unreadMessages}
      unreadNotifications={unreadNotifications}
    >
      {children}
    </AppShell>
  );
}
