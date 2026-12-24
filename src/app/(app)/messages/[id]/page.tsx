import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/messages/chat-room";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getConversationDetail, getMessagesPage } from "@/lib/queries";

type Params = Promise<{ id: string }>;

export const metadata: Metadata = { title: "Cuộc trò chuyện" };

export default async function ConversationPage({ params }: { params: Params }) {
  const { id } = await params;
  const profile = await requireProfile();
  const conversation = await getConversationDetail(id, profile.id);
  if (!conversation) notFound();

  const supabase = await createClient();
  await supabase.rpc("mark_conversation_read", { p_conversation: id });

  const page = await getMessagesPage(id);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <ChatRoom
        conversation={conversation}
        currentUserId={profile.id}
        initialMessages={page.messages}
        initialReads={page.reads}
        initialNextCursor={page.nextCursor}
        initialHasMore={page.hasMore}
      />
    </div>
  );
}
