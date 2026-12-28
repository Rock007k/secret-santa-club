import { getRepository } from "@/lib/db";
import { hashToken } from "@/lib/auth/tokens";
import type { EventRecord } from "@/types";

export const DEFAULT_EVENT_SLUG = process.env.EVENT_SLUG || "friends-christmas-2026";

export function getConfiguredHostPin(): string {
  return process.env.HOST_PIN || "2512";
}

/**
 * Ensures the single ready-to-use Christmas event exists in the database.
 * Automatically creates it on first visit so friends can join immediately without setup screens.
 */
export async function ensureDefaultEvent(): Promise<EventRecord> {
  const repo = getRepository();
  const existing = await repo.getEventBySlug(DEFAULT_EVENT_SLUG);
  if (existing) {
    return existing;
  }

  const hostPin = getConfiguredHostPin();
  return repo.createEvent({
    name: "Friends Secret Santa 2026",
    slug: DEFAULT_EVENT_SLUG,
    description: "Our annual Christmas gift exchange — add your wishes, explore the Wish Cloud, and unwrap your Secret Santa match!",
    admin_name: "Host",
    admin_token_hash: hashToken(hostPin),
    event_date: "2026-12-16T10:30:00.000Z",
    exchange_date: "2026-12-16T10:30:00.000Z",
    timezone: "Asia/Kolkata",
    currency: "INR",
    minimum_budget: 500,
    maximum_budget: 1000,
    wishlist_deadline: null,
    welcome_message:
      "Ho Ho Ho! Welcome to our Christmas Secret Santa. Add a few gift ideas you'd love, explore everyone's wishes, and let's spread some holiday magic!",
    cover_image: null,
    visibility: "public",
  });
}
