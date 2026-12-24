import { TOTAL_TEMPLATE_COUNT } from "@/lib/studio-plans";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Crown, LogIn, Presentation, Sparkles, UserPlus } from "lucide-react";
import { PostComposer } from "@/components/posts/post-composer";
import { PostFeed } from "@/components/posts/post-feed";
import { RightRail } from "@/components/layout/right-rail";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth";
import { fetchPosts } from "@/lib/queries";

export const metadata: Metadata = { title: "Bảng tin" };

export default async function FeedPage() {
  const profile = await getCurrentProfile();
  const { posts, nextCursor } = await fetchPosts({ limit: 8 });

  return (
    <div className="flex justify-center gap-6">
      <div className="w-full min-w-0 max-w-2xl space-y-4">
        <h1 className="sr-only">Bảng tin saigondualuoi</h1>

        {profile ? (
          <PostComposer profile={profile} />
        ) : (
          <section
            aria-label="Khám phá saigondualuoi không cần đăng nhập"
            className="overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/10 via-card to-cyan-500/10 p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-2">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Dùng thử tự do · Không cần đăng nhập trước
                </p>
                <h2 className="text-xl font-bold tracking-tight">
                  Chào mừng đến với saigondualuoi
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Xem bảng tin cộng đồng, trải nghiệm ngay công cụ{" "}
                  <strong>Tạo Slide & Word ({TOTAL_TEMPLATE_COUNT} mẫu)</strong>, xem thước phim và giải trí. Khi muốn
                  đăng bài, nhắn tin realtime hoặc lưu tài liệu lên đám mây, chỉ cần đăng nhập sau.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/studio" className={buttonVariants({ variant: "gradient", size: "sm" })}>
                <Presentation className="h-4 w-4" aria-hidden="true" />
                Tạo Slide & Word ngay
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/pricing" className={buttonVariants({ variant: "outline", size: "sm" })}>
                <Crown className="h-4 w-4 text-amber-500" aria-hidden="true" />
                Xem gói Slide Pro
              </Link>
              <Link
                href="/login?next=/feed"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Đăng ký miễn phí
              </Link>
            </div>
          </section>
        )}

        <PostFeed
          initialPosts={posts}
          initialCursor={nextCursor}
          currentUserId={profile?.id ?? null}
        />
      </div>
      <RightRail viewerId={profile?.id ?? null} />
    </div>
  );
}
