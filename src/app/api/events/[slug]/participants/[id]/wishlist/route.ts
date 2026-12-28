import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  handleApiException,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";

type RouteContext = { params: Promise<{ slug: string; id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { slug, id } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const participant = await repo.getParticipantById(event.id, id);
    if (!participant || participant.status !== "active") {
      return apiError("Participant not found", 404);
    }

    const wishes = await repo.listWishesForParticipant(event.id, participant.id);
    return NextResponse.json({
      event: toPublicEvent(event),
      participant: toPublicParticipant(participant),
      wishes,
    });
  } catch (err) {
    return handleApiException(err);
  }
}
