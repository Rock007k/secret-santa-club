import React from "react";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { SantaExperienceClient } from "@/components/santa/SantaExperienceClient";
import type { MySantaAssignmentView } from "@/types";

export const dynamic = "force-dynamic";

export async function loadMyAssignment(
  slug: string
): Promise<{
  event: ReturnType<typeof toPublicEvent>;
  participant: ReturnType<typeof toPublicParticipant> | null;
  isAdmin: boolean;
  assignment: MySantaAssignmentView | null;
} | null> {
  const repo = getRepository();
  const event = await repo.getEventBySlug(slug);
  if (!event) return null;

  const [participant, isAdmin] = await Promise.all([
    getParticipantSession(event),
    isAdminSession(event),
  ]);

  if (!participant) {
    return {
      event: toPublicEvent(event),
      participant: null,
      isAdmin,
      assignment: null,
    };
  }

  const myAssignment = await repo.getAssignmentForGiver(event.id, participant.id);
  let assignment: MySantaAssignmentView = {
    drawStatus: event.draw_status,
    revealAt: event.reveal_at,
    assigned: false,
    recipient: null,
    recipientWishes: [],
    revealedSanta: null,
    budget: {
      currency: event.currency,
      min: event.minimum_budget,
      max: event.maximum_budget,
    },
    exchangeDate: event.exchange_date,
    timezone: event.timezone,
  };

  if (myAssignment) {
    const [recipient, recipientWishes] = await Promise.all([
      repo.getParticipantById(event.id, myAssignment.receiver_participant_id),
      repo.listWishesForParticipant(event.id, myAssignment.receiver_participant_id),
    ]);

    const isRevealed =
      event.draw_status === "revealed" ||
      (event.reveal_at !== null && Date.now() >= new Date(event.reveal_at).getTime());

    let revealedSanta = null;
    if (isRevealed) {
      const santaAssignment = await repo.getAssignmentForReceiver(event.id, participant.id);
      if (santaAssignment) {
        const santaRecord = await repo.getParticipantById(
          event.id,
          santaAssignment.giver_participant_id
        );
        if (santaRecord) revealedSanta = toPublicParticipant(santaRecord);
      }
    }

    assignment = {
      ...assignment,
      drawStatus: isRevealed ? "revealed" : event.draw_status,
      assigned: Boolean(recipient),
      recipient: recipient ? toPublicParticipant(recipient) : null,
      recipientWishes,
      revealedSanta,
    };
  }

  return {
    event: toPublicEvent(event),
    participant: toPublicParticipant(participant),
    isAdmin,
    assignment,
  };
}

export default async function SantaPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const data = await loadMyAssignment(eventSlug);
  if (!data) notFound();

  return (
    <SantaExperienceClient
      event={data.event}
      participant={data.participant}
      isAdmin={data.isAdmin}
      assignment={data.assignment}
    />
  );
}
