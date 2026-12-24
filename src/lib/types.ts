export type Visibility = "public" | "friends" | "private";
export type MediaType = "image" | "video";

export interface ProfileSummary {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
}

export interface Profile extends ProfileSummary {
  cover_url: string | null;
  bio: string;
  is_admin: boolean;
  created_at: string;
}

export interface PostMediaDTO {
  id: string;
  type: MediaType;
  url: string | null;
}

export interface PostDTO {
  id: string;
  content: string;
  visibility: Visibility;
  created_at: string;
  updated_at: string;
  author: ProfileSummary;
  media: PostMediaDTO[];
  like_count: number;
  comment_count: number;
  liked_by_me: boolean;
  bookmarked_by_me: boolean;
}

export interface CommentDTO {
  id: string;
  content: string;
  created_at: string;
  author: ProfileSummary;
  can_delete: boolean;
}

export interface MessageReadDTO {
  message_id: string;
  user_id: string;
  read_at: string;
}

export interface MessageDTO {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  image_url: string | null;
  created_at: string;
  sender: ProfileSummary;
}

export interface ConversationDTO {
  id: string;
  type: "direct" | "group";
  title: string;
  other_user: ProfileSummary | null;
  last_message: string | null;
  last_message_at: string | null;
  last_sender_id: string | null;
  unread_count: number;
}

export interface ConversationMemberDTO {
  user_id: string;
  role: string;
  profile: ProfileSummary;
}

export interface ConversationDetailDTO {
  id: string;
  type: "direct" | "group";
  title: string;
  members: ConversationMemberDTO[];
}

export type NotificationType =
  | "friend_request"
  | "friend_accepted"
  | "post_like"
  | "post_comment";

export interface NotificationDTO {
  id: string;
  type: NotificationType;
  read_at: string | null;
  created_at: string;
  post_id: string | null;
  actor: ProfileSummary;
}

export interface FriendshipState {
  id: string;
  status: "pending" | "accepted";
  requester_id: string;
  addressee_id: string;
  direction: "incoming" | "outgoing" | "friends";
}

export interface ProfilePageData {
  profile: Profile;
  friendship: FriendshipState | null;
  blocked_by_me: boolean;
  has_blocked_me: boolean;
}

export interface FriendListItem {
  profile: ProfileSummary;
  friendship: FriendshipState | null;
}
