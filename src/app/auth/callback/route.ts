import { safeAuthPath, authSiteOrigin } from "@/lib/auth-security";
import { DEFAULT_APP_HOME } from "@/lib/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = authSiteOrigin();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const nextParam = searchParams.get("next") ?? DEFAULT_APP_HOME;
  const next = safeAuthPath(nextParam, DEFAULT_APP_HOME);

  if (!isSupabaseConfigured) {
    return NextResponse.redirect(`${origin}/setup`);
  }

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${type === "recovery" ? "/reset-password" : next}`);
  }

  if (tokenHash && type) {
    const allowedTypes = ["signup", "recovery", "email", "email_change", "invite"] as const;
    if ((allowedTypes as readonly string[]).includes(type)) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as (typeof allowedTypes)[number],
      });
      if (!error) return NextResponse.redirect(`${origin}${type === "recovery" ? "/reset-password" : next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
