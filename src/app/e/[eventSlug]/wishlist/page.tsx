import React from "react";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { PersonalWishlistClient } from "@/components/wishlist/PersonalWishlistClient";

export const dynamic = "force-dynamic";

export default async function PersonalWishlistPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const repo = getRepository();
  const event = await repo.getEventBySlug(eventSlug);
  if (!event) notFound();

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
