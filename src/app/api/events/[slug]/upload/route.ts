import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  getParticipantSession,
  handleApiException,
  isAdminSession,
} from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

type RouteContext = { params: Promise<{ slug: string }> };

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request, context: RouteContext) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(ip, "upload_image", 25, 60_000);
    if (!rate.allowed) {
      return apiError(`Upload rate limit reached. Retry in ${rate.retryAfterSeconds}s.`, 429);
    }

    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const [participant, isAdmin] = await Promise.all([
      getParticipantSession(event, request),
      isAdminSession(event, request),
    ]);

    if (!participant && !isAdmin) {
      return apiError("Please join the event before uploading gift images.", 401);
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return apiError("No image file provided", 400);
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return apiError("Unsupported image format. Use JPEG, PNG, WebP, or GIF.", 400);
    }

    if (file.size > MAX_BYTES || file.size === 0) {
      return apiError("Image size must be between 1 byte and 5 MB.", 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const url = await repo.uploadGiftImage({
      eventId: event.id,
      fileName: file.name || "gift.png",
      contentType: file.type,
      buffer,
    });

    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    return handleApiException(err);
  }
}
