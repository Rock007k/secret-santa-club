export type EventVisibility = "public" | "link_only";
export type EventStatus = "draft" | "open" | "closed" | "completed";
export type DrawStatus = "pending" | "completed" | "revealed" | "needs_redraw";
export type ParticipantStatus = "active" | "removed";
export type WishPriority = "must_have" | "nice_to_have";

export type WishCategory =
  | "Electronics"
  | "Fashion"
  | "Books"
  | "Gaming"
  | "Home & Lifestyle"
  | "Accessories"
  | "Beauty & Personal Care"
  | "Experiences"
  | "Other";

export interface EventRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  admin_name: string;
  admin_token_hash: string;
  event_date: string;
  exchange_date: string;
  timezone: string;
  currency: string;
  minimum_budget: number;
  maximum_budget: number;
  wishlist_deadline: string | null;
  welcome_message: string;
  cover_image: string | null;
  visibility: EventVisibility;
  status: EventStatus;
  draw_status: DrawStatus;
  draw_completed_at: string | null;
  reveal_at: string | null;
  created_at: string;
  updated_at: string;
}

export type PublicEvent = Omit<EventRecord, "admin_token_hash">;

export interface ParticipantRecord {
  id: string;
  event_id: string;
  display_name: string;
  avatar: string;
  participant_token_hash: string;
  wishlist_completed: boolean;
  joined_at: string;
  last_active_at: string;
  status: ParticipantStatus;
}

export type PublicParticipant = Omit<ParticipantRecord, "participant_token_hash">;

export interface WishlistItemRecord {
  id: string;
  event_id: string;
  participant_id: string;
  title: string;
  description: string;
  image_url: string | null;
  product_url: string | null;
  category: WishCategory | string;
  estimated_price: number | null;
  priority: WishPriority;
  position: number;
  is_flagged: boolean;
  flag_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface WishlistItemWithOwner extends WishlistItemRecord {
  participant: PublicParticipant;
}

export interface SantaDrawRecord {
  id: string;
  event_id: string;
  status: "completed" | "reset";
  completed_at: string;
  algorithm_version: string;
  created_at: string;
}

export interface SantaAssignmentRecord {
  id: string;
  event_id: string;
  giver_participant_id: string;
  receiver_participant_id: string;
  draw_id: string;
  created_at: string;
}

export interface EventExclusionRecord {
  id: string;
  event_id: string;
  participant_id: string;
  excluded_participant_id: string;
  created_at: string;
}

export interface EventActivityRecord {
  id: string;
  event_id: string;
  participant_id: string | null;
  activity_type:
    | "event_created"
    | "participant_joined"
    | "participant_removed"
    | "wish_added"
    | "wish_updated"
    | "wish_deleted"
    | "wishlist_completed"
    | "draw_completed"
    | "draw_reset"
    | "draw_revealed"
    | "moderation_action";
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ModerationLogRecord {
  id: string;
  event_id: string;
  admin_action: string;
  target_id: string;
  reason: string;
  created_at: string;
}

export interface EventSettingRecord {
  id: string;
  event_id: string;
  setting_key: string;
  setting_value: Record<string, unknown>;
  updated_at: string;
}

export interface EventAnalyticsSummary {
  totalParticipants: number;
  totalWishes: number;
  completedWishlists: number;
  incompleteWishlists: number;
  completionRate: number;
  averageEstimatedPrice: number | null;
  categoryDistribution: Array<{ category: string; count: number }>;
  priorityDistribution: { must_have: number; nice_to_have: number };
  participationTimeline: Array<{ date: string; participants: number; wishes: number }>;
}

export interface MySantaAssignmentView {
  drawStatus: DrawStatus;
  revealAt: string | null;
  assigned: boolean;
  recipient: PublicParticipant | null;
  recipientWishes: WishlistItemRecord[];
  revealedSanta: PublicParticipant | null;
  budget: {
    currency: string;
    min: number;
    max: number;
  };
  exchangeDate: string;
  timezone: string;
}
