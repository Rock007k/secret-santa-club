import { NextResponse } from "next/server";
import { DuplicateNameError, getRepository } from "@/lib/db";
import {
  generateSecureToken,
  hashToken,
  setParticipantSessionCookie,
} from "@/lib/auth/tokens";
import { apiError, handleApiException, toPublicParticipant } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

type RouteContext = { params: Promise<{ slug: string }> };

/**
 * Allows a participant to either select an existing name in the Secret Santa Club
 * or join with a new name in one tap without passwords.
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(ip, `checkin_${slug}`, 30, 60_000);
    if (!rate.allowed) {
      return apiError(
        `Too many check-in attempts. Retry in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const body = (await request.json()) as {
      participantId?: string;
      display_name?: string;
      avatar?: string;
    };

    // 1. Selecting an existing name from the list
    if (body.participantId) {
      const existing = await repo.getParticipantById(event.id, body.participantId);
      if (!existing || existing.status !== "active") {
        return apiError("Participant not found", 404);
      }

      const freshToken = generateSecureToken();
      const updated = await repo.updateParticipant(event.id, existing.id, {
        participant_token_hash: hashToken(freshToken),
        last_active_at: new Date().toISOString(),
      });
      await setParticipantSessionCookie(event.id, freshToken);
      return NextResponse.json({ participant: toPublicParticipant(updated) });
    }

    // 2. Entering a name (match existing case-insensitively, or create new if event open)
    const displayName = body.display_name?.trim();
    if (!displayName || displayName.length > 80) {
      return apiError("Please enter a valid name (1-80 characters).", 400);
    }

    const activeParticipants = await repo.listParticipants(event.id);
    const matched = activeParticipants.find(
      (p) => p.display_name.trim().toLowerCase() === displayName.toLowerCase()
    );

    if (matched) {
      const freshToken = generateSecureToken();
      const updated = await repo.updateParticipant(event.id, matched.id, {
        participant_token_hash: hashToken(freshToken),
        last_active_at: new Date().toISOString(),
      });
      await setParticipantSessionCookie(event.id, freshToken);
      return NextResponse.json({ participant: toPublicParticipant(updated) });
    }

    if (event.status !== "open") {
      return apiError("This celebration is currently closed to new guests.", 403);
    }

    const rawToken = generateSecureToken();
    try {
      const created = await repo.addParticipant({
        event_id: event.id,
        display_name: displayName,
        avatar: body.avatar?.trim() || "🎄",
        participant_token_hash: hashToken(rawToken),
      });

      await repo.logActivity({
        event_id: event.id,
        participant_id: created.id,
        activity_type: "participant_joined",
        metadata: { displayName: created.display_name, avatar: created.avatar },
      });

      await setParticipantSessionCookie(event.id, rawToken);
      return NextResponse.json({ participant: toPublicParticipant(created) }, { status: 201 });
    } catch (err) {
      if (err instanceof DuplicateNameError) {
        return apiError(err.message, 409);
      }
      throw err;
    }
  } catch (err) {
    return handleApiException(err);
  }
}
