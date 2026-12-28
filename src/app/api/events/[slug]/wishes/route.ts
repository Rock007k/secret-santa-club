import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  getParticipantSession,
  handleApiException,
  toPublicParticipant,
} from "@/lib/auth/session";
import { createWishSchema, reorderWishesSchema } from "@/lib/validations/schemas";
import type { WishlistItemWithOwner } from "@/types";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const url = new URL(request.url);
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const category = (url.searchParams.get("category") || "").trim();
    const participantId = (url.searchParams.get("participantId") || "").trim();

    const [participants, wishes, activity] = await Promise.all([
      repo.listParticipants(event.id),
      repo.listWishesForEvent(event.id),
      repo.listActivity(event.id, 25),
    ]);

    const participantMap = new Map(participants.map((p) => [p.id, toPublicParticipant(p)]));

    let enriched: WishlistItemWithOwner[] = [];
    for (const wish of wishes) {
      const owner = participantMap.get(wish.participant_id);
      if (!owner) continue;
      if (participantId && wish.participant_id !== participantId) continue;
      if (category && category !== "All" && wish.category !== category) continue;
      if (q) {
        const hay = `${wish.title} ${wish.description} ${wish.category} ${owner.display_name}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      enriched.push({
        ...wish,
        participant: owner,
      });
    }

    // Filter activity so private draw details are never exposed
    const safeActivity = activity.filter(
      (a) => a.activity_type !== "moderation_action"
    );

    return NextResponse.json({
      wishes: enriched,
      activity: safeActivity,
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

    if (event.status === "completed") {
      return apiError("This event has completed and wishlists are now locked.", 403);
    }

    const participant = await getParticipantSession(event, request);
    if (!participant) {
      return apiError("Please join the event first to add items to your wishlist.", 401);
    }

    if (event.wishlist_deadline && Date.now() > new Date(event.wishlist_deadline).getTime()) {
      return apiError("The wishlist submission deadline has passed.", 403);
    }

    const body = await request.json();
    const parsed = createWishSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid wishlist item", 400);
    }

    const existingWishes = await repo.listWishesForParticipant(event.id, participant.id);
    const isFirstWish = existingWishes.length === 0;

    const wish = await repo.createWish({
      event_id: event.id,
      participant_id: participant.id,
      title: parsed.data.title,
      description: parsed.data.description,
      image_url: parsed.data.image_url,
      product_url: parsed.data.product_url,
      category: parsed.data.category,
      estimated_price: parsed.data.estimated_price,
      priority: parsed.data.priority,
      position: existingWishes.length,
    });

    if (!participant.wishlist_completed) {
      await repo.updateParticipant(event.id, participant.id, {
        wishlist_completed: true,
        last_active_at: new Date().toISOString(),
      });
    }

    await repo.logActivity({
      event_id: event.id,
      participant_id: participant.id,
      activity_type: isFirstWish ? "wishlist_completed" : "wish_added",
      metadata: {
        displayName: participant.display_name,
        avatar: participant.avatar,
        wishTitle: wish.title,
        category: wish.category,
      },
    });

    return NextResponse.json({ wish, isFirstWish }, { status: 201 });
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

    const participant = await getParticipantSession(event, request);
    if (!participant) {
      return apiError("Unauthorized", 401);
    }

    const body = await request.json();
    const parsed = reorderWishesSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Invalid reorder payload", 400);
    }

    await repo.reorderWishes(event.id, participant.id, parsed.data.orderedIds);
    return NextResponse.json({ reordered: true });
  } catch (err) {
    return handleApiException(err);
  }
}
