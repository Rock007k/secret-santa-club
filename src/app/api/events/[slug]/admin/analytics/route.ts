import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  computeAnalytics,
  handleApiException,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const authorized = await isAdminSession(event, request);
    if (!authorized) {
      return apiError("Unauthorized: Admin access required", 403);
    }

    const [participants, wishes, draws, exclusions, moderationLogs] = await Promise.all([
      repo.listParticipants(event.id),
      repo.listWishesForEvent(event.id),
      repo.listDraws(event.id),
      repo.listExclusions(event.id),
      repo.listModerationLogs(event.id, 40),
    ]);

    const analytics = computeAnalytics(participants, wishes);

    return NextResponse.json({
      event: toPublicEvent(event),
      analytics,
      participants: participants.map(toPublicParticipant),
      draws,
      exclusions,
      moderationLogs,
    });
  } catch (err) {
    return handleApiException(err);
  }
}
