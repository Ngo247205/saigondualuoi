import type { Metadata } from "next";
import { VideoFeed } from "@/components/videos/video-feed";
import { getCurrentProfile } from "@/lib/auth";
import { fetchPosts } from "@/lib/queries";

export const metadata: Metadata = { title: "Video ngắn" };

export default async function VideosPage() {
  const profile = await getCurrentProfile();
  const { posts, nextCursor } = await fetchPosts({ onlyVideos: true, limit: 6 });

  return (
    <div className="mx-auto h-[calc(100dvh-9.5rem)] w-full max-w-lg overflow-hidden rounded-2xl border bg-black md:h-[calc(100dvh-4rem)]">
      <VideoFeed
        initialPosts={posts}
        initialCursor={nextCursor}
        isAuthenticated={Boolean(profile)}
        key={profile?.id ?? "guest"}
      />
    </div>
  );
}
