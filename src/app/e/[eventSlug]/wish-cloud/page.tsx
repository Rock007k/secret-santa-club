import React from "react";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/db";
import { toPublicEvent, toPublicParticipant } from "@/lib/auth/session";
import { WishCloudExperience } from "@/components/wish-cloud/WishCloudExperience";
import type { WishlistItemWithOwner } from "@/types";

export const dynamic = "force-dynamic";

export default async function WishCloudPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const repo = getRepository();
  const event = await repo.getEventBySlug(eventSlug);
  if (!event) notFound();

  const [participants, wishes] = await Promise.all([
    repo.listParticipants(event.id),
    repo.listWishesForEvent(event.id),
  ]);

  const participantMap = new Map(participants.map((p) => [p.id, toPublicParticipant(p)]));
  const enrichedWishes: WishlistItemWithOwner[] = [];
  for (const w of wishes) {
    const owner = participantMap.get(w.participant_id);
    if (owner) {
      enrichedWishes.push({ ...w, participant: owner });
    }
  }

  return <WishCloudExperience event={toPublicEvent(event)} wishes={enrichedWishes} />;
}
