import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  getParticipantSession,
  handleApiException,
  toPublicParticipant,
} from "@/lib/auth/session";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const participant = await getParticipantSession(event, request);
    if (!participant) {
      return NextResponse.json({ participant: null, wishes: [] });
    }

    const wishes = await repo.listWishesForParticipant(event.id, participant.id);
    await repo.updateParticipant(event.id, participant.id, {
      last_active_at: new Date().toISOString(),
    });

    return NextResponse.json({
      participant: toPublicParticipant(participant),
      wishes,
    });
  } catch (err) {
    return handleApiException(err);
  }
}
