import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { apiError, handleApiException, isAdminSession } from "@/lib/auth/session";

type RouteContext = { params: Promise<{ slug: string; id: string }> };

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { slug, id } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const authorized = await isAdminSession(event, request);
    if (!authorized) {
      return apiError("Unauthorized: Admin access required", 403);
    }

    const participant = await repo.getParticipantById(event.id, id);
    if (!participant || participant.status === "removed") {
      return apiError("Participant not found", 404);
    }

    await repo.removeParticipant(event.id, id);

    // If a Secret Santa draw was active, reset or flag reassignment cleanly
    let drawResetTriggered = false;
    if (event.draw_status === "completed" || event.draw_status === "revealed") {
      await repo.resetDraw(event.id);
      await repo.updateEvent(event.id, { draw_status: "needs_redraw" });
      drawResetTriggered = true;
    }

    await repo.logModeration({
      event_id: event.id,
      admin_action: "participant_removed",
      target_id: id,
      reason: `Removed participant ${participant.display_name}`,
    });

    await repo.logActivity({
      event_id: event.id,
      activity_type: "participant_removed",
      metadata: { displayName: participant.display_name },
    });

    return NextResponse.json({ removed: true, drawResetTriggered });
  } catch (err) {
    return handleApiException(err);
  }
}
