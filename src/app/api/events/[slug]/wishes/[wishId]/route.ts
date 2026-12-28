import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  getParticipantSession,
  handleApiException,
  isAdminSession,
} from "@/lib/auth/session";
import { updateWishSchema } from "@/lib/validations/schemas";

type RouteContext = { params: Promise<{ slug: string; wishId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { slug, wishId } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const wish = await repo.getWishById(event.id, wishId);
    if (!wish) return apiError("Wishlist item not found", 404);

    const [participant, isAdmin] = await Promise.all([
      getParticipantSession(event, request),
      isAdminSession(event, request),
    ]);

    const isOwner = participant?.id === wish.participant_id;
    if (!isOwner && !isAdmin) {
      return apiError("You do not have permission to edit this wishlist item.", 403);
    }

    const body = await request.json();
    const parsed = updateWishSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid update payload", 400);
    }

    const { moderation_reason, is_flagged, flag_reason, ...userFields } = parsed.data;

    // Only admin can flag/unflag wishes
    const patch: Record<string, unknown> = { ...userFields };
    if (isAdmin) {
      if (is_flagged !== undefined) patch.is_flagged = is_flagged;
      if (flag_reason !== undefined) patch.flag_reason = flag_reason;
    }

    const updated = await repo.updateWish(event.id, wishId, patch);

    if (isAdmin && !isOwner) {
      await repo.logModeration({
        event_id: event.id,
        admin_action: is_flagged !== undefined ? (is_flagged ? "wish_flagged" : "wish_unflagged") : "wish_edited",
        target_id: wishId,
        reason: moderation_reason || flag_reason || `Edited wish "${wish.title}"`,
      });
    } else if (participant) {
      await repo.logActivity({
        event_id: event.id,
        participant_id: participant.id,
        activity_type: "wish_updated",
        metadata: {
          displayName: participant.display_name,
          wishTitle: updated.title,
        },
      });
    }

    return NextResponse.json({ wish: updated });
  } catch (err) {
    return handleApiException(err);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { slug, wishId } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const wish = await repo.getWishById(event.id, wishId);
    if (!wish) return apiError("Wishlist item not found", 404);

    const [participant, isAdmin] = await Promise.all([
      getParticipantSession(event, request),
      isAdminSession(event, request),
    ]);

    const isOwner = participant?.id === wish.participant_id;
    if (!isOwner && !isAdmin) {
      return apiError("You do not have permission to delete this wishlist item.", 403);
    }

    await repo.deleteWish(event.id, wishId);

    const remaining = await repo.listWishesForParticipant(event.id, wish.participant_id);
    if (remaining.length === 0) {
      await repo.updateParticipant(event.id, wish.participant_id, {
        wishlist_completed: false,
      });
    }

    if (isAdmin && !isOwner) {
      await repo.logModeration({
        event_id: event.id,
        admin_action: "wish_deleted",
        target_id: wishId,
        reason: `Deleted wish "${wish.title}"`,
      });
    } else if (participant) {
      await repo.logActivity({
        event_id: event.id,
        participant_id: participant.id,
        activity_type: "wish_deleted",
        metadata: {
          displayName: participant.display_name,
          wishTitle: wish.title,
        },
      });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleApiException(err);
  }
}
