import React from "react";
import { ensureDefaultEvent } from "@/lib/single-event";
import { getRepository } from "@/lib/db";
import { toPublicEvent, toPublicParticipant } from "@/lib/auth/session";
import { WishCloudExperience } from "@/components/wish-cloud/WishCloudExperience";
import type { WishlistItemWithOwner } from "@/types";

export const dynamic = "force-dynamic";

export default async function WishCloudSinglePage() {
  const event = await ensureDefaultEvent();
  const repo = getRepository();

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
