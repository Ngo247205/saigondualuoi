import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type {
  CommentDTO,
  ConversationDTO,
  ConversationDetailDTO,
  FriendListItem,
  FriendshipState,
  MessageDTO,
  MessageReadDTO,
  NotificationDTO,
  PostDTO,
  Profile,
  ProfilePageData,
  ProfileSummary,
} from "@/lib/types";

const POST_SELECT = `
  id, content, visibility, created_at, updated_at, author_id,
  author:profiles!posts_author_id_fkey(id, username, display_name, avatar_url),
  media:post_media(id, type, storage_path, position),
  like_count:post_likes(count),
  comment_count:comments(count)
`;

const POST_SELECT_VIDEO = `
  id, content, visibility, created_at, updated_at, author_id,
  author:profiles!posts_author_id_fkey(id, username, display_name, avatar_url),
  media:post_media!inner(id, type, storage_path, position),
  like_count:post_likes(count),
  comment_count:comments(count)
`;

function countOf(value: unknown): number {
  if (Array.isArray(value) && value.length > 0) {
    const first = value[0] as { count?: number };
    return Number(first.count ?? 0);
  }
  return 0;
}

export async function signStoragePaths(
  supabase: SupabaseClient,
  bucket: string,
  paths: string[],
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const unique = [...new Set(paths.filter(Boolean))];
  if (unique.length === 0) return map;

  // Supabase Storage giới hạn số lượng URL mỗi lần; chia lô để an toàn.
  const chunkSize = 50;
  for (let index = 0; index < unique.length; index += chunkSize) {
    const chunk = unique.slice(index, index + chunkSize);
    const { data } = await supabase.storage.from(bucket).createSignedUrls(chunk, 60 * 60);
    for (const item of data ?? []) {
      if (item?.path && item?.signedUrl) {
        map.set(item.path, item.signedUrl);
      }
    }
  }
  return map;
}

async function mapPosts(
  supabase: SupabaseClient,
  rows: any[],
  viewerId: string | null,
): Promise<PostDTO[]> {
  if (rows.length === 0) return [];

  const paths = rows.flatMap((row) =>
    Array.isArray(row.media) ? row.media.map((item: any) => String(item.storage_path)) : [],
  );
  const urlMap = await signStoragePaths(supabase, "post-media", paths);

  const ids = rows.map((row) => row.id);
  let likedIds = new Set<string>();
  let bookmarkedIds = new Set<string>();

  if (viewerId) {
    const [{ data: likes }, { data: bookmarks }] = await Promise.all([
      supabase
        .from("post_likes")
        .select("post_id")
        .eq("user_id", viewerId)
        .in("post_id", ids),
      supabase.from("bookmarks").select("post_id").eq("user_id", viewerId).in("post_id", ids),
    ]);
    likedIds = new Set((likes ?? []).map((row: any) => row.post_id));
    bookmarkedIds = new Set((bookmarks ?? []).map((row: any) => row.post_id));
  }

  return rows.map((row) => ({
    id: row.id,
    content: row.content ?? "",
    visibility: row.visibility,
    created_at: row.created_at,
    updated_at: row.updated_at,
    author: row.author,
    media: (row.media ?? [])
      .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))
      .map((item: any) => ({
        id: item.id,
        type: item.type,
        url: urlMap.get(item.storage_path) ?? null,
      })),
    like_count: countOf(row.like_count),
    comment_count: countOf(row.comment_count),
    liked_by_me: likedIds.has(row.id),
    bookmarked_by_me: bookmarkedIds.has(row.id),
  }));
}

export async function fetchPosts(options: {
  cursor?: string | null;
  limit?: number;
  authorId?: string;
  onlyVideos?: boolean;
}): Promise<{ posts: PostDTO[]; nextCursor: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const limit = options.limit ?? 8;

  let query = supabase
    .from("posts")
    .select(options.onlyVideos ? POST_SELECT_VIDEO : POST_SELECT)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit + 1);

  if (options.onlyVideos) {
    query = query.eq("media.type", "video");
  }
  if (options.authorId) {
    query = query.eq("author_id", options.authorId);
  }
  if (options.cursor) {
    query = query.lt("created_at", options.cursor);
  }

  const { data, error } = await query;
  if (error || !data) return { posts: [], nextCursor: null };

  const hasMore = data.length > limit;
  const page = hasMore ? data.slice(0, limit) : data;
  const posts = await mapPosts(supabase, page, user?.id ?? null);

  return {
    posts,
    nextCursor: hasMore && page.length > 0 ? page[page.length - 1].created_at : null,
  };
}

export async function fetchBookmarkedPosts(viewerId: string): Promise<PostDTO[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(
      `
      id, content, visibility, created_at, updated_at, author_id,
      author:profiles!posts_author_id_fkey(id, username, display_name, avatar_url),
      media:post_media(id, type, storage_path, position),
      like_count:post_likes(count),
      comment_count:comments(count),
      saved:bookmarks!inner(user_id)
    `,
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];
  return mapPosts(supabase, data, viewerId);
}

export async function getPostById(id: string): Promise<PostDTO | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  const [post] = await mapPosts(supabase, [data], user?.id ?? null);
  return post ?? null;
}

export async function getComments(postId: string, viewerId: string | null): Promise<CommentDTO[]> {
  const supabase = await createClient();
  const { data: post } = await supabase
    .from("posts")
    .select("author_id")
    .eq("id", postId)
    .maybeSingle();

  const { data } = await supabase
    .from("comments")
    .select(
      "id, content, created_at, author_id, author:profiles!comments_author_id_fkey(id, username, display_name, avatar_url)",
    )
    .eq("post_id", postId)
    .order("created_at", { ascending: true })
    .limit(100);

  return (data ?? []).map((row: any) => ({
    id: row.id,
    content: row.content,
    created_at: row.created_at,
    author: row.author,
    can_delete: Boolean(viewerId && (row.author_id === viewerId || post?.author_id === viewerId)),
  }));
}

export async function getProfileByUsername(
  username: string,
  authenticated = true,
): Promise<Profile | null> {
  const supabase = await createClient();
  if (authenticated) {
    const { data } = await supabase
      .from("profiles")
      .select("id, username, display_name, avatar_url, cover_url, bio, is_admin, created_at")
      .eq("username", username.toLowerCase())
      .maybeSingle();
    return (data as Profile | null) ?? null;
  }

  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, cover_url, bio, created_at")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    username: data.username,
    display_name: data.display_name,
    avatar_url: data.avatar_url ?? null,
    cover_url: data.cover_url ?? null,
    bio: data.bio ?? "",
    is_admin: false,
    created_at: data.created_at,
  };
}

export async function getProfilePageData(
  username: string,
  viewerId: string | null,
): Promise<ProfilePageData | null> {
  const profile = await getProfileByUsername(username, Boolean(viewerId));
  if (!profile) return null;

  if (!viewerId) {
    return { profile, friendship: null, blocked_by_me: false, has_blocked_me: false };
  }

  const supabase = await createClient();
  const otherId = profile.id;

  const [{ data: friendship }, { data: blocks }] = await Promise.all([
    supabase
      .from("friendships")
      .select("id, status, requester_id, addressee_id")
      .or(
        `and(requester_id.eq.${viewerId},addressee_id.eq.${otherId}),and(requester_id.eq.${otherId},addressee_id.eq.${viewerId})`,
      )
      .maybeSingle(),
    supabase
      .from("blocks")
      .select("blocker_id, blocked_id")
      .or(
        `and(blocker_id.eq.${viewerId},blocked_id.eq.${otherId}),and(blocker_id.eq.${otherId},blocked_id.eq.${viewerId})`,
      ),
  ]);

  let state: FriendshipState | null = null;
  if (friendship) {
    state = {
      id: friendship.id,
      status: friendship.status,
      requester_id: friendship.requester_id,
      addressee_id: friendship.addressee_id,
      direction:
        friendship.status === "accepted"
          ? "friends"
          : friendship.requester_id === viewerId
            ? "outgoing"
            : "incoming",
    };
  }

  const blockedByMe = (blocks ?? []).some(
    (row: any) => row.blocker_id === viewerId && row.blocked_id === otherId,
  );
  const hasBlockedMe = (blocks ?? []).some(
    (row: any) => row.blocker_id === otherId && row.blocked_id === viewerId,
  );

  return { profile, friendship: state, blocked_by_me: blockedByMe, has_blocked_me: hasBlockedMe };
}

function toFriendshipState(row: any, viewerId: string): FriendshipState {
  return {
    id: row.id,
    status: row.status,
    requester_id: row.requester_id,
    addressee_id: row.addressee_id,
    direction:
      row.status === "accepted"
        ? "friends"
        : row.requester_id === viewerId
          ? "outgoing"
          : "incoming",
  };
}

export async function getFriendList(viewerId: string): Promise<FriendListItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("friendships")
    .select(
      "id, status, requester_id, addressee_id, requester:profiles!friendships_requester_id_fkey(id, username, display_name, avatar_url), addressee:profiles!friendships_addressee_id_fkey(id, username, display_name, avatar_url)",
    )
    .eq("status", "accepted")
    .or(`requester_id.eq.${viewerId},addressee_id.eq.${viewerId}`)
    .order("updated_at", { ascending: false });

  return (data ?? []).map((row: any) => {
    const other = row.requester_id === viewerId ? row.addressee : row.requester;
    return {
      profile: other as unknown as ProfileSummary,
      friendship: toFriendshipState(row, viewerId),
    };
  });
}

export async function getFriendRequests(
  viewerId: string,
): Promise<{ incoming: FriendListItem[]; outgoing: FriendListItem[] }> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("friendships")
    .select(
      "id, status, requester_id, addressee_id, requester:profiles!friendships_requester_id_fkey(id, username, display_name, avatar_url), addressee:profiles!friendships_addressee_id_fkey(id, username, display_name, avatar_url)",
    )
    .eq("status", "pending")
    .or(`requester_id.eq.${viewerId},addressee_id.eq.${viewerId}`)
    .order("created_at", { ascending: false });

  const incoming: FriendListItem[] = [];
  const outgoing: FriendListItem[] = [];

  for (const row of data ?? []) {
    const item = {
      profile: (row.requester_id === viewerId
        ? row.addressee
        : row.requester) as unknown as ProfileSummary,
      friendship: toFriendshipState(row, viewerId),
    };
    if (row.addressee_id === viewerId) incoming.push(item);
    else outgoing.push(item);
  }

  return { incoming, outgoing };
}

export async function searchProfiles(
  term: string,
  viewerId: string,
): Promise<FriendListItem[]> {
  const cleaned = term
    .trim()
    .replace(/^@+/, "")
    .replace(/[%_,()\\]/g, "")
    .slice(0, 50);
  if (cleaned.length < 1) return [];

  const supabase = await createClient();
  const pattern = `%${cleaned}%`;
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url")
    .or(`username.ilike.${pattern},display_name.ilike.${pattern}`)
    .neq("id", viewerId)
    .limit(20);

  if (!profiles || profiles.length === 0) return [];

  const ids = profiles.map((row: any) => row.id);
  const [{ data: friendships }, { data: blocks }] = await Promise.all([
    supabase
      .from("friendships")
      .select("id, status, requester_id, addressee_id")
      .or(`requester_id.eq.${viewerId},addressee_id.eq.${viewerId}`),
    supabase
      .from("blocks")
      .select("blocker_id, blocked_id")
      .or(`blocker_id.eq.${viewerId},blocked_id.eq.${viewerId}`),
  ]);

  const blockedIds = new Set<string>();
  for (const row of blocks ?? []) {
    if (row.blocker_id === viewerId) blockedIds.add(row.blocked_id);
    if (row.blocked_id === viewerId) blockedIds.add(row.blocker_id);
  }

  const friendshipMap = new Map<string, any>();
  for (const row of friendships ?? []) {
    const otherId = row.requester_id === viewerId ? row.addressee_id : row.requester_id;
    if (ids.includes(otherId)) friendshipMap.set(otherId, row);
  }

  return profiles
    .filter((row: any) => !blockedIds.has(row.id))
    .map((row: any) => ({
      profile: row as ProfileSummary,
      friendship: friendshipMap.has(row.id)
        ? toFriendshipState(friendshipMap.get(row.id), viewerId)
        : null,
    }));
}

export async function getSuggestedProfiles(
  viewerId: string,
  limit = 4,
): Promise<FriendListItem[]> {
  const supabase = await createClient();
  const [{ data: profiles }, { data: friendships }, { data: blocks }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, display_name, avatar_url")
      .neq("id", viewerId)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("friendships")
      .select("requester_id, addressee_id")
      .or(`requester_id.eq.${viewerId},addressee_id.eq.${viewerId}`),
    supabase
      .from("blocks")
      .select("blocker_id, blocked_id")
      .or(`blocker_id.eq.${viewerId},blocked_id.eq.${viewerId}`),
  ]);

  const excluded = new Set<string>();
  for (const row of friendships ?? []) {
    excluded.add(row.requester_id === viewerId ? row.addressee_id : row.requester_id);
  }
  for (const row of blocks ?? []) {
    excluded.add(row.blocker_id === viewerId ? row.blocked_id : row.blocker_id);
  }

  return (profiles ?? [])
    .filter((row: any) => !excluded.has(row.id))
    .slice(0, limit)
    .map((row: any) => ({
      profile: row as ProfileSummary,
      friendship: null,
    }));
}

export async function getConversations(): Promise<ConversationDTO[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_conversation_overview");
  if (error || !data) return [];

  return (data as any[]).map((row) => ({
    id: row.id,
    type: row.type,
    title:
      row.type === "group"
        ? row.title || "Nhóm trò chuyện"
        : row.other_display_name || "Trò chuyện",
    other_user: row.other_user_id
      ? {
          id: row.other_user_id,
          username: row.other_username,
          display_name: row.other_display_name,
          avatar_url: row.other_avatar_url,
        }
      : null,
    last_message: row.last_message ?? null,
    last_message_at: row.last_message_at ?? null,
    last_sender_id: row.last_sender_id ?? null,
    unread_count: Number(row.unread_count ?? 0),
  }));
}

export async function getConversationDetail(
  conversationId: string,
  viewerId: string,
): Promise<ConversationDetailDTO | null> {
  const supabase = await createClient();
  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, type, title")
    .eq("id", conversationId)
    .maybeSingle();

  if (!conversation) return null;

  const { data: members } = await supabase
    .from("conversation_members")
    .select(
      "user_id, role, profile:profiles!conversation_members_user_id_fkey(id, username, display_name, avatar_url)",
    )
    .eq("conversation_id", conversationId);

  const memberList = (members ?? []).map((row: any) => ({
    user_id: row.user_id,
    role: row.role,
    profile: row.profile,
  }));

  let title = conversation.title ?? "Trò chuyện";
  if (conversation.type === "direct") {
    const other = memberList.find((member) => member.user_id !== viewerId);
    title = other?.profile.display_name ?? "Trò chuyện";
  }

  return {
    id: conversation.id,
    type: conversation.type,
    title,
    members: memberList,
  };
}

export async function getMessagesPage(
  conversationId: string,
  options: { before?: string | null; limit?: number } = {},
): Promise<{
  messages: MessageDTO[];
  reads: MessageReadDTO[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  const supabase = await createClient();
  const limit = options.limit ?? 30;

  let query = supabase
    .from("messages")
    .select(
      "id, conversation_id, sender_id, content, image_path, created_at, edited_at, recalled_at, sender:profiles!messages_sender_id_fkey(id, username, display_name, avatar_url)",
    )
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit + 1);

  if (options.before) {
    query = query.lt("created_at", options.before);
  }

  const { data } = await query;
  if (!data) return { messages: [], reads: [], nextCursor: null, hasMore: false };

  const hasMore = data.length > limit;
  const page = hasMore ? data.slice(0, limit) : data;
  const ordered = [...page].reverse();

  const paths = ordered.map((row: any) => row.image_path).filter(Boolean) as string[];
  const urlMap = await signStoragePaths(supabase, "chat-media", paths);

  const messageIds = ordered.map((row: any) => row.id);
  let reads: MessageReadDTO[] = [];
  if (messageIds.length > 0) {
    const { data: readRows } = await supabase
      .from("message_reads")
      .select("message_id, user_id, read_at")
      .in("message_id", messageIds);
    reads = (readRows ?? []) as MessageReadDTO[];
  }

  return {
    messages: ordered.map((row: any) => ({
      id: row.id,
      conversation_id: row.conversation_id,
      sender_id: row.sender_id,
      content: row.recalled_at ? "" : (row.content ?? ""),
      image_url: row.recalled_at
        ? null
        : row.image_path
          ? (urlMap.get(row.image_path) ?? null)
          : null,
      created_at: row.created_at,
      edited_at: row.edited_at ?? null,
      recalled_at: row.recalled_at ?? null,
      sender: row.sender,
    })),
    reads,
    nextCursor: ordered.length > 0 ? ordered[0].created_at : null,
    hasMore,
  };
}

export async function getMessageById(messageId: string): Promise<MessageDTO | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .select(
      "id, conversation_id, sender_id, content, image_path, created_at, edited_at, recalled_at, sender:profiles!messages_sender_id_fkey(id, username, display_name, avatar_url)",
    )
    .eq("id", messageId)
    .maybeSingle();

  if (!data) return null;
  const urlMap =
    !data.recalled_at && data.image_path
      ? await signStoragePaths(supabase, "chat-media", [data.image_path])
      : new Map<string, string>();

  return {
    id: data.id,
    conversation_id: data.conversation_id,
    sender_id: data.sender_id,
    content: data.recalled_at ? "" : (data.content ?? ""),
    image_url: data.recalled_at
      ? null
      : data.image_path
        ? (urlMap.get(data.image_path) ?? null)
        : null,
    created_at: data.created_at,
    edited_at: data.edited_at ?? null,
    recalled_at: data.recalled_at ?? null,
    sender: data.sender as unknown as MessageDTO["sender"],
  };
}

export async function getNotifications(viewerId: string): Promise<NotificationDTO[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select(
      "id, type, read_at, created_at, post_id, actor:profiles!notifications_actor_id_fkey(id, username, display_name, avatar_url)",
    )
    .eq("user_id", viewerId)
    .order("created_at", { ascending: false })
    .limit(50);

  return (data ?? []).map((row: any) => ({
    id: row.id,
    type: row.type,
    read_at: row.read_at,
    created_at: row.created_at,
    post_id: row.post_id,
    actor: row.actor,
  }));
}

export async function getUnreadNotificationCount(viewerId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", viewerId)
    .is("read_at", null);
  return count ?? 0;
}

export async function getUnreadMessageCount(): Promise<number> {
  const conversations = await getConversations();
  return conversations.reduce((total, item) => total + item.unread_count, 0);
}
