import type { Metadata } from "next";
import { LearnerProfileClient } from "@/components/academy/learner-profile-client";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Hồ sơ học tập của tôi",
};

export default async function LearnMePage() {
  const profile = await requireProfile();
  return (
    <LearnerProfileClient
      userId={profile.id}
      displayName={profile.display_name}
      username={profile.username}
    />
  );
}
