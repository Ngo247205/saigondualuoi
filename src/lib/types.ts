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
  edited_at: string | null;
  recalled_at: string | null;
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

export type PlanCode = "free" | "slide_pro" | "creator_plus";

export interface SubscriptionPlanDTO {
  code: string;
  name: string;
  tagline: string;
  price_monthly_vnd: number;
  price_yearly_vnd: number;
  max_slides: number;
  max_cloud_docs: number;
  unlocks_pro_templates: boolean;
  unlocks_brand_kit: boolean;
  badge_label: string | null;
  features: string[];
  sort_order: number;
  active: boolean;
}

export interface UserEntitlement {
  planCode: string;
  planName: string;
  badgeLabel: string | null;
  maxSlides: number;
  maxCloudDocs: number;
  unlocksProTemplates: boolean;
  unlocksBrandKit: boolean;
  status: "active" | "trialing" | "expired" | "cancelled";
  billingCycle: "monthly" | "yearly" | "lifetime";
  expiresAt: string | null;
  cloudDocCount: number;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export interface UpgradeRequestDTO {
  id: string;
  user_id: string;
  plan_code: string;
  billing_cycle: "monthly" | "yearly";
  contact_note: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  admin_note: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  user?: ProfileSummary;
}

export interface StudioCloudDocSummary {
  id: string;
  title: string;
  kind: "slides" | "word";
  template_id: string;
  slide_count: number;
  revision: number;
  created_at: string;
  updated_at: string;
}

export interface AdminAuditLogDTO {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id: string;
  details: Record<string, unknown>;
  created_at: string;
  admin?: ProfileSummary;
}
