import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  getParticipantSession,
  handleApiException,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { updateEventSchema } from "@/lib/validations/schemas";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const [participants, wishes, isAdmin, currentParticipant] = await Promise.all([
      repo.listParticipants(event.id),
      repo.listWishesForEvent(event.id),
      isAdminSession(event, request),
      getParticipantSession(event, request),
    ]);

    return NextResponse.json({
      event: toPublicEvent(event),
      stats: {
        participantCount: participants.length,
        wishCount: wishes.length,
        completedWishlists: participants.filter((p) => p.wishlist_completed).length,
      },
      session: {
        isAdmin,
        participant: currentParticipant ? toPublicParticipant(currentParticipant) : null,
      },
    });
  } catch (err) {
    return handleApiException(err);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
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
    const parsed = updateEventSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid update payload", 400);
    }

    const patch = parsed.data;
    const minBudget = patch.minimum_budget ?? event.minimum_budget;
    const maxBudget = patch.maximum_budget ?? event.maximum_budget;
    if (maxBudget < minBudget) {
      return apiError("Maximum budget cannot be lower than minimum budget", 400);
    }

    const updatePayload: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(patch)) {
      if (val !== undefined) updatePayload[key] = val;
    }
    if (patch.event_date !== undefined) {
      updatePayload.event_date = new Date(patch.event_date).toISOString();
    }
    if (patch.exchange_date !== undefined) {
      updatePayload.exchange_date = new Date(patch.exchange_date).toISOString();
    }
    if (patch.wishlist_deadline !== undefined) {
      updatePayload.wishlist_deadline =
        patch.wishlist_deadline === null ? null : new Date(patch.wishlist_deadline).toISOString();
    }
    if (patch.reveal_at !== undefined) {
      updatePayload.reveal_at =
        patch.reveal_at === null ? null : new Date(patch.reveal_at).toISOString();
    }

    const updated = await repo.updateEvent(event.id, updatePayload);

    await repo.logModeration({
      event_id: event.id,
      admin_action: "event_settings_updated",
      target_id: event.id,
      reason: "Updated event configuration",
    });

    return NextResponse.json({ event: toPublicEvent(updated) });
  } catch (err) {
    return handleApiException(err);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const authorized = await isAdminSession(event, request);
    if (!authorized) {
      return apiError("Unauthorized: Admin access required", 403);
    }

    await repo.deleteEvent(event.id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleApiException(err);
  }
}
