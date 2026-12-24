import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { safeAuthPath } from "@/lib/auth-security";
import { needsChallenge, verifiedApps } from "@/lib/session-security";
import { AuthenticatorChallenge } from "@/components/auth/authenticator-challenge";

export const metadata = { title: "Xác minh hai bước", robots: { index: false } };

export default async function VerifyPage({ searchParams }: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (!isSupabaseConfigured) redirect("/setup");
  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  const path = safeAuthPath((await searchParams).next);
  const next = /^\/(verify-2fa|auth\/callback)(\/|\?|$)/.test(path) ? "/feed" : path;
  if (!await needsChallenge(client, user)) redirect(next);
  return <AuthenticatorChallenge
    apps={verifiedApps(user).map(f => ({ id: f.id, name: f.friendly_name || "Ứng dụng xác thực" }))}
    next={next}
  />;
}
