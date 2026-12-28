import { notFound } from "next/navigation";
import { getRepository } from "@/lib/db";
import {
  computeAnalytics,
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";

export async function loadAdminContext(slug: string) {
  const repo = getRepository();
  const event = await repo.getEventBySlug(slug);
  if (!event) notFound();

  const [participant, isAdmin] = await Promise.all([
    getParticipantSession(event),
    isAdminSession(event),
  ]);

  const publicEvent = toPublicEvent(event);
  const publicParticipant = participant ? toPublicParticipant(participant) : null;

  if (!isAdmin) {
    return {
      event: publicEvent,
      participant: publicParticipant,
      isAdmin: false as const,
      participants: [],
      wishes: [],
      exclusions: [],
      draws: [],
      moderationLogs: [],
      analytics: computeAnalytics([], []),
    };
  }

  const [participants, wishes, exclusions, draws, moderationLogs] = await Promise.all([
    repo.listParticipants(event.id),
    repo.listWishesForEvent(event.id),
    repo.listExclusions(event.id),
    repo.listDraws(event.id),
    repo.listModerationLogs(event.id, 40),
  ]);

  return {
    event: publicEvent,
    participant: publicParticipant,
    isAdmin: true as const,
    participants: participants.map(toPublicParticipant),
    wishes,
    exclusions,
    draws,
    moderationLogs,
    analytics: computeAnalytics(participants, wishes),
  };
}
