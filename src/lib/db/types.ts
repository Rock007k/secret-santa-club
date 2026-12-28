import type {
  EventActivityRecord,
  EventExclusionRecord,
  EventRecord,
  EventSettingRecord,
  ModerationLogRecord,
  ParticipantRecord,
  SantaAssignmentRecord,
  SantaDrawRecord,
  WishlistItemRecord,
} from "@/types";
import type { AssignmentPair } from "@/lib/santa/derangement";

export class DuplicateNameError extends Error {
  constructor(message = "That display name is already taken in this event.") {
    super(message);
    this.name = "DuplicateNameError";
  }
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "Database is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment (or enable LOCAL_DEV_MODE=true for local development preview)."
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

export interface CreateEventInput {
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
  visibility: "public" | "link_only";
}

export interface CreateWishInput {
  event_id: string;
  participant_id: string;
  title: string;
  description: string;
  image_url: string | null;
  product_url: string | null;
  category: string;
  estimated_price: number | null;
  priority: "must_have" | "nice_to_have";
  position: number;
}

export interface DatabaseRepository {
  // Events
  createEvent(input: CreateEventInput): Promise<EventRecord>;
  getEventBySlug(slug: string): Promise<EventRecord | null>;
  getEventById(id: string): Promise<EventRecord | null>;
  listPublicEvents(limit?: number): Promise<EventRecord[]>;
  updateEvent(eventId: string, patch: Partial<EventRecord>): Promise<EventRecord>;
  deleteEvent(eventId: string): Promise<void>;

  // Participants
  addParticipant(input: {
    event_id: string;
    display_name: string;
    avatar: string;
    participant_token_hash: string;
  }): Promise<ParticipantRecord>;
  listParticipants(eventId: string, includeRemoved?: boolean): Promise<ParticipantRecord[]>;
  getParticipantById(eventId: string, participantId: string): Promise<ParticipantRecord | null>;
  getParticipantByTokenHash(eventId: string, tokenHash: string): Promise<ParticipantRecord | null>;
  updateParticipant(
    eventId: string,
    participantId: string,
    patch: Partial<ParticipantRecord>
  ): Promise<ParticipantRecord>;
  removeParticipant(eventId: string, participantId: string): Promise<void>;

  // Wishlist items
  listWishesForEvent(eventId: string): Promise<WishlistItemRecord[]>;
  listWishesForParticipant(eventId: string, participantId: string): Promise<WishlistItemRecord[]>;
  getWishById(eventId: string, wishId: string): Promise<WishlistItemRecord | null>;
  createWish(input: CreateWishInput): Promise<WishlistItemRecord>;
  updateWish(
    eventId: string,
    wishId: string,
    patch: Partial<WishlistItemRecord>
  ): Promise<WishlistItemRecord>;
  deleteWish(eventId: string, wishId: string): Promise<void>;
  reorderWishes(eventId: string, participantId: string, orderedIds: string[]): Promise<void>;

  // Exclusions & Draws
  listExclusions(eventId: string): Promise<EventExclusionRecord[]>;
  addExclusion(
    eventId: string,
    participantId: string,
    excludedParticipantId: string
  ): Promise<EventExclusionRecord>;
  removeExclusion(eventId: string, exclusionId: string): Promise<void>;
  createDrawAndAssignments(
    eventId: string,
    assignments: AssignmentPair[]
  ): Promise<{ draw: SantaDrawRecord; assignments: SantaAssignmentRecord[] }>;
  resetDraw(eventId: string): Promise<void>;
  getAssignmentForGiver(
    eventId: string,
    giverParticipantId: string
  ): Promise<SantaAssignmentRecord | null>;
  getAssignmentForReceiver(
    eventId: string,
    receiverParticipantId: string
  ): Promise<SantaAssignmentRecord | null>;
  listDraws(eventId: string): Promise<SantaDrawRecord[]>;

  // Activity, Moderation, Settings
  logActivity(input: {
    event_id: string;
    participant_id?: string | null;
    activity_type: EventActivityRecord["activity_type"];
    metadata?: Record<string, unknown>;
  }): Promise<void>;
  listActivity(eventId: string, limit?: number): Promise<EventActivityRecord[]>;
  logModeration(input: {
    event_id: string;
    admin_action: string;
    target_id: string;
    reason?: string;
  }): Promise<void>;
  listModerationLogs(eventId: string, limit?: number): Promise<ModerationLogRecord[]>;
  getSettings(eventId: string): Promise<EventSettingRecord[]>;
  upsertSetting(
    eventId: string,
    key: string,
    value: Record<string, unknown>
  ): Promise<EventSettingRecord>;

  // Storage
  uploadGiftImage(params: {
    eventId: string;
    fileName: string;
    contentType: string;
    buffer: Buffer;
  }): Promise<string>;
}
