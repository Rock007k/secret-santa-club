import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { JoinEventClient } from "@/components/events/JoinEventClient";

export const dynamic = "force-dynamic";

export default async function JoinEventPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const repo = getRepository();
  const event = await repo.getEventBySlug(eventSlug);
  if (!event) notFound();

  const existing = await getParticipantSession(event);

  return (
    <Suspense fallback={<div className="min-h-screen bg-christmas-night" />}>
      <JoinEventClient
        event={toPublicEvent(event)}
        existingParticipant={existing ? toPublicParticipant(existing) : null}
      />
    </Suspense>
  );
}
