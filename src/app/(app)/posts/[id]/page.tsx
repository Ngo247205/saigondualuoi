import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CommentsSection } from "@/components/posts/comments-section";
import { PostCard } from "@/components/posts/post-card";
import { getCurrentProfile } from "@/lib/auth";
import { getComments, getPostById } from "@/lib/queries";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostById(id);
  return { title: post ? `Bài viết của ${post.author.display_name}` : "Bài viết" };
}

export default async function PostDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  const post = await getPostById(id);
  if (!post) notFound();

  const comments = await getComments(id, profile?.id ?? null);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Về bảng tin
      </Link>

      <PostCard post={post} currentUserId={profile?.id ?? null} />

      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <CommentsSection
          postId={post.id}
          initialComments={comments}
          currentUserId={profile?.id ?? null}
        />
      </div>
    </div>
  );
}
