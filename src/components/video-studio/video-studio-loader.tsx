"use client";

import dynamic from "next/dynamic";

const VideoStudioWorkspace = dynamic(
  () =>
    import("./video-studio-workspace").then((m) => m.VideoStudioWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto max-w-5xl rounded-3xl border bg-card p-8 text-center">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
          Video Studio
        </p>
        <p className="mt-2 text-sm font-semibold text-muted-foreground">
          Đang khởi tạo trình dựng video cục bộ (WebCodecs + IndexedDB)…
        </p>
      </div>
    ),
  },
);

export function VideoStudioLoader({
  userId,
  initialMode,
  initialDraftId,
}: {
  userId: string | null;
  initialMode?: string;
  initialDraftId?: string;
}) {
  return (
    <VideoStudioWorkspace
      userId={userId}
      initialMode={initialMode}
      initialDraftId={initialDraftId}
    />
  );
}
