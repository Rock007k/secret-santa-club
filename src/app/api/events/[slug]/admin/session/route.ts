import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { setAdminSessionCookie, verifyTokenHash } from "@/lib/auth/tokens";
import { apiError, handleApiException } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(ip, "admin_auth", 20, 60_000);
    if (!rate.allowed) {
      return apiError(`Too many attempts. Retry in ${rate.retryAfterSeconds}s.`, 429);
    }

    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const body = (await request.json()) as { adminToken?: string; hostPin?: string };
    const token = (body.adminToken ?? body.hostPin)?.trim();
    if (!token) return apiError("Host PIN is required", 400);

    if (!verifyTokenHash(token, event.admin_token_hash)) {
      return apiError("Incorrect Host PIN", 403);
    }

    await setAdminSessionCookie(event.id, token);
    return NextResponse.json({ authenticated: true });
  } catch (err) {
    return handleApiException(err);
  }
}
