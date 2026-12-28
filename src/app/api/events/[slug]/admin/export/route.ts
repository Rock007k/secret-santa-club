import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import {
  apiError,
  handleApiException,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import {
  buildExportRows,
  generateExcelBuffer,
  generatePdfBuffer,
} from "@/lib/exports/generators";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const repo = getRepository();
    const event = await repo.getEventBySlug(slug);
    if (!event) return apiError("Event not found", 404);

    const authorized = await isAdminSession(event, request);
    if (!authorized) {
      return apiError("Unauthorized: Admin access required", 403);
    }

    const url = new URL(request.url);
    const format = (url.searchParams.get("format") || "xlsx").toLowerCase();

    const [participants, wishes] = await Promise.all([
      repo.listParticipants(event.id),
      repo.listWishesForEvent(event.id),
    ]);

    const publicEvent = toPublicEvent(event);
    const publicParticipants = participants.map(toPublicParticipant);
    const rows = buildExportRows(publicEvent, publicParticipants, wishes);

    if (format === "pdf") {
      const pdfBuffer = generatePdfBuffer(publicEvent, rows);
      return new NextResponse(new Uint8Array(pdfBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${event.slug}-wishlists.pdf"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const excelBuffer = await generateExcelBuffer(publicEvent, rows);
    return new NextResponse(new Uint8Array(excelBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${event.slug}-wishlists.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiException(err);
  }
}
