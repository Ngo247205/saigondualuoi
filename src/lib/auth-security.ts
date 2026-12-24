import { createHash } from "node:crypto";
import { DEFAULT_APP_HOME, isPausedSocialPath } from "@/lib/navigation";

// Per-process protection for local/single-instance deployments. Supabase Auth rate
// limits and CAPTCHA must also be enabled: callers can reach Auth directly.
const MAX_BUCKETS = 10000;
const WINDOW_MS = 10 * 60 * 1000;
const buckets = new Map<string, { count: number; until: number }>();

export function allowAuthAttempt(
  action: string,
  identity: string,
  limit = 5,
  now = Date.now(),
): boolean {
  for (const [key, bucket] of buckets) {
    if (bucket.until <= now) buckets.delete(key);
  }
  const key = createHash("sha256")
    .update(`${action}:${identity.trim().toLowerCase()}`)
    .digest("hex");
  const bucket = buckets.get(key);
  if (bucket) {
    if (bucket.count >= limit) return false;
    bucket.count += 1;
    // Refresh insertion order so active keys are not evicted first.
    buckets.delete(key);
    buckets.set(key, bucket);
    return true;
  }
  // Evict oldest entry instead of rejecting all new users when full.
  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
  buckets.set(key, { count: 1, until: now + WINDOW_MS });
  return true;
}

/**
 * Extracts client IP from hosting headers.
 * Prefers Netlify's `x-nf-client-connection-ip`; if deploying to another host
 * (e.g. Vercel, Cloudflare, reverse proxy), verify which trusted IP header is set.
 */
export function clientIpFromHeaders(headerStore: { get(name: string): string | null }): string {
  const nfIp = headerStore.get("x-nf-client-connection-ip")?.trim();
  if (nfIp) return nfIp;
  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = headerStore.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

export function safeAuthPath(value: unknown, fallback = DEFAULT_APP_HOME): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u0020]/.test(value) ||
    /(?:^|\/)\.\.(?:\/|$)/.test(value)
  ) {
    return fallback;
  }
  try {
    const url = new URL(value, "https://internal.invalid");
    if (url.origin !== "https://internal.invalid") return fallback;
    if (!url.pathname.startsWith("/") || url.pathname.startsWith("//")) return fallback;
    if (isPausedSocialPath(url.pathname)) return fallback;
    return url.pathname + url.search;
  } catch {
    return fallback;
  }
}

export function authSiteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configured && process.env.NODE_ENV === "production") {
    throw new Error("Configure NEXT_PUBLIC_SITE_URL");
  }
  const url = new URL(configured || "http://localhost:3000");
  if (
    url.username ||
    url.password ||
    (url.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && url.protocol === "http:"))
  ) {
    throw new Error("Invalid site origin");
  }
  return url.origin;
}

export function captchaRequired(): boolean {
  if (process.env.AUTH_CAPTCHA_REQUIRED === "false") return false;
  return process.env.NODE_ENV === "production" || process.env.AUTH_CAPTCHA_REQUIRED === "true";
}

export function captchaInput(form: FormData): string | null {
  const token = String(form.get("captchaToken") ?? "");
  return token.length > 0 && token.length <= 4096 ? token : null;
}
