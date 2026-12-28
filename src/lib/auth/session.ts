import { NextResponse } from "next/server";
import { getRepository, DatabaseNotConfiguredError } from "@/lib/db";
import {
  getAdminTokenFromCookies,
  getParticipantTokenFromCookies,
  hashToken,
  verifyTokenHash,
} from "@/lib/auth/tokens";
import type {
  EventAnalyticsSummary,
  EventRecord,
  ParticipantRecord,
  PublicEvent,
  PublicParticipant,
  WishlistItemRecord,
} from "@/types";

export function toPublicEvent(event: EventRecord): PublicEvent {
  const { admin_token_hash: _ignored, ...rest } = event;
  return rest;
}

export function toPublicParticipant(participant: ParticipantRecord): PublicParticipant {
  const { participant_token_hash: _ignored, ...rest } = participant;
  return rest;
}

export async function getEventOrNull(slug: string): Promise<EventRecord | null> {
  const repo = getRepository();
  return repo.getEventBySlug(slug);
}

export async function getParticipantSession(
  event: EventRecord,
  request?: Request
): Promise<ParticipantRecord | null> {
  const repo = getRepository();
  const cookieToken = await getParticipantTokenFromCookies(event.id);
  const headerToken = request?.headers.get("x-participant-token") ?? null;
  const rawToken = cookieToken || headerToken;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const participant = await repo.getParticipantByTokenHash(event.id, tokenHash);
  return participant;
}

export async function isAdminSession(
  event: EventRecord,
  request?: Request
): Promise<boolean> {
  const cookieToken = await getAdminTokenFromCookies(event.id);
  const headerToken = request?.headers.get("x-admin-token") ?? null;
  const rawToken = cookieToken || headerToken;
  if (!rawToken) return false;
  return verifyTokenHash(rawToken, event.admin_token_hash);
}

export function apiError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function handleApiException(err: unknown) {
  if (err instanceof DatabaseNotConfiguredError) {
    return apiError(err.message, 503, { code: "DATABASE_NOT_CONFIGURED" });
  }
  console.error("[SecretSanta API Error]", err);
  const message = err instanceof Error ? err.message : "An unexpected server error occurred";
  return apiError(message, 500);
}

export function computeAnalytics(
  participants: ParticipantRecord[],
  wishes: WishlistItemRecord[]
): EventAnalyticsSummary {
  const totalParticipants = participants.length;
  const totalWishes = wishes.length;
  const wishesByParticipant = new Map<string, number>();
  for (const w of wishes) {
    wishesByParticipant.set(w.participant_id, (wishesByParticipant.get(w.participant_id) ?? 0) + 1);
  }

  let completedWishlists = 0;
  for (const p of participants) {
    if (p.wishlist_completed || (wishesByParticipant.get(p.id) ?? 0) > 0) {
      completedWishlists += 1;
    }
  }
  const incompleteWishlists = Math.max(0, totalParticipants - completedWishlists);
  const completionRate =
    totalParticipants > 0 ? Math.round((completedWishlists / totalParticipants) * 100) : 0;

  const priced = wishes.filter(
    (w) => typeof w.estimated_price === "number" && !Number.isNaN(w.estimated_price)
  );
  const averageEstimatedPrice =
    priced.length > 0
      ? Math.round(
          (priced.reduce((sum, w) => sum + Number(w.estimated_price), 0) / priced.length) * 100
        ) / 100
      : null;

  const catCounts = new Map<string, number>();
  let mustHave = 0;
  let niceToHave = 0;
  for (const w of wishes) {
    catCounts.set(w.category, (catCounts.get(w.category) ?? 0) + 1);
    if (w.priority === "must_have") mustHave += 1;
    else niceToHave += 1;
  }

  const categoryDistribution = Array.from(catCounts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  const dayMap = new Map<string, { participants: number; wishes: number }>();
  for (const p of participants) {
    const day = p.joined_at.slice(0, 10);
    const entry = dayMap.get(day) ?? { participants: 0, wishes: 0 };
    entry.participants += 1;
    dayMap.set(day, entry);
  }
  for (const w of wishes) {
    const day = w.created_at.slice(0, 10);
    const entry = dayMap.get(day) ?? { participants: 0, wishes: 0 };
    entry.wishes += 1;
    dayMap.set(day, entry);
  }
  const participationTimeline = Array.from(dayMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, counts]) => ({ date, ...counts }));

  return {
    totalParticipants,
    totalWishes,
    completedWishlists,
    incompleteWishlists,
    completionRate,
    averageEstimatedPrice,
    categoryDistribution,
    priorityDistribution: {
      must_have: mustHave,
      nice_to_have: niceToHave,
    },
    participationTimeline,
  };
}
