import type { Metadata } from "next";
import { NotificationList } from "@/components/notifications/notification-list";
import { requireProfile } from "@/lib/auth";
import { getNotifications } from "@/lib/queries";

export const metadata: Metadata = { title: "Thông báo" };

export default async function NotificationsPage() {
  const profile = await requireProfile();
  const notifications = await getNotifications(profile.id);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <NotificationList initialItems={notifications} />
    </div>
  );
}
