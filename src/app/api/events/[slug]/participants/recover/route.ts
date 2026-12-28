import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { hashToken, setParticipantSessionCookie } from "@/lib/auth/tokens";
import { apiError, handleApiException, toPublicParticipant } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(ip, "participant_recover", 20, 60_000);
    if (!rate.allowed) {
      return apiError(`Too many recovery attempts. Retry in ${rate.retryAfterSeconds}s.`, 429);
    }

    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const body = (await request.json()) as { token?: string };
    const token = body.token?.trim();
    if (!token) return apiError("Continuation token is required", 400);

    const tokenHash = hashToken(token);
    const participant = await repo.getParticipantByTokenHash(event.id, tokenHash);
    if (!participant) {
      return apiError("Invalid or expired continuation link", 404);
    }

    await setParticipantSessionCookie(event.id, token);
    return NextResponse.json({ participant: toPublicParticipant(participant) });
  } catch (err) {
    return handleApiException(err);
  }
}
