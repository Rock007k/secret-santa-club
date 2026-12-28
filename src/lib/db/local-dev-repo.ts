import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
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

interface LocalStoreData {
  events: EventRecord[];
  participants: ParticipantRecord[];
  wishlist_items: WishlistItemRecord[];
  santa_draws: SantaDrawRecord[];
  santa_assignments: SantaAssignmentRecord[];
  event_exclusions: EventExclusionRecord[];
  event_activity: EventActivityRecord[];
  moderation_logs: ModerationLogRecord[];
  event_settings: EventSettingRecord[];
}

const DEFAULT_DATA: LocalStoreData = {
  events: [],
  participants: [],
  wishlist_items: [],
  santa_draws: [],
  santa_assignments: [],
  event_exclusions: [],
  event_activity: [],
  moderation_logs: [],
  event_settings: [],
};

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      (out as Record<string, unknown>)[k] = v;
    }
  }
  return out;
}

// Simple async mutex + in-memory cache so reads are instantaneous in local mode
let writeChain: Promise<unknown> = Promise.resolve();
let cachedStore: LocalStoreData | null = null;

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeChain.then(fn, fn);
  writeChain = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export class LocalDevRepository implements DatabaseRepository {
  private get storePath(): string {
    const dir = path.join(process.cwd(), ".local-data");
    return path.join(dir, "store.json");
  }

  private async readStore(): Promise<LocalStoreData> {
    if (cachedStore) return cachedStore;
    try {
      const raw = await fs.readFile(this.storePath, "utf8");
      cachedStore = { ...DEFAULT_DATA, ...JSON.parse(raw) } as LocalStoreData;
      return cachedStore;
    } catch {
      cachedStore = structuredClone(DEFAULT_DATA);
      return cachedStore;
    }
  }

  private async writeStore(data: LocalStoreData): Promise<void> {
    cachedStore = data;
    await fs.mkdir(path.dirname(this.storePath), { recursive: true });
    const tmpPath = `${this.storePath}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmpPath, this.storePath);
  }

  async createEvent(input: CreateEventInput): Promise<EventRecord> {
    return withLock(async () => {
      const store = await this.readStore();
      if (store.events.some((e) => e.slug === input.slug)) {
        throw new Error("An event with this slug already exists.");
      }
      const now = new Date().toISOString();
      const record: EventRecord = {
        id: crypto.randomUUID(),
        ...input,
        status: "open",
        draw_status: "pending",
        draw_completed_at: null,
        reveal_at: null,
        created_at: now,
        updated_at: now,
      };
      store.events.push(record);
      await this.writeStore(store);
      return record;
    });
  }

  async getEventBySlug(slug: string): Promise<EventRecord | null> {
    const store = await this.readStore();
    return store.events.find((e) => e.slug === slug) ?? null;
  }

  async getEventById(id: string): Promise<EventRecord | null> {
    const store = await this.readStore();
    return store.events.find((e) => e.id === id) ?? null;
  }

  async listPublicEvents(limit = 12): Promise<EventRecord[]> {
    const store = await this.readStore();
    return store.events
      .filter((e) => e.visibility === "public" && (e.status === "open" || e.status === "closed"))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit);
  }

  async updateEvent(eventId: string, patch: Partial<EventRecord>): Promise<EventRecord> {
    return withLock(async () => {
      const store = await this.readStore();
      const idx = store.events.findIndex((e) => e.id === eventId);
      if (idx === -1) throw new Error("Event not found");
      store.events[idx] = {
        ...store.events[idx],
        ...stripUndefined(patch),
        updated_at: new Date().toISOString(),
      };
      await this.writeStore(store);
      return store.events[idx];
    });
  }

  async deleteEvent(eventId: string): Promise<void> {
    return withLock(async () => {
      const store = await this.readStore();
      store.events = store.events.filter((e) => e.id !== eventId);
      store.participants = store.participants.filter((p) => p.event_id !== eventId);
      store.wishlist_items = store.wishlist_items.filter((w) => w.event_id !== eventId);
      store.santa_draws = store.santa_draws.filter((d) => d.event_id !== eventId);
      store.santa_assignments = store.santa_assignments.filter((a) => a.event_id !== eventId);
      store.event_exclusions = store.event_exclusions.filter((ex) => ex.event_id !== eventId);
      store.event_activity = store.event_activity.filter((ac) => ac.event_id !== eventId);
      store.moderation_logs = store.moderation_logs.filter((m) => m.event_id !== eventId);
      store.event_settings = store.event_settings.filter((s) => s.event_id !== eventId);
      await this.writeStore(store);
    });
  }

  async addParticipant(input: {
    event_id: string;
    display_name: string;
    avatar: string;
    participant_token_hash: string;
  }): Promise<ParticipantRecord> {
    return withLock(async () => {
      const store = await this.readStore();
      const normalized = input.display_name.trim().toLowerCase();
      const duplicate = store.participants.find(
        (p) =>
          p.event_id === input.event_id &&
          p.status === "active" &&
          p.display_name.trim().toLowerCase() === normalized
      );
      if (duplicate) {
        throw new DuplicateNameError(
          `The name "${input.display_name}" is already in this event. Please add a last initial or nickname to keep everyone distinct.`
        );
      }
      const now = new Date().toISOString();
      const participant: ParticipantRecord = {
        id: crypto.randomUUID(),
        event_id: input.event_id,
        display_name: input.display_name.trim(),
        avatar: input.avatar,
        participant_token_hash: input.participant_token_hash,
        wishlist_completed: false,
        joined_at: now,
        last_active_at: now,
        status: "active",
      };
      store.participants.push(participant);
      await this.writeStore(store);
      return participant;
    });
  }

  async listParticipants(eventId: string, includeRemoved = false): Promise<ParticipantRecord[]> {
    const store = await this.readStore();
    return store.participants
      .filter((p) => p.event_id === eventId && (includeRemoved || p.status === "active"))
      .sort((a, b) => a.joined_at.localeCompare(b.joined_at));
  }

  async getParticipantById(eventId: string, participantId: string): Promise<ParticipantRecord | null> {
    const store = await this.readStore();
    return (
      store.participants.find((p) => p.event_id === eventId && p.id === participantId) ?? null
    );
  }

  async getParticipantByTokenHash(eventId: string, tokenHash: string): Promise<ParticipantRecord | null> {
    const store = await this.readStore();
    return (
      store.participants.find(
        (p) =>
          p.event_id === eventId &&
          p.participant_token_hash === tokenHash &&
          p.status === "active"
      ) ?? null
    );
  }

  async updateParticipant(
    eventId: string,
    participantId: string,
    patch: Partial<ParticipantRecord>
  ): Promise<ParticipantRecord> {
    return withLock(async () => {
      const store = await this.readStore();
      const idx = store.participants.findIndex(
        (p) => p.event_id === eventId && p.id === participantId
      );
      if (idx === -1) throw new Error("Participant not found");
      store.participants[idx] = { ...store.participants[idx], ...stripUndefined(patch) };
      await this.writeStore(store);
      return store.participants[idx];
    });
  }

  async removeParticipant(eventId: string, participantId: string): Promise<void> {
    return withLock(async () => {
      const store = await this.readStore();
      const idx = store.participants.findIndex(
        (p) => p.event_id === eventId && p.id === participantId
      );
      if (idx !== -1) {
        store.participants[idx].status = "removed";
        await this.writeStore(store);
      }
    });
  }

  async listWishesForEvent(eventId: string): Promise<WishlistItemRecord[]> {
    const store = await this.readStore();
    return store.wishlist_items
      .filter((w) => w.event_id === eventId)
      .sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));
  }

  async listWishesForParticipant(
    eventId: string,
    participantId: string
  ): Promise<WishlistItemRecord[]> {
    const store = await this.readStore();
    return store.wishlist_items
      .filter((w) => w.event_id === eventId && w.participant_id === participantId)
      .sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));
  }

  async getWishById(eventId: string, wishId: string): Promise<WishlistItemRecord | null> {
    const store = await this.readStore();
    return store.wishlist_items.find((w) => w.event_id === eventId && w.id === wishId) ?? null;
  }

  async createWish(input: CreateWishInput): Promise<WishlistItemRecord> {
    return withLock(async () => {
      const store = await this.readStore();
      const now = new Date().toISOString();
      const item: WishlistItemRecord = {
        id: crypto.randomUUID(),
        ...input,
        is_flagged: false,
        flag_reason: null,
        created_at: now,
        updated_at: now,
      };
      store.wishlist_items.push(item);
      await this.writeStore(store);
      return item;
    });
  }

  async updateWish(
    eventId: string,
    wishId: string,
    patch: Partial<WishlistItemRecord>
  ): Promise<WishlistItemRecord> {
    return withLock(async () => {
      const store = await this.readStore();
      const idx = store.wishlist_items.findIndex(
        (w) => w.event_id === eventId && w.id === wishId
      );
      if (idx === -1) throw new Error("Wishlist item not found");
      store.wishlist_items[idx] = {
        ...store.wishlist_items[idx],
        ...stripUndefined(patch),
        updated_at: new Date().toISOString(),
      };
      await this.writeStore(store);
      return store.wishlist_items[idx];
    });
  }

  async deleteWish(eventId: string, wishId: string): Promise<void> {
    return withLock(async () => {
      const store = await this.readStore();
      store.wishlist_items = store.wishlist_items.filter(
        (w) => !(w.event_id === eventId && w.id === wishId)
      );
      await this.writeStore(store);
    });
  }

  async reorderWishes(
    eventId: string,
    participantId: string,
    orderedIds: string[]
  ): Promise<void> {
    return withLock(async () => {
      const store = await this.readStore();
      const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
      store.wishlist_items = store.wishlist_items.map((w) => {
        if (w.event_id === eventId && w.participant_id === participantId && orderMap.has(w.id)) {
          return { ...w, position: orderMap.get(w.id)!, updated_at: new Date().toISOString() };
        }
        return w;
      });
      await this.writeStore(store);
    });
  }

  async listExclusions(eventId: string): Promise<EventExclusionRecord[]> {
    const store = await this.readStore();
    return store.event_exclusions.filter((ex) => ex.event_id === eventId);
  }

  async addExclusion(
    eventId: string,
    participantId: string,
    excludedParticipantId: string
  ): Promise<EventExclusionRecord> {
    return withLock(async () => {
      const store = await this.readStore();
      const existing = store.event_exclusions.find(
        (ex) =>
          ex.event_id === eventId &&
          ex.participant_id === participantId &&
          ex.excluded_participant_id === excludedParticipantId
      );
      if (existing) return existing;
      const record: EventExclusionRecord = {
        id: crypto.randomUUID(),
        event_id: eventId,
        participant_id: participantId,
        excluded_participant_id: excludedParticipantId,
        created_at: new Date().toISOString(),
      };
      store.event_exclusions.push(record);
      await this.writeStore(store);
      return record;
    });
  }

  async removeExclusion(eventId: string, exclusionId: string): Promise<void> {
    return withLock(async () => {
      const store = await this.readStore();
      store.event_exclusions = store.event_exclusions.filter(
        (ex) => !(ex.event_id === eventId && ex.id === exclusionId)
      );
      await this.writeStore(store);
    });
  }

  async createDrawAndAssignments(
    eventId: string,
    assignments: AssignmentPair[]
  ): Promise<{ draw: SantaDrawRecord; assignments: SantaAssignmentRecord[] }> {
    return withLock(async () => {
      const store = await this.readStore();
      const now = new Date().toISOString();
      const draw: SantaDrawRecord = {
        id: crypto.randomUUID(),
        event_id: eventId,
        status: "completed",
        completed_at: now,
        algorithm_version: "csprng-derangement-v1",
        created_at: now,
      };
      store.santa_draws.push(draw);
      store.santa_assignments = store.santa_assignments.filter((a) => a.event_id !== eventId);

      const savedAssignments: SantaAssignmentRecord[] = assignments.map((pair) => ({
        id: crypto.randomUUID(),
        event_id: eventId,
        giver_participant_id: pair.giver_participant_id,
        receiver_participant_id: pair.receiver_participant_id,
        draw_id: draw.id,
        created_at: now,
      }));
      store.santa_assignments.push(...savedAssignments);

      const eventIdx = store.events.findIndex((e) => e.id === eventId);
      if (eventIdx !== -1) {
        store.events[eventIdx].draw_status = "completed";
        store.events[eventIdx].draw_completed_at = now;
        store.events[eventIdx].updated_at = now;
      }

      await this.writeStore(store);
      return { draw, assignments: savedAssignments };
    });
  }

  async resetDraw(eventId: string): Promise<void> {
    return withLock(async () => {
      const store = await this.readStore();
      store.santa_assignments = store.santa_assignments.filter((a) => a.event_id !== eventId);
      store.santa_draws = store.santa_draws.map((d) =>
        d.event_id === eventId && d.status === "completed" ? { ...d, status: "reset" } : d
      );
      const eventIdx = store.events.findIndex((e) => e.id === eventId);
      if (eventIdx !== -1) {
        store.events[eventIdx].draw_status = "pending";
        store.events[eventIdx].draw_completed_at = null;
        store.events[eventIdx].updated_at = new Date().toISOString();
      }
      await this.writeStore(store);
    });
  }

  async getAssignmentForGiver(
    eventId: string,
    giverParticipantId: string
  ): Promise<SantaAssignmentRecord | null> {
    const store = await this.readStore();
    return (
      store.santa_assignments.find(
        (a) => a.event_id === eventId && a.giver_participant_id === giverParticipantId
      ) ?? null
    );
  }

  async getAssignmentForReceiver(
    eventId: string,
    receiverParticipantId: string
  ): Promise<SantaAssignmentRecord | null> {
    const store = await this.readStore();
    return (
      store.santa_assignments.find(
        (a) => a.event_id === eventId && a.receiver_participant_id === receiverParticipantId
      ) ?? null
    );
  }

  async listDraws(eventId: string): Promise<SantaDrawRecord[]> {
    const store = await this.readStore();
    return store.santa_draws
      .filter((d) => d.event_id === eventId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async logActivity(input: {
    event_id: string;
    participant_id?: string | null;
    activity_type: EventActivityRecord["activity_type"];
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    return withLock(async () => {
      const store = await this.readStore();
      store.event_activity.push({
        id: crypto.randomUUID(),
        event_id: input.event_id,
        participant_id: input.participant_id ?? null,
        activity_type: input.activity_type,
        metadata: input.metadata ?? {},
        created_at: new Date().toISOString(),
      });
      await this.writeStore(store);
    });
  }

  async listActivity(eventId: string, limit = 30): Promise<EventActivityRecord[]> {
    const store = await this.readStore();
    return store.event_activity
      .filter((a) => a.event_id === eventId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit);
  }

  async logModeration(input: {
    event_id: string;
    admin_action: string;
    target_id: string;
    reason?: string;
  }): Promise<void> {
    return withLock(async () => {
      const store = await this.readStore();
      store.moderation_logs.push({
        id: crypto.randomUUID(),
        event_id: input.event_id,
        admin_action: input.admin_action,
        target_id: input.target_id,
        reason: input.reason ?? "",
        created_at: new Date().toISOString(),
      });
      await this.writeStore(store);
    });
  }

  async listModerationLogs(eventId: string, limit = 50): Promise<ModerationLogRecord[]> {
    const store = await this.readStore();
    return store.moderation_logs
      .filter((m) => m.event_id === eventId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit);
  }

  async getSettings(eventId: string): Promise<EventSettingRecord[]> {
    const store = await this.readStore();
    return store.event_settings.filter((s) => s.event_id === eventId);
  }

  async upsertSetting(
    eventId: string,
    key: string,
    value: Record<string, unknown>
  ): Promise<EventSettingRecord> {
    return withLock(async () => {
      const store = await this.readStore();
      const idx = store.event_settings.findIndex(
        (s) => s.event_id === eventId && s.setting_key === key
      );
      const now = new Date().toISOString();
      if (idx !== -1) {
        store.event_settings[idx] = {
          ...store.event_settings[idx],
          setting_value: value,
          updated_at: now,
        };
        await this.writeStore(store);
        return store.event_settings[idx];
      }
      const created: EventSettingRecord = {
        id: crypto.randomUUID(),
        event_id: eventId,
        setting_key: key,
        setting_value: value,
        updated_at: now,
      };
      store.event_settings.push(created);
      await this.writeStore(store);
      return created;
    });
  }

  async uploadGiftImage(params: {
    eventId: string;
    fileName: string;
    contentType: string;
    buffer: Buffer;
  }): Promise<string> {
    const ext = params.fileName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    const safeName = `${crypto.randomUUID()}.${ext}`;
    const targetDir = path.join(process.cwd(), "public", "uploads", params.eventId);
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, safeName), params.buffer);
    return `/uploads/${params.eventId}/${safeName}`;
  }
}
