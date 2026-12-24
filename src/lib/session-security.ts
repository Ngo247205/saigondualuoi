import type { SupabaseClient, User } from "@supabase/supabase-js";

export function verifiedApps(user: User) {
  return (user.factors ?? []).filter(f => f.status === "verified" && f.factor_type === "totp");
}

// Use getUser() for live enrollment and signed claims for this session's level.
// Cookie session metadata alone cannot tell us whether a factor was just added.
export async function sessionClaims(client: SupabaseClient, user: User) {
  const { data, error } = await client.auth.getClaims();
  return !error && data?.claims.sub === user.id ? data.claims : null;
}

export async function needsChallenge(client: SupabaseClient, user: User) {
  if (!verifiedApps(user).length) return false;
  return (await sessionClaims(client, user))?.aal !== "aal2";
}

export async function canResetPassword(client: SupabaseClient, user: User, now = Date.now()) {
  const claims = await sessionClaims(client, user);
  if (!claims || (verifiedApps(user).length && claims.aal !== "aal2")) return false;
  // Supabase uses OTP for direct email-code verification and SMS, recovery for
  // recovery links. A later token refresh must not extend this 10-minute window.
  return claims.amr?.some(entry => {
    if (typeof entry === "string" || !["otp", "recovery"].includes(entry.method)) return false;
    const age = Math.floor(now / 1000) - entry.timestamp;
    return Number.isFinite(entry.timestamp) && age >= 0 && age <= 600;
  }) ?? false;
}

export function maskEmail(email?: string) {
  if (!email) return null;
  const at = email.lastIndexOf("@");
  return at < 1 ? null : email.slice(0, 1) + "•••" + email.slice(at);
}

export type SecurityStatus = {
  email: string | null;
  emailConfirmed: boolean;
  phone: string | null;
  phoneConfirmed: boolean;
  lastSignIn: string | null;
  providers: string[];
  apps: { id: string; name: string; created: string }[];
  elevated: boolean;
  admin: boolean;
  databaseReady: boolean;
};
