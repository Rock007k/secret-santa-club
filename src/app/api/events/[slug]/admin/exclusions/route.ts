import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { apiError, handleApiException, isAdminSession } from "@/lib/auth/session";
import { exclusionSchema } from "@/lib/validations/schemas";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const authorized = await isAdminSession(event, request);
    if (!authorized) return apiError("Unauthorized: Admin access required", 403);

    const exclusions = await repo.listExclusions(event.id);
    return NextResponse.json({ exclusions });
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
    if (!authorized) return apiError("Unauthorized: Admin access required", 403);

    const body = await request.json();
    const parsed = exclusionSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid exclusion rule", 400);
    }

    const { participant_id, excluded_participant_id, bidirectional } = parsed.data;
    if (participant_id === excluded_participant_id) {
      return apiError("Self-exclusion is already enforced automatically.", 400);
    }

    const created = await repo.addExclusion(event.id, participant_id, excluded_participant_id);
    const all = [created];
    if (bidirectional) {
      const reverse = await repo.addExclusion(event.id, excluded_participant_id, participant_id);
      all.push(reverse);
    }

    return NextResponse.json({ exclusions: all }, { status: 201 });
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
    if (!authorized) return apiError("Unauthorized: Admin access required", 403);

    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return apiError("Exclusion id is required", 400);

    await repo.removeExclusion(event.id, id);
    return NextResponse.json({ removed: true });
  } catch (err) {
    return handleApiException(err);
  }
}
