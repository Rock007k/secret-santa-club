"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, Gift, Heart, Sparkles, Users } from "lucide-react";
import { AdminShell } from "./AdminShell";
import { CountdownTimer } from "@/components/layout/CountdownTimer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { buildAbsoluteUrl, formatCurrency } from "@/lib/utils";
import type { EventAnalyticsSummary, PublicEvent, PublicParticipant } from "@/types";

interface AdminOverviewClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  analytics: EventAnalyticsSummary;
}

export function AdminOverviewClient({
  event,
  participant,
  isAdmin,
  analytics,
}: AdminOverviewClientProps) {
  const [copied, setCopied] = useState(false);
  const inviteUrl = buildAbsoluteUrl(`/e/${event.slug}`);

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <AdminShell event={event} participant={participant} isAdmin={isAdmin}>
      <div className="space-y-6">
        <div className="glass-emerald rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold">Event Status: {event.status.toUpperCase()}</Badge>
              <Badge variant={event.draw_status === "pending" ? "muted" : "crimson"}>
                Draw: {event.draw_status.replace("_", " ").toUpperCase()}
              </Badge>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
              {event.name} — Organizer Overview
            </h1>
            <p className="text-sm text-[#F8F3E8]/75">
              Budget: {formatCurrency(event.minimum_budget, event.currency)} –{" "}
              {formatCurrency(event.maximum_budget, event.currency)}
            </p>
          </div>

          <div className="w-full lg:w-80">
            <CountdownTimer targetDate={event.exchange_date} />
          </div>
        </div>

        {/* Invite Share Bar */}
        <div className="glass-emerald rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider text-[#D8B66A] font-semibold">
              Guest Invitation Link
            </p>
            <p className="text-sm text-white truncate">{inviteUrl}</p>
          </div>
          <Button type="button" variant="gold" size="sm" onClick={copyInvite}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy Invite Link"}
          </Button>
        </div>

        {/* Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-emerald rounded-2xl p-5">
            <p className="text-xs text-[#F8F3E8]/65 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#D8B66A]" /> Total Participants
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-white">
              {analytics.totalParticipants}
            </p>
          </div>
          <div className="glass-emerald rounded-2xl p-5">
            <p className="text-xs text-[#F8F3E8]/65 flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-[#B83232]" /> Total Wishes
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-white">
              {analytics.totalWishes}
            </p>
          </div>
          <div className="glass-emerald rounded-2xl p-5">
            <p className="text-xs text-[#F8F3E8]/65 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#D8B66A]" /> Completed Wishlists
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#D8B66A]">
              {analytics.completedWishlists}{" "}
              <span className="text-sm font-sans text-[#F8F3E8]/65">
                ({analytics.completionRate}%)
              </span>
            </p>
          </div>
          <div className="glass-emerald rounded-2xl p-5">
            <p className="text-xs text-[#F8F3E8]/65 flex items-center gap-1.5">
              <Gift className="h-4 w-4 text-[#D8B66A]" /> Incomplete Wishlists
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-white">
              {analytics.incompleteWishlists}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href={`/e/${event.slug}/admin/draw`}
            className="glass-emerald rounded-2xl p-5 hover:border-[#D8B66A]/60 transition-all"
          >
            <h2 className="font-serif text-xl font-semibold text-white">Run Secret Santa Draw</h2>
            <p className="text-xs text-[#F8F3E8]/70 mt-1">
              Set exclusions and generate cryptographically fair Secret Santa assignments.
            </p>
          </Link>
          <Link
            href={`/e/${event.slug}/admin/participants`}
            className="glass-emerald rounded-2xl p-5 hover:border-[#D8B66A]/60 transition-all"
          >
            <h2 className="font-serif text-xl font-semibold text-white">Manage Participants</h2>
            <p className="text-xs text-[#F8F3E8]/70 mt-1">
              Add guests manually, check wishlist readiness, or remove entries.
            </p>
          </Link>
          <Link
            href={`/e/${event.slug}/admin/export`}
            className="glass-emerald rounded-2xl p-5 hover:border-[#D8B66A]/60 transition-all"
          >
            <h2 className="font-serif text-xl font-semibold text-white">Export Wishlists</h2>
            <p className="text-xs text-[#F8F3E8]/70 mt-1">
              Download formatted Excel (.xlsx) or PDF gift guides for your celebration.
            </p>
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
