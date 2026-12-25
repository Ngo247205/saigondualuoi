export interface LocalRoomDraft {
  roomSlug: string;
  updatedAt: string;
  code?: string;
  focusExplanation?: string;
  customTotal?: string;
  customDone?: string;
  customExpected?: string;
  jsExplanation?: string;
  secActions?: string[];
  secLostChoice?: string;
  secReflection?: string;
  vaptScope?: string;
  vaptOwasp?: string;
  vaptSeverity?: string;
  vaptFix?: string;
  vaptRepro?: string;
  aiSplit?: string;
  aiScaler?: string;
  aiLr?: string;
  aiEpochs?: number;
  aiMetric?: string;
  aiNote?: string;
  wifiPrivilege?: string;
  wifiFlaggedAps?: string[];
  wifiPmf?: string;
  wifiCrypto?: string;
  wifiReport?: string;
  lastScore?: number;
  lastPassed?: boolean;
  lastEvaluatedAt?: string;
}

const DRAFT_PREFIX = "saigondualuoi:academy:draft:";
const GOAL_PREFIX = "saigondualuoi:academy:goal:";

function scopeId(userId: string | null): string {
  return userId ? `user:${userId}` : "guest";
}

export function draftKey(userId: string | null, roomSlug: string): string {
  return `${DRAFT_PREFIX}${scopeId(userId)}:${roomSlug.toLowerCase()}`;
}

export function readLocalDraft(userId: string | null, roomSlug: string): LocalRoomDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(draftKey(userId, roomSlug));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalRoomDraft;
    if (!parsed || parsed.roomSlug !== roomSlug.toLowerCase()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeLocalDraft(userId: string | null, draft: LocalRoomDraft): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(draftKey(userId, draft.roomSlug), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function removeLocalDraft(userId: string | null, roomSlug: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(draftKey(userId, roomSlug));
  } catch {
    // Ignore
  }
}

export function listLocalDrafts(userId: string | null): LocalRoomDraft[] {
  if (typeof window === "undefined") return [];
  const prefix = `${DRAFT_PREFIX}${scopeId(userId)}:`;
  const list: LocalRoomDraft[] = [];
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as LocalRoomDraft;
      if (parsed?.roomSlug) list.push(parsed);
    }
  } catch {
    return [];
  }
  return list.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
}

export function readLearnerGoal(userId: string | null): { goal: string; minutesPerDay: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${GOAL_PREFIX}${scopeId(userId)}`);
    if (!raw) return null;
    return JSON.parse(raw) as { goal: string; minutesPerDay: number };
  } catch {
    return null;
  }
}

export function writeLearnerGoal(userId: string | null, goal: string, minutesPerDay: number): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      `${GOAL_PREFIX}${scopeId(userId)}`,
      JSON.stringify({ goal, minutesPerDay }),
    );
  } catch {
    // Ignore
  }
}
