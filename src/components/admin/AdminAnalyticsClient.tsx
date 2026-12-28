"use client";

import React from "react";
import { BarChart3 } from "lucide-react";
import { AdminShell } from "./AdminShell";
import { formatCurrency } from "@/lib/utils";
import type { EventAnalyticsSummary, PublicEvent, PublicParticipant } from "@/types";

interface AdminAnalyticsClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  analytics: EventAnalyticsSummary;
}

export function AdminAnalyticsClient({
  event,
  participant,
  isAdmin,
  analytics,
}: AdminAnalyticsClientProps) {
  const maxCatCount = Math.max(1, ...analytics.categoryDistribution.map((c) => c.count));

  return (
    <AdminShell event={event} participant={participant} isAdmin={isAdmin}>
      <div className="space-y-6">
        <div className="glass-emerald rounded-3xl p-6 space-y-2">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-[#D8B66A]" />
            Event Analytics
          </h1>
          <p className="text-xs text-[#F8F3E8]/70">
            Real-time participation, wishlist completion, and gift category trends for {event.name}.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-emerald rounded-2xl p-5">
            <p className="text-xs text-[#F8F3E8]/65">Completion Rate</p>
            <p className="mt-2 font-serif text-3xl text-[#D8B66A]">
              {analytics.completionRate}%
            </p>
          </div>
          <div className="glass-emerald rounded-2xl p-5">
            <p className="text-xs text-[#F8F3E8]/65">Average Gift Estimate</p>
            <p className="mt-2 font-serif text-3xl text-white">
              {analytics.averageEstimatedPrice !== null
                ? formatCurrency(analytics.averageEstimatedPrice, event.currency)
                : "—"}
            </p>
          </div>
          <div className="glass-emerald rounded-2xl p-5">
            <p className="text-xs text-[#F8F3E8]/65">Must Have Wishes</p>
            <p className="mt-2 font-serif text-3xl text-[#f5a5a5]">
              {analytics.priorityDistribution.must_have}
            </p>
          </div>
          <div className="glass-emerald rounded-2xl p-5">
            <p className="text-xs text-[#F8F3E8]/65">Nice to Have Wishes</p>
            <p className="mt-2 font-serif text-3xl text-white">
              {analytics.priorityDistribution.nice_to_have}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-emerald rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-white">
              Category Distribution
            </h2>
            {analytics.categoryDistribution.length === 0 ? (
              <p className="text-xs text-[#F8F3E8]/65">No wishes submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {analytics.categoryDistribution.map((item) => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-white">{item.category}</span>
                      <span className="text-[#D8B66A] font-semibold">{item.count}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#07221B] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#D8B66A]"
                        style={{ width: `${Math.round((item.count / maxCatCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-emerald rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-white">
              Participation Growth
            </h2>
            {analytics.participationTimeline.length === 0 ? (
              <p className="text-xs text-[#F8F3E8]/65">No timeline data yet.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {analytics.participationTimeline.map((row) => (
                  <div
                    key={row.date}
                    className="flex items-center justify-between rounded-xl bg-[#07221B]/75 px-3.5 py-2.5"
                  >
                    <span className="text-white font-medium">{row.date}</span>
                    <div className="flex gap-4 text-[#F8F3E8]/80">
                      <span>+{row.participants} guests</span>
                      <span className="text-[#D8B66A]">+{row.wishes} wishes</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
