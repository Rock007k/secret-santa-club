import { NextResponse } from "next/server";
import { DuplicateNameError, getRepository } from "@/lib/db";
import { joinEventSchema } from "@/lib/validations/schemas";
import {
  generateSecureToken,
  hashToken,
  setParticipantSessionCookie,
} from "@/lib/auth/tokens";
import { apiError, handleApiException, toPublicParticipant } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { buildAbsoluteUrl } from "@/lib/utils";

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(ip, `join_${slug}`, 15, 60_000);
    if (!rate.allowed) {
      return apiError(
        `Too many join attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    if (event.status !== "open") {
      return apiError(
        event.status === "closed" || event.status === "completed"
          ? "This Christmas celebration is currently closed to new participants."
          : "This event is not yet open for joining.",
        403
      );
    }

    const body = await request.json();
    const parsed = joinEventSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid join request", 400);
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
        return apiError(err.message, 409, { code: "DUPLICATE_NAME" });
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
      },
    });

    // If draw already ran, flag for admin review/redraw without silently breaking existing pairs
    if (event.draw_status === "completed" || event.draw_status === "revealed") {
      await repo.updateEvent(event.id, { draw_status: "needs_redraw" });
    }

    await setParticipantSessionCookie(event.id, rawToken);

    const recoveryUrl = buildAbsoluteUrl(
      `/e/${event.slug}/join?recover=${encodeURIComponent(rawToken)}`
    );

    return NextResponse.json(
      {
        participant: toPublicParticipant(participant),
        recoveryUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiException(err);
  }
}
