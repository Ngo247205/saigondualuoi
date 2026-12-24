import type { Metadata } from "next";
import { PostComposer } from "@/components/posts/post-composer";
import { PostFeed } from "@/components/posts/post-feed";
import { RightRail } from "@/components/layout/right-rail";
import { requireProfile } from "@/lib/auth";
import { fetchPosts } from "@/lib/queries";

export const metadata: Metadata = { title: "Bảng tin" };

export default async function FeedPage() {
  const profile = await requireProfile();
  const { posts, nextCursor } = await fetchPosts({ limit: 8 });

  return (
    <div className="flex justify-center gap-6">
      <div className="w-full min-w-0 max-w-2xl space-y-4">
        <h1 className="sr-only">Bảng tin</h1>
        <PostComposer profile={profile} />
        <PostFeed
          initialPosts={posts}
          initialCursor={nextCursor}
          currentUserId={profile.id}
        />
      </div>
      <RightRail viewerId={profile.id} />
    </div>
  );
}
