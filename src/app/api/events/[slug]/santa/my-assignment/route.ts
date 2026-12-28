import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  getParticipantSession,
  handleApiException,
  toPublicParticipant,
} from "@/lib/auth/session";
import type { MySantaAssignmentView } from "@/types";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const participant = await getParticipantSession(event, request);
    if (!participant) {
      return apiError("Please join the event to view your Secret Santa assignment.", 401);
    }

    const myAssignment = await repo.getAssignmentForGiver(event.id, participant.id);

    if (!myAssignment) {
      const payload: MySantaAssignmentView = {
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
      return NextResponse.json(payload);
    }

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
        if (santaRecord) {
          revealedSanta = toPublicParticipant(santaRecord);
        }
      }
    }

    const payload: MySantaAssignmentView = {
      drawStatus: isRevealed ? "revealed" : event.draw_status,
      revealAt: event.reveal_at,
      assigned: Boolean(recipient),
      recipient: recipient ? toPublicParticipant(recipient) : null,
      recipientWishes,
      revealedSanta,
      budget: {
        currency: event.currency,
        min: event.minimum_budget,
        max: event.maximum_budget,
      },
      exchangeDate: event.exchange_date,
      timezone: event.timezone,
    };

    return NextResponse.json(payload);
  } catch (err) {
    return handleApiException(err);
  }
}
