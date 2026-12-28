import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { createEventSchema } from "@/lib/validations/schemas";
import { generateSecureToken, hashToken, setAdminSessionCookie } from "@/lib/auth/tokens";
import { apiError, handleApiException, toPublicEvent } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { buildAbsoluteUrl, slugifyEventName } from "@/lib/utils";
import { DEFAULT_WELCOME_MESSAGE } from "@/constants/christmas";

export async function GET() {
  try {
    const repo = getRepository();
    const events = await repo.listPublicEvents(12);
    return NextResponse.json({
      events: events.map(toPublicEvent),
    });
  } catch (err) {
    return handleApiException(err);
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(ip, "create_event", 15, 60_000);
    if (!rate.allowed) {
      return apiError(
        `Too many events created recently. Please retry in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message || "Invalid event details",
        400,
        { issues: parsed.error.issues }
      );
    }

    const data = parsed.data;
    const repo = getRepository();

    // Generate unique human-readable slug
    const baseSlug = slugifyEventName(data.name);
    let candidateSlug = baseSlug;
    let attempt = 0;
    while (await repo.getEventBySlug(candidateSlug)) {
      attempt += 1;
      const suffix = Math.random().toString(36).slice(2, 6);
      candidateSlug = `${baseSlug}-${suffix}`;
      if (attempt > 10) break;
    }

    const rawAdminToken = generateSecureToken();
    const adminTokenHash = hashToken(rawAdminToken);

    const event = await repo.createEvent({
      name: data.name,
      slug: candidateSlug,
      description: data.description,
      admin_name: data.admin_name,
      admin_token_hash: adminTokenHash,
      event_date: new Date(data.event_date).toISOString(),
      exchange_date: new Date(data.exchange_date).toISOString(),
      timezone: data.timezone,
      currency: data.currency,
      minimum_budget: data.minimum_budget,
      maximum_budget: data.maximum_budget,
      wishlist_deadline: data.wishlist_deadline
        ? new Date(data.wishlist_deadline).toISOString()
        : null,
      welcome_message: data.welcome_message?.trim() || DEFAULT_WELCOME_MESSAGE,
      cover_image: data.cover_image ?? null,
      visibility: data.visibility,
    });

    await repo.logActivity({
      event_id: event.id,
      activity_type: "event_created",
      metadata: { adminName: event.admin_name, eventName: event.name },
    });

    await setAdminSessionCookie(event.id, rawAdminToken);

    const inviteUrl = buildAbsoluteUrl(`/e/${event.slug}`);
    const adminRecoveryUrl = buildAbsoluteUrl(
      `/e/${event.slug}/admin?adminToken=${encodeURIComponent(rawAdminToken)}`
    );

    return NextResponse.json(
      {
        event: toPublicEvent(event),
        inviteUrl,
        adminAccessToken: rawAdminToken,
        adminRecoveryUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiException(err);
  }
}
