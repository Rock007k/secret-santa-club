import { z } from "zod";
import { isSafeHttpUrl, isSafeImageUrl } from "@/lib/utils";

const safeHttpUrlSchema = z
  .string()
  .trim()
  .max(2048, "URL is too long")
  .refine((val) => isSafeHttpUrl(val), "Only http:// and https:// URLs are allowed")
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null));

const safeImageUrlSchema = z
  .string()
  .trim()
  .max(1_500_000, "Image data is too large")
  .refine((val) => isSafeImageUrl(val), "Invalid image URL")
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null));

export const createEventSchema = z
  .object({
    name: z.string().trim().min(2, "Event name must be at least 2 characters").max(120),
    description: z.string().trim().max(2000).default(""),
    event_date: z.string().min(1, "Event date is required"),
    exchange_date: z.string().min(1, "Gift exchange date is required"),
    timezone: z.string().trim().min(1).max(64).default("UTC"),
    currency: z.string().trim().min(1).max(8).default("USD"),
    minimum_budget: z.coerce.number().min(0, "Minimum budget cannot be negative").max(1000000),
    maximum_budget: z.coerce.number().min(0, "Maximum budget cannot be negative").max(1000000),
    wishlist_deadline: z.string().optional().nullable().transform((v) => (v && v.trim() ? v : null)),
    visibility: z.enum(["public", "link_only"]).default("link_only"),
    admin_name: z.string().trim().min(1, "Your name is required").max(80),
    welcome_message: z.string().trim().max(1000).optional(),
    cover_image: safeImageUrlSchema,
  })
  .refine((data) => data.maximum_budget >= data.minimum_budget, {
    message: "Maximum budget must be greater than or equal to minimum budget",
    path: ["maximum_budget"],
  });

export const updateEventSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(2000).optional(),
    event_date: z.string().min(1).optional(),
    exchange_date: z.string().min(1).optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    currency: z.string().trim().min(1).max(8).optional(),
    minimum_budget: z.coerce.number().min(0).max(1000000).optional(),
    maximum_budget: z.coerce.number().min(0).max(1000000).optional(),
    wishlist_deadline: z.string().optional().nullable(),
    welcome_message: z.string().trim().max(1000).optional(),
    cover_image: safeImageUrlSchema,
    visibility: z.enum(["public", "link_only"]).optional(),
    status: z.enum(["draft", "open", "closed", "completed"]).optional(),
    reveal_at: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.minimum_budget !== undefined && data.maximum_budget !== undefined) {
        return data.maximum_budget >= data.minimum_budget;
      }
      return true;
    },
    {
      message: "Maximum budget must be greater than or equal to minimum budget",
      path: ["maximum_budget"],
    }
  );

export const joinEventSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, "Please enter your name")
    .max(80, "Name must be 80 characters or fewer"),
  avatar: z.string().trim().min(1).max(16).default("🎄"),
  accepted_terms: z.boolean().optional().default(true),
});

export const adminAddParticipantSchema = z.object({
  display_name: z.string().trim().min(1).max(80),
  avatar: z.string().trim().min(1).max(16).default("🎄"),
});

export const createWishSchema = z.object({
  title: z.string().trim().min(1, "Gift name is required").max(140),
  description: z.string().trim().max(1500).default(""),
  image_url: safeImageUrlSchema,
  product_url: safeHttpUrlSchema,
  category: z.string().trim().min(1).max(64).default("Other"),
  estimated_price: z
    .union([z.coerce.number().min(0).max(1000000), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === undefined || v === null ? null : Number(v))),
  priority: z.enum(["must_have", "nice_to_have"]).default("nice_to_have"),
});

export const updateWishSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  description: z.string().trim().max(1500).optional(),
  image_url: safeImageUrlSchema,
  product_url: safeHttpUrlSchema,
  category: z.string().trim().min(1).max(64).optional(),
  estimated_price: z
    .union([z.coerce.number().min(0).max(1000000), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" ? null : v === undefined ? undefined : v === null ? null : Number(v))),
  priority: z.enum(["must_have", "nice_to_have"]).optional(),
  position: z.number().int().min(0).optional(),
  is_flagged: z.boolean().optional(),
  flag_reason: z.string().trim().max(300).nullable().optional(),
  moderation_reason: z.string().trim().max(300).optional(),
});

export const reorderWishesSchema = z.object({
  orderedIds: z.array(z.string().uuid()).min(1).max(500),
});

export const exclusionSchema = z.object({
  participant_id: z.string().uuid(),
  excluded_participant_id: z.string().uuid(),
  bidirectional: z.boolean().default(true),
});
