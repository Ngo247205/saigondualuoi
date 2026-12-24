import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { AuthMethods } from "@/components/auth/auth-methods";

import { isLocalDemoEnabled } from "@/lib/demo-config";
import { safeAuthPath } from "@/lib/auth-security";

export const metadata: Metadata = { title: "Đăng nhập" };

type SearchParams = Promise<{ next?: string; message?: string; error?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = safeAuthPath(params.next);

  return <AuthMethods demo={isLocalDemoEnabled} mode="login" next={next}><LoginForm next={next} message={params.message} error={params.error} /></AuthMethods>;
}
