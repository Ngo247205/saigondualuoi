import { AuthMethods } from "@/components/auth/auth-methods";
import { isLocalDemoEnabled } from "@/lib/demo-config";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Đăng ký" };

export default function RegisterPage() {
  return <AuthMethods demo={isLocalDemoEnabled} mode="signup"><RegisterForm /></AuthMethods>;
}

