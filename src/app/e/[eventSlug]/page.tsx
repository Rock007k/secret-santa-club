import React from "react";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { EventWelcomeClient } from "@/components/events/EventWelcomeClient";

export const dynamic = "force-dynamic";

export default async function EventPage({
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

  return (
    <EventWelcomeClient
      event={toPublicEvent(event)}
      participantCount={participants.length}
      wishCount={wishes.length}
      currentParticipant={currentParticipant ? toPublicParticipant(currentParticipant) : null}
      isAdmin={isAdmin}
    />
  );
}
