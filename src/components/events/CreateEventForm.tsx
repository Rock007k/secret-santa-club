"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, ExternalLink, KeyRound, Share2, Sparkles } from "lucide-react";
import { createEventSchema } from "@/lib/validations/schemas";
import { CURRENCIES, DEFAULT_WELCOME_MESSAGE } from "@/constants/christmas";
import { Button } from "@/components/ui/Button";
import { triggerFestiveConfetti } from "@/components/animations/ConfettiBurst";
import type { PublicEvent } from "@/types";
import type { z } from "zod";

type FormValues = z.input<typeof createEventSchema>;

interface CreatedEventPayload {
  event: PublicEvent;
  inviteUrl: string;
  adminAccessToken: string;
  adminRecoveryUrl: string;
}

export function CreateEventForm() {
  const [created, setCreated] = useState<CreatedEventPayload | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const defaultExchange = "2026-12-24T18:00";
  const defaultEvent = "2026-12-23T18:00";
  const defaultDeadline = "2026-12-20T23:59";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      name: "",
      description: "",
      event_date: defaultEvent,
      exchange_date: defaultExchange,
      wishlist_deadline: defaultDeadline,
      timezone:
        typeof Intl !== "undefined"
          ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
          : "UTC",
      currency: "USD",
      minimum_budget: 20,
      maximum_budget: 50,
      visibility: "link_only",
      admin_name: "",
      welcome_message: DEFAULT_WELCOME_MESSAGE,
      cover_image: "",
    },
  });

  const copyValue = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error || "Unable to create event.");
        return;
      }
      setCreated(json as CreatedEventPayload);
      triggerFestiveConfetti("celebration");
    } catch {
      setServerError("Network error while creating your event. Please try again.");
    }
  };

  if (created) {
    const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
      `🎄 You're invited to ${created.event.name} on The Secret Santa Club! Join and share your Christmas wishlist here: ${created.inviteUrl}`
    )}`;

    return (
      <div className="glass-emerald rounded-3xl p-6 sm:p-10 max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D8B66A]/20 border border-[#D8B66A]/45 text-[#D8B66A]">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D8B66A]">Celebration Created</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
              {created.event.name}
            </h2>
          </div>
        </div>

        <p className="text-sm text-[#F8F3E8]/80 leading-relaxed">
          Your Christmas celebration is ready! Share the invitation link below with your guests, and keep your private Administrator Recovery Link safe in case you switch devices.
        </p>

        {/* Shareable Invitation URL */}
        <div className="rounded-2xl bg-[#07221B]/85 border border-[#D8B66A]/30 p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D8B66A]">
            Guest Invitation Link
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              readOnly
              value={created.inviteUrl}
              aria-label="Guest Invitation Link"
              className="flex-1 rounded-xl bg-[#0B3027] border border-white/10 px-3 py-2 text-sm text-white select-all"
            />
            <Button
              type="button"
              variant="gold"
              size="sm"
              onClick={() => copyValue(created.inviteUrl, "invite")}
            >
              {copiedField === "invite" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedField === "invite" ? "Copied" : "Copy Link"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#123D32] border border-[#D8B66A]/30 px-3 py-1.5 text-xs font-medium text-[#F8F3E8] hover:bg-[#194f41]"
            >
              <Share2 className="h-3.5 w-3.5 text-[#D8B66A]" />
              Share via WhatsApp
            </a>
          </div>
        </div>

        {/* Private Admin Recovery Link */}
        <div className="rounded-2xl bg-[#B83232]/12 border border-[#B83232]/40 p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#f5a5a5] flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5" />
            Private Administrator Recovery Link (Save This!)
          </p>
          <p className="text-xs text-[#F8F3E8]/75">
            This browser is already signed in as admin. Save this secret recovery link so you can regain admin access from another browser or device. Never share it with guests.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              readOnly
              value={created.adminRecoveryUrl}
              aria-label="Private Administrator Recovery Link"
              className="flex-1 rounded-xl bg-[#07221B] border border-white/10 px-3 py-2 text-xs text-white/90 select-all"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => copyValue(created.adminRecoveryUrl, "admin")}
            >
              {copiedField === "admin" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedField === "admin" ? "Saved" : "Copy Admin Link"}
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link href={`/e/${created.event.slug}/admin`} className="flex-1">
            <Button variant="gold" size="lg" className="w-full">
              Go to Admin Dashboard
            </Button>
          </Link>
          <Link href={`/e/${created.event.slug}`} className="flex-1">
            <Button variant="outline" size="lg" className="w-full">
              Preview Event Page
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="glass-emerald rounded-3xl p-6 sm:p-10 max-w-3xl mx-auto space-y-6"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-2xl border border-[#B83232]/50 bg-[#B83232]/20 px-4 py-3 text-sm text-[#ffd2d2]"
        >
          {serverError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className="block text-sm font-medium text-[#F8F3E8] mb-1.5">
            Event Name *
          </label>
          <input
            id="name"
            type="text"
            placeholder="e.g. Christmas Office Exchange 2026"
            {...register("name")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
          />
          {errors.name && <p className="mt-1 text-xs text-[#f5a5a5]">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="admin_name" className="block text-sm font-medium text-[#F8F3E8] mb-1.5">
            Organizer / Admin Name *
          </label>
          <input
            id="admin_name"
            type="text"
            placeholder="Your name"
            {...register("admin_name")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
          />
          {errors.admin_name && (
            <p className="mt-1 text-xs text-[#f5a5a5]">{errors.admin_name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="visibility" className="block text-sm font-medium text-[#F8F3E8] mb-1.5">
            Event Visibility
          </label>
          <select
            id="visibility"
            {...register("visibility")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
          >
            <option value="link_only">Invite Link Only (Private)</option>
            <option value="public">Publicly Listed on Home</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium text-[#F8F3E8] mb-1.5">
            Event Description
          </label>
          <textarea
            id="description"
            rows={3}
            placeholder="Share party details, dress code, or gift exchange traditions..."
            {...register("description")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="event_date" className="block text-sm font-medium text-[#F8F3E8] mb-1.5">
            Event Celebration Date *
          </label>
          <input
            id="event_date"
            type="datetime-local"
            {...register("event_date")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
          />
          {errors.event_date && (
            <p className="mt-1 text-xs text-[#f5a5a5]">{errors.event_date.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="exchange_date"
            className="block text-sm font-medium text-[#F8F3E8] mb-1.5"
          >
            Gift Exchange Date *
          </label>
          <input
            id="exchange_date"
            type="datetime-local"
            {...register("exchange_date")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
          />
          {errors.exchange_date && (
            <p className="mt-1 text-xs text-[#f5a5a5]">{errors.exchange_date.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="wishlist_deadline"
            className="block text-sm font-medium text-[#F8F3E8] mb-1.5"
          >
            Wishlist Submission Deadline
          </label>
          <input
            id="wishlist_deadline"
            type="datetime-local"
            {...register("wishlist_deadline")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="timezone" className="block text-sm font-medium text-[#F8F3E8] mb-1.5">
            Timezone
          </label>
          <input
            id="timezone"
            type="text"
            {...register("timezone")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="currency" className="block text-sm font-medium text-[#F8F3E8] mb-1.5">
            Currency
          </label>
          <select
            id="currency"
            {...register("currency")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="minimum_budget"
              className="block text-sm font-medium text-[#F8F3E8] mb-1.5"
            >
              Min Budget
            </label>
            <input
              id="minimum_budget"
              type="number"
              min="0"
              step="1"
              {...register("minimum_budget")}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="maximum_budget"
              className="block text-sm font-medium text-[#F8F3E8] mb-1.5"
            >
              Max Budget
            </label>
            <input
              id="maximum_budget"
              type="number"
              min="0"
              step="1"
              {...register("maximum_budget")}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
            />
          </div>
          {errors.maximum_budget && (
            <p className="col-span-2 text-xs text-[#f5a5a5]">{errors.maximum_budget.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="welcome_message"
            className="block text-sm font-medium text-[#F8F3E8] mb-1.5"
          >
            Welcome Message for Guests
          </label>
          <textarea
            id="welcome_message"
            rows={2}
            {...register("welcome_message")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="cover_image" className="block text-sm font-medium text-[#F8F3E8] mb-1.5">
            Optional Cover Image URL
          </label>
          <input
            id="cover_image"
            type="url"
            placeholder="https://images.unsplash.com/..."
            {...register("cover_image")}
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
          />
          {errors.cover_image && (
            <p className="mt-1 text-xs text-[#f5a5a5]">{errors.cover_image.message}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link href="/">
          <Button type="button" variant="ghost">
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="gold" size="lg" loading={isSubmitting}>
          Create Christmas Event
        </Button>
      </div>
    </form>
  );
}
