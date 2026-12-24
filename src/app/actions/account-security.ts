"use server";

import { createClient } from "@/lib/supabase/server";
import { maskEmail, sessionClaims, verifiedApps, type SecurityStatus } from "@/lib/session-security";
import type { ActionResult } from "@/lib/action-result";

export async function getSecurityStatusAction(): Promise<ActionResult<SecurityStatus>> {
  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return { ok: false, error: "Phiên đã hết hạn. Hãy đăng nhập lại." };
  const claims = await sessionClaims(client, user);
  const apps = verifiedApps(user);
  if (!claims || (apps.length && claims.aal !== "aal2")) {
    return { ok: false, error: "Chưa xác minh được phiên này. Hãy tải lại trang để tiếp tục." };
  }
  const [profile, access] = await Promise.all([
    client.from("profiles").select("is_admin").eq("id", user.id).single(),
    client.rpc("account_mfa_ready"),
  ]);
  if (!profile.data) return { ok: false, error: "Không đọc được thông tin tài khoản." };

  // Return only the fields displayed by the security panel.
  return {
    ok: true,
    data: {
      email: maskEmail(user.email),
      emailConfirmed: !!user.email_confirmed_at,
      phone: user.phone ? "•••• " + user.phone.slice(-3) : null,
      phoneConfirmed: !!user.phone_confirmed_at,
      lastSignIn: user.last_sign_in_at ?? null,
      providers: [...new Set((user.identities ?? []).map(i => i.provider))],
      apps: apps.map(f => ({ id: f.id, name: f.friendly_name || "Ứng dụng xác thực", created: f.created_at })),
      elevated: apps.length > 0 && claims.aal === "aal2",
      admin: !!profile.data.is_admin,
      databaseReady: !access.error && access.data === true,
    },
  };
}
