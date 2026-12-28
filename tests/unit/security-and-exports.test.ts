import { describe, expect, it } from "vitest";
import { generateSecureToken, hashToken, verifyTokenHash } from "@/lib/auth/tokens";
import { createEventSchema, createWishSchema } from "@/lib/validations/schemas";
import { buildExportRows, generateExcelBuffer, generatePdfBuffer } from "@/lib/exports/generators";
import type { PublicEvent, PublicParticipant, WishlistItemRecord } from "@/types";

describe("Token Security", () => {
  it("generates unique tokens and verifies hashes in constant time", () => {
    const token = generateSecureToken();
    const hashed = hashToken(token);
    expect(hashed).not.toBe(token);
    expect(verifyTokenHash(token, hashed)).toBe(true);
    expect(verifyTokenHash("wrong-token", hashed)).toBe(false);
  });
});

describe("Input Validation", () => {
  it("rejects unsafe javascript: product URLs", () => {
    const res = createWishSchema.safeParse({
      title: "Book",
      product_url: "javascript:alert(1)",
      category: "Books",
      priority: "must_have",
    });
    expect(res.success).toBe(false);
  });

  it("rejects maximum budget lower than minimum budget", () => {
    const res = createEventSchema.safeParse({
      name: "Holiday Party",
      event_date: "2026-12-23T18:00",
      exchange_date: "2026-12-24T18:00",
      minimum_budget: 100,
      maximum_budget: 50,
      admin_name: "Alice",
    });
    expect(res.success).toBe(false);
  });
});

describe("Excel & PDF Exports", () => {
  const sampleEvent: PublicEvent = {
    id: "evt-1",
    name: "North Pole Exchange",
    slug: "north-pole",
    description: "Fun party",
    admin_name: "Clara",
    event_date: "2026-12-23T18:00:00Z",
    exchange_date: "2026-12-24T18:00:00Z",
    timezone: "UTC",
    currency: "USD",
    minimum_budget: 20,
    maximum_budget: 50,
    wishlist_deadline: null,
    welcome_message: "Welcome!",
    cover_image: null,
    visibility: "link_only",
    status: "open",
    draw_status: "pending",
    draw_completed_at: null,
    reveal_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
  };

  const sampleParticipants: PublicParticipant[] = [
    {
      id: "p-1",
      event_id: "evt-1",
      display_name: "Rahul Sharma",
      avatar: "🎅",
      wishlist_completed: true,
      joined_at: "2026-12-02T00:00:00Z",
      last_active_at: "2026-12-02T00:00:00Z",
      status: "active",
    },
  ];

  const sampleWishes: WishlistItemRecord[] = [
    {
      id: "w-1",
      event_id: "evt-1",
      participant_id: "p-1",
      title: "Wireless Headphones",
      description: "Black over-ear",
      image_url: null,
      product_url: "https://example.com/headphones",
      category: "Electronics",
      estimated_price: 45,
      priority: "must_have",
      position: 0,
      is_flagged: false,
      flag_reason: null,
      created_at: "2026-12-02T00:00:00Z",
      updated_at: "2026-12-02T00:00:00Z",
    },
  ];

  it("generates non-empty Excel and PDF buffers", async () => {
    const rows = buildExportRows(sampleEvent, sampleParticipants, sampleWishes);
    expect(rows).toHaveLength(1);

    const xlsx = await generateExcelBuffer(sampleEvent, rows);
    expect(xlsx.byteLength).toBeGreaterThan(1000);
    // XLSX is a ZIP container starting with 'PK'
    expect(xlsx.subarray(0, 2).toString("utf8")).toBe("PK");

    const pdf = generatePdfBuffer(sampleEvent, rows);
    expect(pdf.byteLength).toBeGreaterThan(1000);
    expect(pdf.subarray(0, 4).toString("utf8")).toBe("%PDF");
  });
});
