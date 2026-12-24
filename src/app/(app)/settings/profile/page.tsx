import type { Metadata } from "next";
import { ProfileSettingsForm } from "@/components/profile/profile-settings-form";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Cài đặt hồ sơ" };

export default async function ProfileSettingsPage() {
  const profile = await requireProfile();

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold">Cài đặt hồ sơ</h1>
        <p className="text-sm text-muted-foreground">
          Chỉ bạn có thể chỉnh sửa hồ sơ của mình. Thay đổi được kiểm tra lại ở server.
        </p>
      </div>
      <ProfileSettingsForm profile={profile} />
    </div>
  );
}
