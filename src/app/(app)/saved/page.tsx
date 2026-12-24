import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { PostFeed } from "@/components/posts/post-feed";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { requireProfile } from "@/lib/auth";
import { fetchBookmarkedPosts } from "@/lib/queries";

export const metadata: Metadata = { title: "Bài viết đã lưu" };

export default async function SavedPage() {
  const profile = await requireProfile();
  const posts = await fetchBookmarkedPosts(profile.id);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold">Bài viết đã lưu</h1>
        <p className="text-sm text-muted-foreground">
          Chỉ bạn có thể xem danh sách này. Bài viết riêng tư vẫn tuân theo quyền truy cập gốc.
        </p>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Chưa lưu bài viết nào"
          description="Nhấn biểu tượng Lưu trên bài viết để xem lại sau."
          action={
            <Link href="/feed" className={buttonVariants({ variant: "outline" })}>
              Về bảng tin
            </Link>
          }
        />
      ) : (
        <PostFeed
          initialPosts={posts}
          initialCursor={null}
          currentUserId={profile.id}
          savedView
        />
      )}
    </div>
  );
}
