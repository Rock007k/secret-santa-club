import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { apiError, handleApiException, isAdminSession } from "@/lib/auth/session";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const authorized = await isAdminSession(event, request);
    if (!authorized) return apiError("Unauthorized: Admin access required", 403);

    const settings = await repo.getSettings(event.id);
    return NextResponse.json({ settings });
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
    if (!authorized) return apiError("Unauthorized: Admin access required", 403);

    const body = (await request.json()) as {
      key?: string;
      value?: Record<string, unknown>;
    };
    if (!body.key || typeof body.value !== "object" || body.value === null) {
      return apiError("Valid setting key and value object are required", 400);
    }

    const updated = await repo.upsertSetting(event.id, body.key, body.value);
    return NextResponse.json({ setting: updated });
  } catch (err) {
    return handleApiException(err);
  }
}
