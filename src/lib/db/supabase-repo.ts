import crypto from "node:crypto";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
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
import { DuplicateNameError, type CreateEventInput, type CreateWishInput, type DatabaseRepository } from "./types";

export class SupabaseRepository implements DatabaseRepository {
  private get db() {
    return getSupabaseAdminClient();
  }

  async createEvent(input: CreateEventInput): Promise<EventRecord> {
    const { data, error } = await this.db
      .from("events")
      .insert({
        ...input,
        status: "open",
        draw_status: "pending",
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to create event");
    }
    return data as EventRecord;
  }

  async getEventBySlug(slug: string): Promise<EventRecord | null> {
    const { data, error } = await this.db
      .from("events")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as EventRecord | null) ?? null;
  }

  async getEventById(id: string): Promise<EventRecord | null> {
    const { data, error } = await this.db
      .from("events")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as EventRecord | null) ?? null;
  }

  async listPublicEvents(limit = 12): Promise<EventRecord[]> {
    const { data, error } = await this.db
      .from("events")
      .select("*")
      .eq("visibility", "public")
      .in("status", ["open", "closed"])
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);
    return (data as EventRecord[]) ?? [];
  }

  async updateEvent(eventId: string, patch: Partial<EventRecord>): Promise<EventRecord> {
    const { data, error } = await this.db
      .from("events")
      .update(patch)
      .eq("id", eventId)
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to update event");
    return data as EventRecord;
  }

  async deleteEvent(eventId: string): Promise<void> {
    const { error } = await this.db.from("events").delete().eq("id", eventId);
    if (error) throw new Error(error.message);
  }

  async addParticipant(input: {
    event_id: string;
    display_name: string;
    avatar: string;
    participant_token_hash: string;
  }): Promise<ParticipantRecord> {
    const { data: existing } = await this.db
      .from("participants")
      .select("id, display_name")
      .eq("event_id", input.event_id)
      .eq("status", "active")
      .ilike("display_name", input.display_name.trim());

    if (existing && existing.length > 0) {
      throw new DuplicateNameError(
        `The name "${input.display_name}" is already in this event. Please add a last initial or nickname to keep everyone distinct.`
      );
    }

    const { data, error } = await this.db
      .from("participants")
      .insert({
        event_id: input.event_id,
        display_name: input.display_name.trim(),
        avatar: input.avatar,
        participant_token_hash: input.participant_token_hash,
        wishlist_completed: false,
        status: "active",
      })
      .select("*")
      .single();

    if (error || !data) {
      if (error?.code === "23505") {
        throw new DuplicateNameError();
      }
      throw new Error(error?.message || "Failed to join event");
    }
    return data as ParticipantRecord;
  }

  async listParticipants(eventId: string, includeRemoved = false): Promise<ParticipantRecord[]> {
    let query = this.db
      .from("participants")
      .select("*")
      .eq("event_id", eventId)
      .order("joined_at", { ascending: true });

    if (!includeRemoved) {
      query = query.eq("status", "active");
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as ParticipantRecord[]) ?? [];
  }

  async getParticipantById(eventId: string, participantId: string): Promise<ParticipantRecord | null> {
    const { data, error } = await this.db
      .from("participants")
      .select("*")
      .eq("event_id", eventId)
      .eq("id", participantId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as ParticipantRecord | null) ?? null;
  }

  async getParticipantByTokenHash(eventId: string, tokenHash: string): Promise<ParticipantRecord | null> {
    const { data, error } = await this.db
      .from("participants")
      .select("*")
      .eq("event_id", eventId)
      .eq("participant_token_hash", tokenHash)
      .eq("status", "active")
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as ParticipantRecord | null) ?? null;
  }

  async updateParticipant(
    eventId: string,
    participantId: string,
    patch: Partial<ParticipantRecord>
  ): Promise<ParticipantRecord> {
    const { data, error } = await this.db
      .from("participants")
      .update(patch)
      .eq("event_id", eventId)
      .eq("id", participantId)
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to update participant");
    return data as ParticipantRecord;
  }

  async removeParticipant(eventId: string, participantId: string): Promise<void> {
    const { error } = await this.db
      .from("participants")
      .update({ status: "removed" })
      .eq("event_id", eventId)
      .eq("id", participantId);

    if (error) throw new Error(error.message);
  }

  async listWishesForEvent(eventId: string): Promise<WishlistItemRecord[]> {
    const { data, error } = await this.db
      .from("wishlist_items")
      .select("*")
      .eq("event_id", eventId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) throw new Error(error.message);
    return (data as WishlistItemRecord[]) ?? [];
  }

  async listWishesForParticipant(
    eventId: string,
    participantId: string
  ): Promise<WishlistItemRecord[]> {
    const { data, error } = await this.db
      .from("wishlist_items")
      .select("*")
      .eq("event_id", eventId)
      .eq("participant_id", participantId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) throw new Error(error.message);
    return (data as WishlistItemRecord[]) ?? [];
  }

  async getWishById(eventId: string, wishId: string): Promise<WishlistItemRecord | null> {
    const { data, error } = await this.db
      .from("wishlist_items")
      .select("*")
      .eq("event_id", eventId)
      .eq("id", wishId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as WishlistItemRecord | null) ?? null;
  }

  async createWish(input: CreateWishInput): Promise<WishlistItemRecord> {
    const { data, error } = await this.db
      .from("wishlist_items")
      .insert(input)
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to create wishlist item");
    return data as WishlistItemRecord;
  }

  async updateWish(
    eventId: string,
    wishId: string,
    patch: Partial<WishlistItemRecord>
  ): Promise<WishlistItemRecord> {
    const { data, error } = await this.db
      .from("wishlist_items")
      .update(patch)
      .eq("event_id", eventId)
      .eq("id", wishId)
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to update wishlist item");
    return data as WishlistItemRecord;
  }

  async deleteWish(eventId: string, wishId: string): Promise<void> {
    const { error } = await this.db
      .from("wishlist_items")
      .delete()
      .eq("event_id", eventId)
      .eq("id", wishId);

    if (error) throw new Error(error.message);
  }

  async reorderWishes(
    eventId: string,
    participantId: string,
    orderedIds: string[]
  ): Promise<void> {
    await Promise.all(
      orderedIds.map((wishId, idx) =>
        this.db
          .from("wishlist_items")
          .update({ position: idx })
          .eq("event_id", eventId)
          .eq("participant_id", participantId)
          .eq("id", wishId)
      )
    );
  }

  async listExclusions(eventId: string): Promise<EventExclusionRecord[]> {
    const { data, error } = await this.db
      .from("event_exclusions")
      .select("*")
      .eq("event_id", eventId);

    if (error) throw new Error(error.message);
    return (data as EventExclusionRecord[]) ?? [];
  }

  async addExclusion(
    eventId: string,
    participantId: string,
    excludedParticipantId: string
  ): Promise<EventExclusionRecord> {
    const { data, error } = await this.db
      .from("event_exclusions")
      .upsert(
        {
          event_id: eventId,
          participant_id: participantId,
          excluded_participant_id: excludedParticipantId,
        },
        { onConflict: "event_id,participant_id,excluded_participant_id" }
      )
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to add exclusion");
    return data as EventExclusionRecord;
  }

  async removeExclusion(eventId: string, exclusionId: string): Promise<void> {
    const { error } = await this.db
      .from("event_exclusions")
      .delete()
      .eq("event_id", eventId)
      .eq("id", exclusionId);

    if (error) throw new Error(error.message);
  }

  async createDrawAndAssignments(
    eventId: string,
    assignments: AssignmentPair[]
  ): Promise<{ draw: SantaDrawRecord; assignments: SantaAssignmentRecord[] }> {
    const now = new Date().toISOString();
    const { data: draw, error: drawError } = await this.db
      .from("santa_draws")
      .insert({
        event_id: eventId,
        status: "completed",
        completed_at: now,
        algorithm_version: "csprng-derangement-v1",
      })
      .select("*")
      .single();

    if (drawError || !draw) {
      throw new Error(drawError?.message || "Failed to record Secret Santa draw");
    }

    const rows = assignments.map((pair) => ({
      event_id: eventId,
      giver_participant_id: pair.giver_participant_id,
      receiver_participant_id: pair.receiver_participant_id,
      draw_id: draw.id,
    }));

    const { data: savedAssignments, error: assignError } = await this.db
      .from("santa_assignments")
      .insert(rows)
      .select("*");

    if (assignError || !savedAssignments) {
      await this.db.from("santa_draws").delete().eq("id", draw.id);
      throw new Error(assignError?.message || "Failed to save Secret Santa assignments");
    }

    await this.db
      .from("events")
      .update({ draw_status: "completed", draw_completed_at: now })
      .eq("id", eventId);

    return {
      draw: draw as SantaDrawRecord,
      assignments: savedAssignments as SantaAssignmentRecord[],
    };
  }

  async resetDraw(eventId: string): Promise<void> {
    const { error: deleteErr } = await this.db
      .from("santa_assignments")
      .delete()
      .eq("event_id", eventId);
    if (deleteErr) throw new Error(deleteErr.message);

    await this.db
      .from("santa_draws")
      .update({ status: "reset" })
      .eq("event_id", eventId)
      .eq("status", "completed");

    await this.db
      .from("events")
      .update({ draw_status: "pending", draw_completed_at: null })
      .eq("id", eventId);
  }

  async getAssignmentForGiver(
    eventId: string,
    giverParticipantId: string
  ): Promise<SantaAssignmentRecord | null> {
    const { data, error } = await this.db
      .from("santa_assignments")
      .select("*")
      .eq("event_id", eventId)
      .eq("giver_participant_id", giverParticipantId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as SantaAssignmentRecord | null) ?? null;
  }

  async getAssignmentForReceiver(
    eventId: string,
    receiverParticipantId: string
  ): Promise<SantaAssignmentRecord | null> {
    const { data, error } = await this.db
      .from("santa_assignments")
      .select("*")
      .eq("event_id", eventId)
      .eq("receiver_participant_id", receiverParticipantId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as SantaAssignmentRecord | null) ?? null;
  }

  async listDraws(eventId: string): Promise<SantaDrawRecord[]> {
    const { data, error } = await this.db
      .from("santa_draws")
      .select("*")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return (data as SantaDrawRecord[]) ?? [];
  }

  async logActivity(input: {
    event_id: string;
    participant_id?: string | null;
    activity_type: EventActivityRecord["activity_type"];
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    await this.db.from("event_activity").insert({
      event_id: input.event_id,
      participant_id: input.participant_id ?? null,
      activity_type: input.activity_type,
      metadata: input.metadata ?? {},
    });
  }

  async listActivity(eventId: string, limit = 30): Promise<EventActivityRecord[]> {
    const { data, error } = await this.db
      .from("event_activity")
      .select("*")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);
    return (data as EventActivityRecord[]) ?? [];
  }

  async logModeration(input: {
    event_id: string;
    admin_action: string;
    target_id: string;
    reason?: string;
  }): Promise<void> {
    await this.db.from("moderation_logs").insert({
      event_id: input.event_id,
      admin_action: input.admin_action,
      target_id: input.target_id,
      reason: input.reason ?? "",
    });
  }

  async listModerationLogs(eventId: string, limit = 50): Promise<ModerationLogRecord[]> {
    const { data, error } = await this.db
      .from("moderation_logs")
      .select("*")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);
    return (data as ModerationLogRecord[]) ?? [];
  }

  async getSettings(eventId: string): Promise<EventSettingRecord[]> {
    const { data, error } = await this.db
      .from("event_settings")
      .select("*")
      .eq("event_id", eventId);

    if (error) throw new Error(error.message);
    return (data as EventSettingRecord[]) ?? [];
  }

  async upsertSetting(
    eventId: string,
    key: string,
    value: Record<string, unknown>
  ): Promise<EventSettingRecord> {
    const { data, error } = await this.db
      .from("event_settings")
      .upsert(
        {
          event_id: eventId,
          setting_key: key,
          setting_value: value,
        },
        { onConflict: "event_id,setting_key" }
      )
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to save setting");
    return data as EventSettingRecord;
  }

  async uploadGiftImage(params: {
    eventId: string;
    fileName: string;
    contentType: string;
    buffer: Buffer;
  }): Promise<string> {
    const ext = params.fileName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    const objectPath = `${params.eventId}/${crypto.randomUUID()}.${ext}`;

    const { error } = await this.db.storage
      .from("gift-images")
      .upload(objectPath, params.buffer, {
        contentType: params.contentType,
        upsert: false,
      });

    if (error) throw new Error(error.message);

    const { data } = this.db.storage.from("gift-images").getPublicUrl(objectPath);
    return data.publicUrl;
  }
}
