import { NextResponse } from "next/server";
import { DuplicateNameError, getRepository } from "@/lib/db";
import {
  apiError,
  handleApiException,
  isAdminSession,
  toPublicParticipant,
} from "@/lib/auth/session";
import { adminAddParticipantSchema } from "@/lib/validations/schemas";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { buildAbsoluteUrl } from "@/lib/utils";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const [participants, wishes] = await Promise.all([
      repo.listParticipants(event.id),
      repo.listWishesForEvent(event.id),
    ]);

    const wishCountMap = new Map<string, number>();
    for (const wish of wishes) {
      wishCountMap.set(wish.participant_id, (wishCountMap.get(wish.participant_id) ?? 0) + 1);
    }

    return NextResponse.json({
      participants: participants.map((p) => ({
        ...toPublicParticipant(p),
        wishCount: wishCountMap.get(p.id) ?? 0,
      })),
    });
  } catch (err) {
    return handleApiException(err);
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const authorized = await isAdminSession(event, request);
    if (!authorized) {
      return apiError("Unauthorized: Admin access required", 403);
    }

    const body = await request.json();
    const parsed = adminAddParticipantSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid participant input", 400);
    }

    const rawToken = generateSecureToken();
    const tokenHash = hashToken(rawToken);

    let participant;
    try {
      participant = await repo.addParticipant({
        event_id: event.id,
        display_name: parsed.data.display_name,
        avatar: parsed.data.avatar,
        participant_token_hash: tokenHash,
      });
    } catch (err) {
      if (err instanceof DuplicateNameError) {
        return apiError(err.message, 409);
      }
      throw err;
    }

    await repo.logActivity({
      event_id: event.id,
      participant_id: participant.id,
      activity_type: "participant_joined",
      metadata: {
        displayName: participant.display_name,
        avatar: participant.avatar,
        addedByAdmin: true,
      },
    });

    if (event.draw_status === "completed" || event.draw_status === "revealed") {
      await repo.updateEvent(event.id, { draw_status: "needs_redraw" });
    }

    const continuationUrl = buildAbsoluteUrl(
      `/e/${event.slug}/join?recover=${encodeURIComponent(rawToken)}`
    );

    return NextResponse.json(
      {
        participant: toPublicParticipant(participant),
        continuationUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiException(err);
  }
}
