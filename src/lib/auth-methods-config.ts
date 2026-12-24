import type { Provider } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/env";

// Public feature switches only. Provider secrets belong in Supabase, never here.
const wechatProvider = process.env.NEXT_PUBLIC_WECHAT_OAUTH_PROVIDER ?? "";
const validWechatProvider = /^custom:[a-z0-9][a-z0-9-]{0,42}$/.test(wechatProvider);

export const phoneAuthEnabled = isSupabaseConfigured && process.env.NEXT_PUBLIC_PHONE_AUTH_ENABLED === "true";
export const oauthMethods: { key: string; label: string; enabled: boolean; provider: Provider | null }[] = [
  { key: "google", label: "Google", enabled: isSupabaseConfigured && process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true", provider: "google" },
  { key: "github", label: "GitHub", enabled: isSupabaseConfigured && process.env.NEXT_PUBLIC_GITHUB_AUTH_ENABLED === "true", provider: "github" },
  {
    key: "wechat", label: "WeChat",
    enabled: isSupabaseConfigured && process.env.NEXT_PUBLIC_WECHAT_AUTH_ENABLED === "true" && validWechatProvider,
    provider: validWechatProvider ? wechatProvider as `custom:${string}` : null,
  },
];
