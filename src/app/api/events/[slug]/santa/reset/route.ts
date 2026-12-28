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

    const body = (await request.json().catch(() => ({}))) as { confirm?: boolean };
    if (!body.confirm) {
      return apiError("Confirmation is required to reset the Secret Santa draw.", 400);
    }

    await repo.resetDraw(event.id);
    await repo.updateEvent(event.id, { reveal_at: null });

    await repo.logModeration({
      event_id: event.id,
      admin_action: "santa_draw_reset",
      target_id: event.id,
      reason: "Admin reset the Secret Santa draw",
    });

    await repo.logActivity({
      event_id: event.id,
      activity_type: "draw_reset",
      metadata: {},
    });

    return NextResponse.json({ drawStatus: "pending" });
  } catch (err) {
    return handleApiException(err);
  }
}
