import "./video.css";
import type { Metadata } from "next";
import { VideoStudioWorkspace } from "@/components/video-studio/video-studio-workspace";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Video Studio · Dựng và xuất video trên trình duyệt",
  description:
    "Dựng clip dọc 9:16, 1:1 hoặc 16:9 với 6 mẫu có nhịp dựng riêng, phụ đề tiếng Việt, timeline đa lớp và xuất MP4/WebM trực tiếp trên trình duyệt.",
};

type SearchParams = Promise<{
  mode?: string;
  draft?: string;
}>;

export default async function VideoStudioPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const profile = isSupabaseConfigured ? await getCurrentProfile() : null;
  return (
    <VideoStudioWorkspace
      userId={profile?.id ?? null}
      initialMode={sp.mode}
      initialDraftId={sp.draft}
    />
  );
}
