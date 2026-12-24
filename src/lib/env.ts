export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured =
  (supabaseUrl.startsWith("https://") || supabaseUrl.startsWith("http://")) &&
  !supabaseUrl.includes("your-project-ref") &&
  supabaseAnonKey.length > 20 && !supabaseAnonKey.startsWith("your-");

export const SITE_NAME = "saigondualuoi";

export function appUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}
