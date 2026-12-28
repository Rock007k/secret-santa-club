"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Check, CloudSnow, Copy, Gift, ShieldCheck, Sparkles, Users } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CountdownTimer } from "@/components/layout/CountdownTimer";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SnowfallBackdrop } from "@/components/animations/SnowfallBackdrop";
import { formatCurrency } from "@/lib/utils";
import type { PublicEvent, PublicParticipant } from "@/types";

interface EventWelcomeClientProps {
  event: PublicEvent;
  participantCount: number;
  wishCount: number;
  currentParticipant: PublicParticipant | null;
  isAdmin: boolean;
}

export function EventWelcomeClient({
  event,
  participantCount,
  wishCount,
  currentParticipant,
  isAdmin,
}: EventWelcomeClientProps) {
  const [copied, setCopied] = useState(false);

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative min-h-screen bg-christmas-night text-[#F8F3E8]">
      <SnowfallBackdrop snowCount={24} goldParticles={12} />
      <SiteHeader showCreateButton={false} />

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-emerald rounded-3xl p-7 sm:p-12 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant={event.status === "open" ? "gold" : "crimson"}>
              {event.status === "open"
                ? "Open for Celebration"
                : event.status === "closed"
                  ? "Registration Closed"
                  : event.status.toUpperCase()}
            </Badge>

            <button
              type="button"
              onClick={copyInvite}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B66A]/35 px-3.5 py-1.5 text-xs font-medium text-[#D8B66A] hover:bg-[#D8B66A]/10 transition-colors cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Invite Link Copied" : "Share Event Invite"}
            </button>
          </div>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-[#D8B66A]">
                Hosted by {event.admin_name}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white leading-tight">
                {event.name}
              </h1>

              {event.description && (
                <p className="text-sm sm:text-base text-[#F8F3E8]/80 leading-relaxed">
                  {event.description}
                </p>
              )}

              <div className="rounded-2xl bg-[#07221B]/75 border border-[#D8B66A]/20 p-4">
                <p className="text-xs uppercase tracking-wider text-[#D8B66A] mb-1">
                  Santa&apos;s Welcome Note
                </p>
                <p className="text-sm text-[#F8F3E8]/90 italic leading-relaxed">
                  &ldquo;{event.welcome_message}&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-2xl bg-[#07221B]/65 border border-white/10 p-3.5">
                  <p className="text-[11px] text-[#F8F3E8]/60 flex items-center gap-1">
                    <Gift className="h-3.5 w-3.5 text-[#D8B66A]" /> Gift Budget
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {formatCurrency(event.minimum_budget, event.currency)} –{" "}
                    {formatCurrency(event.maximum_budget, event.currency)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#07221B]/65 border border-white/10 p-3.5">
                  <p className="text-[11px] text-[#F8F3E8]/60 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#D8B66A]" /> Guests Joined
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {participantCount} participants
                  </p>
                </div>

                <div className="rounded-2xl bg-[#07221B]/65 border border-white/10 p-3.5 col-span-2 sm:col-span-1">
                  <p className="text-[11px] text-[#F8F3E8]/60 flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-[#D8B66A]" /> Wishes Shared
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">{wishCount} wishes</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <CountdownTimer targetDate={event.exchange_date} />

              <div className="rounded-2xl bg-[#07221B]/75 border border-white/10 p-4 space-y-2 text-xs text-[#F8F3E8]/75">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#D8B66A]" /> Celebration
                  </span>
                  <span className="text-white font-medium">
                    {format(new Date(event.event_date), "MMM d, yyyy")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Gift className="h-3.5 w-3.5 text-[#D8B66A]" /> Gift Exchange
                  </span>
                  <span className="text-white font-medium">
                    {format(new Date(event.exchange_date), "MMM d, yyyy")}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {currentParticipant ? (
                  <>
                    <Link href={`/e/${event.slug}/dashboard`} className="block">
                      <Button variant="gold" size="lg" className="w-full">
                        Enter Dashboard as {currentParticipant.avatar} {currentParticipant.display_name}
                      </Button>
                    </Link>
                    <Link href={`/e/${event.slug}/wish-cloud`} className="block">
                      <Button variant="emerald" size="md" className="w-full">
                        <CloudSnow className="h-4 w-4 text-[#D8B66A]" />
                        Release the Christmas Wishes ☁️
                      </Button>
                    </Link>
                  </>
                ) : event.status === "open" ? (
                  <Link href={`/e/${event.slug}/join`} className="block">
                    <Button variant="gold" size="lg" className="w-full">
                      Join the Christmas Celebration
                    </Button>
                  </Link>
                ) : (
                  <div className="rounded-2xl border border-[#B83232]/40 bg-[#B83232]/15 p-4 text-xs text-[#ffd2d2]">
                    This celebration is closed to new participants. Existing guests can use their personal continuation link or view shared wishlists.
                  </div>
                )}

                <Link href={`/e/${event.slug}/dashboard`} className="block">
                  <Button variant="outline" size="md" className="w-full">
                    Explore Event Wishes
                  </Button>
                </Link>

                {isAdmin && (
                  <Link href={`/e/${event.slug}/admin`} className="block">
                    <Button variant="crimson" size="md" className="w-full">
                      <ShieldCheck className="h-4 w-4" />
                      Open Admin Dashboard
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
