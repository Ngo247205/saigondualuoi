import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  if (!isSupabaseConfigured) redirect("/setup");

  const user = await getCurrentUser();
  redirect(user ? "/feed" : "/login");
}
