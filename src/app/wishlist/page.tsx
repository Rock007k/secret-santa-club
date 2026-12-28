import React from "react";
import { ensureDefaultEvent } from "@/lib/single-event";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { PersonalWishlistClient } from "@/components/wishlist/PersonalWishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const event = await ensureDefaultEvent();
  const repo = getRepository();

  const [participant, isAdmin] = await Promise.all([
    getParticipantSession(event),
    isAdminSession(event),
  ]);

  const initialWishes = participant
    ? await repo.listWishesForParticipant(event.id, participant.id)
    : [];

  return (
    <PersonalWishlistClient
      event={toPublicEvent(event)}
      participant={participant ? toPublicParticipant(participant) : null}
      isAdmin={isAdmin}
      initialWishes={initialWishes}
    />
  );
}
