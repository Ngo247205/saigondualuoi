import { isSupabaseConfigured } from "@/lib/env";

// A separate preview, never a substitute for Supabase authentication.
export const isLocalDemoEnabled =
  process.env.NODE_ENV === "development" && !isSupabaseConfigured;
