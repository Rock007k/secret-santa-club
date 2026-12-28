import crypto from "node:crypto";
import { Pool } from "pg";
import { put } from "@vercel/blob";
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
import {
  DuplicateNameError,
  type CreateEventInput,
  type CreateWishInput,
  type DatabaseRepository,
} from "./types";

export function isPostgresConfigured(): boolean {
  return Boolean(process.env.POSTGRES_URL || process.env.DATABASE_URL);
}

let pool: Pool | null = null;
let schemaReadyPromise: Promise<void> | null = null;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("POSTGRES_URL or DATABASE_URL is not configured.");
    }
    pool = new Pool({
      connectionString,
      max: 5,
      ssl: connectionString.includes("localhost")
        ? undefined
        : { rejectUnauthorized: false },
    });
  }
  return pool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  admin_name TEXT NOT NULL,
  admin_token_hash TEXT NOT NULL,
  event_date TIMESTAMPTZ NOT NULL,
  exchange_date TIMESTAMPTZ NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  currency TEXT NOT NULL DEFAULT 'INR',
  minimum_budget DOUBLE PRECISION NOT NULL DEFAULT 500,
  maximum_budget DOUBLE PRECISION NOT NULL DEFAULT 1000,
  wishlist_deadline TIMESTAMPTZ,
  welcome_message TEXT NOT NULL DEFAULT '',
  cover_image TEXT,
  visibility TEXT NOT NULL DEFAULT 'public',
  status TEXT NOT NULL DEFAULT 'open',
  draw_status TEXT NOT NULL DEFAULT 'pending',
  draw_completed_at TIMESTAMPTZ,
  reveal_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT '🎄',
  participant_token_hash TEXT NOT NULL,
  wishlist_completed BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE INDEX IF NOT EXISTS idx_pg_participants_event ON participants(event_id);

CREATE TABLE IF NOT EXISTS wishlist_items (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  product_url TEXT,
  category TEXT NOT NULL DEFAULT 'Other',
  estimated_price DOUBLE PRECISION,
  priority TEXT NOT NULL DEFAULT 'nice_to_have',
  position INTEGER NOT NULL DEFAULT 0,
  is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  flag_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pg_wishes_event ON wishlist_items(event_id);
CREATE INDEX IF NOT EXISTS idx_pg_wishes_participant ON wishlist_items(participant_id);

CREATE TABLE IF NOT EXISTS santa_draws (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'completed',
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  algorithm_version TEXT NOT NULL DEFAULT 'csprng-derangement-v1',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS santa_assignments (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  giver_participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  receiver_participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  draw_id TEXT NOT NULL REFERENCES santa_draws(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, giver_participant_id),
  UNIQUE (event_id, receiver_participant_id)
);

CREATE TABLE IF NOT EXISTS event_exclusions (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  excluded_participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, participant_id, excluded_participant_id)
);

CREATE TABLE IF NOT EXISTS event_activity (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  participant_id TEXT REFERENCES participants(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS moderation_logs (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  admin_action TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS event_settings (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  setting_key TEXT NOT NULL,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, setting_key)
);
`;

async function ensureSchema(): Promise<Pool> {
  const p = getPool();
  if (!schemaReadyPromise) {
    schemaReadyPromise = p
      .query(SCHEMA_SQL)
      .then(() => undefined)
      .catch((err) => {
        schemaReadyPromise = null;
        throw err;
      });
  }
  await schemaReadyPromise;
  return p;
}

function toIso(val: unknown): string {
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

function toIsoOrNull(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

function mapEvent(row: Record<string, unknown>): EventRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ""),
    admin_name: String(row.admin_name),
    admin_token_hash: String(row.admin_token_hash),
    event_date: toIso(row.event_date),
    exchange_date: toIso(row.exchange_date),
    timezone: String(row.timezone),
    currency: String(row.currency),
    minimum_budget: Number(row.minimum_budget),
    maximum_budget: Number(row.maximum_budget),
    wishlist_deadline: toIsoOrNull(row.wishlist_deadline),
    welcome_message: String(row.welcome_message ?? ""),
    cover_image: row.cover_image ? String(row.cover_image) : null,
    visibility: row.visibility as EventRecord["visibility"],
    status: row.status as EventRecord["status"],
    draw_status: row.draw_status as EventRecord["draw_status"],
    draw_completed_at: toIsoOrNull(row.draw_completed_at),
    reveal_at: toIsoOrNull(row.reveal_at),
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
  };
}

function mapParticipant(row: Record<string, unknown>): ParticipantRecord {
  return {
    id: String(row.id),
    event_id: String(row.event_id),
    display_name: String(row.display_name),
    avatar: String(row.avatar),
    participant_token_hash: String(row.participant_token_hash),
    wishlist_completed: Boolean(row.wishlist_completed),
    joined_at: toIso(row.joined_at),
    last_active_at: toIso(row.last_active_at),
    status: row.status as ParticipantRecord["status"],
  };
}

function mapWish(row: Record<string, unknown>): WishlistItemRecord {
  return {
    id: String(row.id),
    event_id: String(row.event_id),
    participant_id: String(row.participant_id),
    title: String(row.title),
    description: String(row.description ?? ""),
    image_url: row.image_url ? String(row.image_url) : null,
    product_url: row.product_url ? String(row.product_url) : null,
    category: String(row.category ?? "Other"),
    estimated_price:
      row.estimated_price === null || row.estimated_price === undefined
        ? null
        : Number(row.estimated_price),
    priority: row.priority as WishlistItemRecord["priority"],
    position: Number(row.position ?? 0),
    is_flagged: Boolean(row.is_flagged),
    flag_reason: row.flag_reason ? String(row.flag_reason) : null,
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
  };
}

export class PostgresRepository implements DatabaseRepository {
  async createEvent(input: CreateEventInput): Promise<EventRecord> {
    const db = await ensureSchema();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const { rows } = await db.query(
      `INSERT INTO events (
        id, name, slug, description, admin_name, admin_token_hash,
        event_date, exchange_date, timezone, currency,
        minimum_budget, maximum_budget, wishlist_deadline, welcome_message,
        cover_image, visibility, status, draw_status, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'open','pending',$17,$17)
      RETURNING *`,
      [
        id,
        input.name,
        input.slug,
        input.description,
        input.admin_name,
        input.admin_token_hash,
        input.event_date,
        input.exchange_date,
        input.timezone,
        input.currency,
        input.minimum_budget,
        input.maximum_budget,
        input.wishlist_deadline,
        input.welcome_message,
        input.cover_image,
        input.visibility,
        now,
      ]
    );
    return mapEvent(rows[0]);
  }

  async getEventBySlug(slug: string): Promise<EventRecord | null> {
    const db = await ensureSchema();
    const { rows } = await db.query(`SELECT * FROM events WHERE slug = $1 LIMIT 1`, [slug]);
    return rows[0] ? mapEvent(rows[0]) : null;
  }

  async getEventById(id: string): Promise<EventRecord | null> {
    const db = await ensureSchema();
    const { rows } = await db.query(`SELECT * FROM events WHERE id = $1 LIMIT 1`, [id]);
    return rows[0] ? mapEvent(rows[0]) : null;
  }

  async listPublicEvents(limit = 12): Promise<EventRecord[]> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM events WHERE visibility = 'public' AND status IN ('open', 'closed') ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return rows.map(mapEvent);
  }

  async updateEvent(eventId: string, patch: Partial<EventRecord>): Promise<EventRecord> {
    const db = await ensureSchema();
    const entries = Object.entries(patch).filter(([, v]) => v !== undefined);
    if (entries.length === 0) {
      const existing = await this.getEventById(eventId);
      if (!existing) throw new Error("Event not found");
      return existing;
    }

    const sets = entries.map(([col], i) => `${col} = $${i + 2}`);
    sets.push(`updated_at = NOW()`);
    const values = entries.map(([, val]) => val);

    const { rows } = await db.query(
      `UPDATE events SET ${sets.join(", ")} WHERE id = $1 RETURNING *`,
      [eventId, ...values]
    );
    if (!rows[0]) throw new Error("Event not found");
    return mapEvent(rows[0]);
  }

  async deleteEvent(eventId: string): Promise<void> {
    const db = await ensureSchema();
    await db.query(`DELETE FROM events WHERE id = $1`, [eventId]);
  }

  async addParticipant(input: {
    event_id: string;
    display_name: string;
    avatar: string;
    participant_token_hash: string;
  }): Promise<ParticipantRecord> {
    const db = await ensureSchema();
    const trimmed = input.display_name.trim();
    const { rows: dup } = await db.query(
      `SELECT id FROM participants WHERE event_id = $1 AND status = 'active' AND LOWER(display_name) = LOWER($2) LIMIT 1`,
      [input.event_id, trimmed]
    );
    if (dup.length > 0) {
      throw new DuplicateNameError(
        `The name "${trimmed}" is already in this event. Please add a last initial or nickname to keep everyone distinct.`
      );
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const { rows } = await db.query(
      `INSERT INTO participants (
        id, event_id, display_name, avatar, participant_token_hash,
        wishlist_completed, joined_at, last_active_at, status
      ) VALUES ($1,$2,$3,$4,$5,FALSE,$6,$6,'active') RETURNING *`,
      [id, input.event_id, trimmed, input.avatar, input.participant_token_hash, now]
    );
    return mapParticipant(rows[0]);
  }

  async listParticipants(eventId: string, includeRemoved = false): Promise<ParticipantRecord[]> {
    const db = await ensureSchema();
    const sql = includeRemoved
      ? `SELECT * FROM participants WHERE event_id = $1 ORDER BY joined_at ASC`
      : `SELECT * FROM participants WHERE event_id = $1 AND status = 'active' ORDER BY joined_at ASC`;
    const { rows } = await db.query(sql, [eventId]);
    return rows.map(mapParticipant);
  }

  async getParticipantById(
    eventId: string,
    participantId: string
  ): Promise<ParticipantRecord | null> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM participants WHERE event_id = $1 AND id = $2 LIMIT 1`,
      [eventId, participantId]
    );
    return rows[0] ? mapParticipant(rows[0]) : null;
  }

  async getParticipantByTokenHash(
    eventId: string,
    tokenHash: string
  ): Promise<ParticipantRecord | null> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM participants WHERE event_id = $1 AND participant_token_hash = $2 AND status = 'active' LIMIT 1`,
      [eventId, tokenHash]
    );
    return rows[0] ? mapParticipant(rows[0]) : null;
  }

  async updateParticipant(
    eventId: string,
    participantId: string,
    patch: Partial<ParticipantRecord>
  ): Promise<ParticipantRecord> {
    const db = await ensureSchema();
    const entries = Object.entries(patch).filter(([, v]) => v !== undefined);
    if (entries.length === 0) {
      const existing = await this.getParticipantById(eventId, participantId);
      if (!existing) throw new Error("Participant not found");
      return existing;
    }

    const sets = entries.map(([col], i) => `${col} = $${i + 3}`);
    const values = entries.map(([, val]) => val);
    const { rows } = await db.query(
      `UPDATE participants SET ${sets.join(", ")} WHERE event_id = $1 AND id = $2 RETURNING *`,
      [eventId, participantId, ...values]
    );
    if (!rows[0]) throw new Error("Participant not found");
    return mapParticipant(rows[0]);
  }

  async removeParticipant(eventId: string, participantId: string): Promise<void> {
    const db = await ensureSchema();
    await db.query(
      `UPDATE participants SET status = 'removed' WHERE event_id = $1 AND id = $2`,
      [eventId, participantId]
    );
  }

  async listWishesForEvent(eventId: string): Promise<WishlistItemRecord[]> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM wishlist_items WHERE event_id = $1 ORDER BY position ASC, created_at ASC`,
      [eventId]
    );
    return rows.map(mapWish);
  }

  async listWishesForParticipant(
    eventId: string,
    participantId: string
  ): Promise<WishlistItemRecord[]> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM wishlist_items WHERE event_id = $1 AND participant_id = $2 ORDER BY position ASC, created_at ASC`,
      [eventId, participantId]
    );
    return rows.map(mapWish);
  }

  async getWishById(eventId: string, wishId: string): Promise<WishlistItemRecord | null> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM wishlist_items WHERE event_id = $1 AND id = $2 LIMIT 1`,
      [eventId, wishId]
    );
    return rows[0] ? mapWish(rows[0]) : null;
  }

  async createWish(input: CreateWishInput): Promise<WishlistItemRecord> {
    const db = await ensureSchema();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const { rows } = await db.query(
      `INSERT INTO wishlist_items (
        id, event_id, participant_id, title, description,
        image_url, product_url, category, estimated_price, priority,
        position, is_flagged, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,FALSE,$12,$12) RETURNING *`,
      [
        id,
        input.event_id,
        input.participant_id,
        input.title,
        input.description,
        input.image_url,
        input.product_url,
        input.category,
        input.estimated_price,
        input.priority,
        input.position,
        now,
      ]
    );
    return mapWish(rows[0]);
  }

  async updateWish(
    eventId: string,
    wishId: string,
    patch: Partial<WishlistItemRecord>
  ): Promise<WishlistItemRecord> {
    const db = await ensureSchema();
    const entries = Object.entries(patch).filter(([, v]) => v !== undefined);
    if (entries.length === 0) {
      const existing = await this.getWishById(eventId, wishId);
      if (!existing) throw new Error("Wishlist item not found");
      return existing;
    }

    const sets = entries.map(([col], i) => `${col} = $${i + 3}`);
    sets.push(`updated_at = NOW()`);
    const values = entries.map(([, val]) => val);

    const { rows } = await db.query(
      `UPDATE wishlist_items SET ${sets.join(", ")} WHERE event_id = $1 AND id = $2 RETURNING *`,
      [eventId, wishId, ...values]
    );
    if (!rows[0]) throw new Error("Wishlist item not found");
    return mapWish(rows[0]);
  }

  async deleteWish(eventId: string, wishId: string): Promise<void> {
    const db = await ensureSchema();
    await db.query(`DELETE FROM wishlist_items WHERE event_id = $1 AND id = $2`, [
      eventId,
      wishId,
    ]);
  }

  async reorderWishes(
    eventId: string,
    participantId: string,
    orderedIds: string[]
  ): Promise<void> {
    const db = await ensureSchema();
    await Promise.all(
      orderedIds.map((wishId, idx) =>
        db.query(
          `UPDATE wishlist_items SET position = $1, updated_at = NOW() WHERE event_id = $2 AND participant_id = $3 AND id = $4`,
          [idx, eventId, participantId, wishId]
        )
      )
    );
  }

  async listExclusions(eventId: string): Promise<EventExclusionRecord[]> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM event_exclusions WHERE event_id = $1`,
      [eventId]
    );
    return rows.map((r) => ({
      id: String(r.id),
      event_id: String(r.event_id),
      participant_id: String(r.participant_id),
      excluded_participant_id: String(r.excluded_participant_id),
      created_at: toIso(r.created_at),
    }));
  }

  async addExclusion(
    eventId: string,
    participantId: string,
    excludedParticipantId: string
  ): Promise<EventExclusionRecord> {
    const db = await ensureSchema();
    const id = crypto.randomUUID();
    const { rows } = await db.query(
      `INSERT INTO event_exclusions (id, event_id, participant_id, excluded_participant_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (event_id, participant_id, excluded_participant_id)
       DO UPDATE SET participant_id = EXCLUDED.participant_id
       RETURNING *`,
      [id, eventId, participantId, excludedParticipantId]
    );
    return {
      id: String(rows[0].id),
      event_id: String(rows[0].event_id),
      participant_id: String(rows[0].participant_id),
      excluded_participant_id: String(rows[0].excluded_participant_id),
      created_at: toIso(rows[0].created_at),
    };
  }

  async removeExclusion(eventId: string, exclusionId: string): Promise<void> {
    const db = await ensureSchema();
    await db.query(`DELETE FROM event_exclusions WHERE event_id = $1 AND id = $2`, [
      eventId,
      exclusionId,
    ]);
  }

  async createDrawAndAssignments(
    eventId: string,
    assignments: AssignmentPair[]
  ): Promise<{ draw: SantaDrawRecord; assignments: SantaAssignmentRecord[] }> {
    const db = await ensureSchema();
    const drawId = crypto.randomUUID();
    const now = new Date().toISOString();

    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const { rows: drawRows } = await client.query(
        `INSERT INTO santa_draws (id, event_id, status, completed_at, algorithm_version, created_at)
         VALUES ($1, $2, 'completed', $3, 'csprng-derangement-v1', $3) RETURNING *`,
        [drawId, eventId, now]
      );

      await client.query(`DELETE FROM santa_assignments WHERE event_id = $1`, [eventId]);

      const savedAssignments: SantaAssignmentRecord[] = [];
      for (const pair of assignments) {
        const assignId = crypto.randomUUID();
        const { rows: aRows } = await client.query(
          `INSERT INTO santa_assignments (id, event_id, giver_participant_id, receiver_participant_id, draw_id, created_at)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
          [assignId, eventId, pair.giver_participant_id, pair.receiver_participant_id, drawId, now]
        );
        savedAssignments.push({
          id: String(aRows[0].id),
          event_id: String(aRows[0].event_id),
          giver_participant_id: String(aRows[0].giver_participant_id),
          receiver_participant_id: String(aRows[0].receiver_participant_id),
          draw_id: String(aRows[0].draw_id),
          created_at: toIso(aRows[0].created_at),
        });
      }

      await client.query(
        `UPDATE events SET draw_status = 'completed', draw_completed_at = $2, updated_at = $2 WHERE id = $1`,
        [eventId, now]
      );
      await client.query("COMMIT");

      return {
        draw: {
          id: String(drawRows[0].id),
          event_id: String(drawRows[0].event_id),
          status: drawRows[0].status as SantaDrawRecord["status"],
          completed_at: toIso(drawRows[0].completed_at),
          algorithm_version: String(drawRows[0].algorithm_version),
          created_at: toIso(drawRows[0].created_at),
        },
        assignments: savedAssignments,
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async resetDraw(eventId: string): Promise<void> {
    const db = await ensureSchema();
    await db.query(`DELETE FROM santa_assignments WHERE event_id = $1`, [eventId]);
    await db.query(
      `UPDATE santa_draws SET status = 'reset' WHERE event_id = $1 AND status = 'completed'`,
      [eventId]
    );
    await db.query(
      `UPDATE events SET draw_status = 'pending', draw_completed_at = NULL, updated_at = NOW() WHERE id = $1`,
      [eventId]
    );
  }

  async getAssignmentForGiver(
    eventId: string,
    giverParticipantId: string
  ): Promise<SantaAssignmentRecord | null> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM santa_assignments WHERE event_id = $1 AND giver_participant_id = $2 LIMIT 1`,
      [eventId, giverParticipantId]
    );
    if (!rows[0]) return null;
    return {
      id: String(rows[0].id),
      event_id: String(rows[0].event_id),
      giver_participant_id: String(rows[0].giver_participant_id),
      receiver_participant_id: String(rows[0].receiver_participant_id),
      draw_id: String(rows[0].draw_id),
      created_at: toIso(rows[0].created_at),
    };
  }

  async getAssignmentForReceiver(
    eventId: string,
    receiverParticipantId: string
  ): Promise<SantaAssignmentRecord | null> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM santa_assignments WHERE event_id = $1 AND receiver_participant_id = $2 LIMIT 1`,
      [eventId, receiverParticipantId]
    );
    if (!rows[0]) return null;
    return {
      id: String(rows[0].id),
      event_id: String(rows[0].event_id),
      giver_participant_id: String(rows[0].giver_participant_id),
      receiver_participant_id: String(rows[0].receiver_participant_id),
      draw_id: String(rows[0].draw_id),
      created_at: toIso(rows[0].created_at),
    };
  }

  async listDraws(eventId: string): Promise<SantaDrawRecord[]> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM santa_draws WHERE event_id = $1 ORDER BY created_at DESC`,
      [eventId]
    );
    return rows.map((r) => ({
      id: String(r.id),
      event_id: String(r.event_id),
      status: r.status as SantaDrawRecord["status"],
      completed_at: toIso(r.completed_at),
      algorithm_version: String(r.algorithm_version),
      created_at: toIso(r.created_at),
    }));
  }

  async logActivity(input: {
    event_id: string;
    participant_id?: string | null;
    activity_type: EventActivityRecord["activity_type"];
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    const db = await ensureSchema();
    await db.query(
      `INSERT INTO event_activity (id, event_id, participant_id, activity_type, metadata) VALUES ($1,$2,$3,$4,$5)`,
      [
        crypto.randomUUID(),
        input.event_id,
        input.participant_id ?? null,
        input.activity_type,
        JSON.stringify(input.metadata ?? {}),
      ]
    );
  }

  async listActivity(eventId: string, limit = 30): Promise<EventActivityRecord[]> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM event_activity WHERE event_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [eventId, limit]
    );
    return rows.map((r) => ({
      id: String(r.id),
      event_id: String(r.event_id),
      participant_id: r.participant_id ? String(r.participant_id) : null,
      activity_type: r.activity_type as EventActivityRecord["activity_type"],
      metadata: (r.metadata ?? {}) as Record<string, unknown>,
      created_at: toIso(r.created_at),
    }));
  }

  async logModeration(input: {
    event_id: string;
    admin_action: string;
    target_id: string;
    reason?: string;
  }): Promise<void> {
    const db = await ensureSchema();
    await db.query(
      `INSERT INTO moderation_logs (id, event_id, admin_action, target_id, reason) VALUES ($1,$2,$3,$4,$5)`,
      [
        crypto.randomUUID(),
        input.event_id,
        input.admin_action,
        input.target_id,
        input.reason ?? "",
      ]
    );
  }

  async listModerationLogs(eventId: string, limit = 50): Promise<ModerationLogRecord[]> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM moderation_logs WHERE event_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [eventId, limit]
    );
    return rows.map((r) => ({
      id: String(r.id),
      event_id: String(r.event_id),
      admin_action: String(r.admin_action),
      target_id: String(r.target_id),
      reason: String(r.reason ?? ""),
      created_at: toIso(r.created_at),
    }));
  }

  async getSettings(eventId: string): Promise<EventSettingRecord[]> {
    const db = await ensureSchema();
    const { rows } = await db.query(
      `SELECT * FROM event_settings WHERE event_id = $1`,
      [eventId]
    );
    return rows.map((r) => ({
      id: String(r.id),
      event_id: String(r.event_id),
      setting_key: String(r.setting_key),
      setting_value: (r.setting_value ?? {}) as Record<string, unknown>,
      updated_at: toIso(r.updated_at),
    }));
  }

  async upsertSetting(
    eventId: string,
    key: string,
    value: Record<string, unknown>
  ): Promise<EventSettingRecord> {
    const db = await ensureSchema();
    const id = crypto.randomUUID();
    const { rows } = await db.query(
      `INSERT INTO event_settings (id, event_id, setting_key, setting_value, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (event_id, setting_key)
       DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()
       RETURNING *`,
      [id, eventId, key, JSON.stringify(value)]
    );
    return {
      id: String(rows[0].id),
      event_id: String(rows[0].event_id),
      setting_key: String(rows[0].setting_key),
      setting_value: (rows[0].setting_value ?? {}) as Record<string, unknown>,
      updated_at: toIso(rows[0].updated_at),
    };
  }

  async uploadGiftImage(params: {
    eventId: string;
    fileName: string;
    contentType: string;
    buffer: Buffer;
  }): Promise<string> {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const ext =
        params.fileName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
      const blob = await put(
        `gift-images/${params.eventId}/${crypto.randomUUID()}.${ext}`,
        params.buffer,
        {
          access: "public",
          contentType: params.contentType,
        }
      );
      return blob.url;
    }

    // Free-tier fallback when Vercel Blob isn't attached: store safe inline image data URL
    if (params.buffer.byteLength > 1_000_000) {
      throw new Error(
        "Image exceeds 1 MB inline limit. Attach Vercel Blob (BLOB_READ_WRITE_TOKEN) or choose a smaller photo."
      );
    }
    return `data:${params.contentType};base64,${params.buffer.toString("base64")}`;
  }
}
