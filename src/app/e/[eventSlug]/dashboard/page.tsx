import React from "react";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { EventDashboardClient } from "@/components/events/EventDashboardClient";

export const dynamic = "force-dynamic";

export default async function EventDashboardPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const repo = getRepository();
  const event = await repo.getEventBySlug(eventSlug);
  if (!event) notFound();

  const [participants, wishes, activity, currentParticipant, isAdmin] = await Promise.all([
    repo.listParticipants(event.id),
    repo.listWishesForEvent(event.id),
    repo.listActivity(event.id, 15),
    getParticipantSession(event),
    isAdminSession(event),
  ]);

  const safeActivity = activity.filter((a) => a.activity_type !== "moderation_action");

  return (
    <EventDashboardClient
      event={toPublicEvent(event)}
      currentParticipant={currentParticipant ? toPublicParticipant(currentParticipant) : null}
      isAdmin={isAdmin}
      participants={participants.map(toPublicParticipant)}
      initialWishes={wishes}
      activity={safeActivity}
    />
  );
}
