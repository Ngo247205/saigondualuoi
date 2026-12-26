export type PrimaryNavId = "learn" | "studio" | "music" | "games";

export interface PrimaryNavItem {
  id: PrimaryNavId;
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  matchPrefixes: readonly string[];
}

export const DEFAULT_APP_HOME = "/learn";

/**
 * Exactly four top-level product pillars in strict order:
 * Học tập · Slide & Word · Nhạc · Game.
 * Used across Edge middleware, server layouts, desktop header, and mobile bottom bar.
 */
export const PRIMARY_NAV: readonly PrimaryNavItem[] = [
  {
    id: "learn",
    href: "/learn",
    label: "Học tập",
    shortLabel: "Học tập",
    description: "Lộ trình CNTT thực hành, phòng lab code và an toàn thông tin phòng thủ",
    matchPrefixes: ["/learn", "/verify"],
  },
  {
    id: "studio",
    href: "/studio",
    label: "Slide & Word",
    shortLabel: "Slide & Word",
    description: "Soạn bài thuyết trình, tài liệu tiếng Việt và Video Studio cục bộ",
    matchPrefixes: ["/studio", "/pricing", "/video-studio"],
  },
  {
    id: "music",
    href: "/music",
    label: "Nhạc",
    shortLabel: "Nhạc",
    description: "Nghe nhạc từ nhà cung cấp chính thức và công cụ Producer cho tệp của bạn",
    matchPrefixes: ["/music", "/producer"],
  },
  {
    id: "games",
    href: "/games",
    label: "Game",
    shortLabel: "Game",
    description: "Trò chơi giải trí ngắn và đấu trường 3D",
    matchPrefixes: ["/games", "/arena"],
  },
] as const;

/**
 * Legacy social & shop routes paused in M0.
 * GET/HEAD requests redirect cleanly to /learn (stripping old IDs and query params).
 * Non-GET requests are rejected with 410 Gone (never redirected to GET).
 */
export const PAUSED_SOCIAL_PREFIXES: readonly string[] = [
  "/feed",
  "/videos",
  "/friends",
  "/messages",
  "/notifications",
  "/posts",
  "/saved",
  "/profile",
  "/shop",
] as const;

export const PAUSED_DEMO_SOCIAL_SEGMENTS: readonly string[] = [
  "feed",
  "videos",
  "friends",
  "messages",
  "notifications",
  "posts",
  "saved",
  "profile",
  "shop",
  "activity",
] as const;

export function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isPausedSocialPath(pathname: string): boolean {
  if (PAUSED_SOCIAL_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix))) {
    return true;
  }
  if (pathname === "/demo") return true;
  if (pathname.startsWith("/demo/")) {
    const firstSegment = pathname.slice("/demo/".length).split("/")[0] ?? "";
    return PAUSED_DEMO_SOCIAL_SEGMENTS.includes(firstSegment);
  }
  return false;
}

export function getActivePrimaryNav(pathname: string): PrimaryNavId | null {
  for (const item of PRIMARY_NAV) {
    if (item.matchPrefixes.some((prefix) => matchesPrefix(pathname, prefix))) {
      return item.id;
    }
  }
  return null;
}

export type AppSection =
  | "learn"
  | "studio"
  | "pricing"
  | "music"
  | "producer"
  | "games"
  | "admin"
  | "account";

export function sectionFromPath(pathname: string): AppSection {
  if (matchesPrefix(pathname, "/studio") || matchesPrefix(pathname, "/video-studio")) return "studio";
  if (matchesPrefix(pathname, "/pricing")) return "pricing";
  if (matchesPrefix(pathname, "/producer")) return "producer";
  if (matchesPrefix(pathname, "/music")) return "music";
  if (matchesPrefix(pathname, "/games") || matchesPrefix(pathname, "/arena")) return "games";
  if (matchesPrefix(pathname, "/admin")) return "admin";
  if (
    matchesPrefix(pathname, "/security") ||
    matchesPrefix(pathname, "/privacy") ||
    matchesPrefix(pathname, "/settings")
  ) {
    return "account";
  }
  return "learn";
}
