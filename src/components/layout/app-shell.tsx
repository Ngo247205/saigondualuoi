"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Presentation, Music2, Gamepad2 } from "lucide-react";
import { SocialHeader } from "@/components/layout/social-header";
import { SupportWidget } from "@/components/support/support-widget";
import {
  DEFAULT_APP_HOME,
  PRIMARY_NAV,
  getActivePrimaryNav,
  sectionFromPath,
  type PrimaryNavId,
} from "@/lib/navigation";
import type { Profile } from "@/lib/types";

const NAV_ICONS: Record<PrimaryNavId, typeof GraduationCap> = {
  learn: GraduationCap,
  studio: Presentation,
  music: Music2,
  games: Gamepad2,
};

export function AppShell({
  profile,
  children,
  demo = false,
  planBadge = null,
  supabaseConfigured = true,
}: {
  profile: Profile | null;
  unreadMessages?: number;
  unreadNotifications?: number;
  children: React.ReactNode;
  demo?: boolean;
  planBadge?: string | null;
  planCode?: string;
  supabaseConfigured?: boolean;
}) {
  const current = usePathname() || DEFAULT_APP_HOME;
  const path = demo ? current.replace(/^\/demo/, "") || DEFAULT_APP_HOME : current;
  const activeNav = getActivePrimaryNav(path);
  const section = sectionFromPath(path);
  const isRoomPage =
    path.startsWith("/learn/rooms/") ||
    path === "/learn/cyber" ||
    path.startsWith("/learn/pro/") ||
    path === "/studio/diagram" ||
    path === "/music/voice" ||
    path.startsWith("/video-studio");
  const isWideTool =
    path.startsWith("/studio") ||
    path.startsWith("/video-studio") ||
    path.startsWith("/producer") ||
    path.startsWith("/games") ||
    path.startsWith("/arena") ||
    path.startsWith("/admin");
  const isSettingsPage = path === "/privacy";

  return (
    <div
      data-section={path.startsWith("/video-studio") ? "video" : section}
      className={`social-app academy-shell min-h-dvh ${isSettingsPage ? "settings-active" : ""} ${
        isRoomPage ? "room-focus-mode" : ""
      }`}
    >
      <SocialHeader
        profile={profile}
        demo={demo}
        active={path}
        planBadge={planBadge}
        supabaseConfigured={supabaseConfigured}
      />

      <main
        className={
          isSettingsPage
            ? "w-full"
            : isRoomPage
              ? "academy-main academy-main-room"
              : isWideTool
                ? "academy-main academy-main-wide"
                : "academy-main"
        }
      >
        {children}
      </main>

      <nav aria-label="Điều hướng di động" className="academy-mobile-bottom safe-bottom">
        {PRIMARY_NAV.map((item) => {
          const Icon = NAV_ICONS[item.id];
          const isCurrent = activeNav === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={isCurrent ? "page" : undefined}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      {!demo && supabaseConfigured ? <SupportWidget profile={profile} /> : null}
    </div>
  );
}
