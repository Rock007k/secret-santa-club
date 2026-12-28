import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { apiError, handleApiException, isAdminSession } from "@/lib/auth/session";
import {
  generateSecretSantaDerangement,
  ImpossibleDrawError,
  validateDerangement,
} from "@/lib/santa/derangement";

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

    if (event.draw_status === "completed" || event.draw_status === "revealed") {
      return apiError(
        "Secret Santa draw has already been completed. Reset the current draw before running a new one.",
        409
      );
    }

    const [participants, exclusions] = await Promise.all([
      repo.listParticipants(event.id),
      repo.listExclusions(event.id),
    ]);

    const participantIds = participants.map((p) => p.id);
    if (participantIds.length < 2) {
      return apiError(
        "At least 2 active participants are required to run the Secret Santa draw.",
        400
      );
    }

    let pairs;
    try {
      pairs = generateSecretSantaDerangement(participantIds, exclusions);
    } catch (err) {
      if (err instanceof ImpossibleDrawError) {
        return apiError(err.message, 422);
      }
      throw err;
    }

    const check = validateDerangement(participantIds, pairs, exclusions);
    if (!check.valid) {
      return apiError(`Draw validation failed: ${check.reason}`, 500);
    }

    // If previous draw was marked needs_redraw, clear old assignments before writing new ones
    await repo.resetDraw(event.id);
    const { draw } = await repo.createDrawAndAssignments(event.id, pairs);

    await repo.logModeration({
      event_id: event.id,
      admin_action: "santa_draw_completed",
      target_id: draw.id,
      reason: `Assigned ${pairs.length} participants`,
    });

    await repo.logActivity({
      event_id: event.id,
      activity_type: "draw_completed",
      metadata: { participantCount: pairs.length },
    });

    // Never return raw assignments mapping to any client
    return NextResponse.json({
      drawStatus: "completed",
      drawId: draw.id,
      completedAt: draw.completed_at,
      participantCount: pairs.length,
    });
  } catch (err) {
    return handleApiException(err);
  }
}
