import React from "react";
import { ensureDefaultEvent } from "@/lib/single-event";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { HostConsoleClient } from "@/components/admin/HostConsoleClient";

export const dynamic = "force-dynamic";

export default async function HostPage() {
  const event = await ensureDefaultEvent();
  const repo = getRepository();

  const [participant, isAdmin] = await Promise.all([
    getParticipantSession(event),
    isAdminSession(event),
  ]);

  const [participants, wishes, exclusions] = isAdmin
    ? await Promise.all([
        repo.listParticipants(event.id),
        repo.listWishesForEvent(event.id),
        repo.listExclusions(event.id),
      ])
    : [[], [], []];

  return (
    <HostConsoleClient
      event={toPublicEvent(event)}
      participant={participant ? toPublicParticipant(participant) : null}
      isAdmin={isAdmin}
      initialParticipants={participants.map(toPublicParticipant)}
      initialWishes={wishes}
      initialExclusions={exclusions}
    />
  );
}
