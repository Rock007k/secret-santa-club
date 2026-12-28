import React, { Suspense } from "react";
import { ensureDefaultEvent } from "@/lib/single-event";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { FriendsHomeClient } from "@/components/events/FriendsHomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const event = await ensureDefaultEvent();
  const repo = getRepository();

  const [participants, wishes, currentParticipant] = await Promise.all([
    repo.listParticipants(event.id),
    repo.listWishesForEvent(event.id),
    getParticipantSession(event),
  ]);

  const initialMyWishes = currentParticipant
    ? wishes.filter((w) => w.participant_id === currentParticipant.id)
    : [];

  return (
    <Suspense fallback={<div className="min-h-screen bg-christmas-night" />}>
      <FriendsHomeClient
        event={toPublicEvent(event)}
        participants={participants.map(toPublicParticipant)}
        totalWishCount={wishes.length}
        currentParticipant={currentParticipant ? toPublicParticipant(currentParticipant) : null}
        initialMyWishes={initialMyWishes}
      />
    </Suspense>
  );
}
