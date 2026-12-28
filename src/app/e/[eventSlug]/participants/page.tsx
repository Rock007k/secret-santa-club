import React from "react";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { ParticipantDirectoryClient } from "@/components/events/ParticipantDirectoryClient";

export const dynamic = "force-dynamic";

export default async function ParticipantsPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const repo = getRepository();
  const event = await repo.getEventBySlug(eventSlug);
  if (!event) notFound();

  const [participants, wishes, currentParticipant, isAdmin] = await Promise.all([
    repo.listParticipants(event.id),
    repo.listWishesForEvent(event.id),
    getParticipantSession(event),
    isAdminSession(event),
  ]);

  const wishCountMap = new Map<string, number>();
  for (const w of wishes) {
    wishCountMap.set(w.participant_id, (wishCountMap.get(w.participant_id) ?? 0) + 1);
  }

  return (
    <ParticipantDirectoryClient
      event={toPublicEvent(event)}
      currentParticipant={currentParticipant ? toPublicParticipant(currentParticipant) : null}
      isAdmin={isAdmin}
      participants={participants.map((p) => ({
        ...toPublicParticipant(p),
        wishCount: wishCountMap.get(p.id) ?? 0,
      }))}
    />
  );
}
