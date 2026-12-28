import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { apiError, handleApiException, isAdminSession } from "@/lib/auth/session";

type RouteContext = { params: Promise<{ slug: string }> };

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

    if (event.draw_status !== "completed" && event.draw_status !== "revealed") {
      return apiError("Run the Secret Santa draw before revealing identities.", 400);
    }

    const now = new Date().toISOString();
    await repo.updateEvent(event.id, {
      draw_status: "revealed",
      reveal_at: now,
    });

    await repo.logModeration({
      event_id: event.id,
      admin_action: "santa_identities_revealed",
      target_id: event.id,
      reason: "Admin revealed Secret Santa identities",
    });

    await repo.logActivity({
      event_id: event.id,
      activity_type: "draw_revealed",
      metadata: { revealedAt: now },
    });

    return NextResponse.json({ drawStatus: "revealed", revealAt: now });
  } catch (err) {
    return handleApiException(err);
  }
}
