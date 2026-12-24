import { requireProfile } from "@/lib/auth";
import { AccountSecurity } from "@/components/account-security";

export const metadata = { title: "Bảo mật tài khoản", robots: { index: false } };

export default async function SecurityPage() {
  await requireProfile();
  return <AccountSecurity />;
}
