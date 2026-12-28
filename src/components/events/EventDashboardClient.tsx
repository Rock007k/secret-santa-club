"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Heart,
  LayoutGrid,
  List,
  Search,
} from "lucide-react";
import { EventShell } from "@/components/layout/EventShell";
import { CountdownTimer } from "@/components/layout/CountdownTimer";
import { Button } from "@/components/ui/Button";
import { FunkyChristmasCrew } from "@/components/animations/FunkyChristmasCharacters";
import { formatCurrency } from "@/lib/utils";
import type {
  EventActivityRecord,
  PublicEvent,
  PublicParticipant,
  WishlistItemRecord,
} from "@/types";

interface EventDashboardClientProps {
  event: PublicEvent;
  currentParticipant: PublicParticipant | null;
  isAdmin: boolean;
  participants: PublicParticipant[];
  initialWishes: WishlistItemRecord[];
  activity: EventActivityRecord[];
  basePath?: string;
}

export function EventDashboardClient({
  event,
  currentParticipant,
  isAdmin,
  participants,
  initialWishes,
  basePath = "",
}: EventDashboardClientProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants]
  );

  const wishesByParticipant = useMemo(() => {
    const map = new Map<string, WishlistItemRecord[]>();
    for (const w of initialWishes) {
      const list = map.get(w.participant_id) ?? [];
      list.push(w);
      map.set(w.participant_id, list);
    }
    return map;
  }, [initialWishes]);

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return participants.filter((p) => {
      const pWishes = wishesByParticipant.get(p.id) ?? [];
      if (!q) return true;
      if (p.display_name.toLowerCase().includes(q)) return true;
      return pWishes.some((w) => w.title.toLowerCase().includes(q));
    });
  }, [participants, wishesByParticipant, searchQuery]);

  const filteredFlatWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialWishes.filter((w) => {
      const owner = participantMap.get(w.participant_id);
      if (!owner) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        owner.display_name.toLowerCase().includes(q)
      );
    });
  }, [initialWishes, participantMap, searchQuery]);

  return (
    <EventShell event={event} participant={currentParticipant} isAdmin={isAdmin} basePath={basePath}>
      <div className="space-y-7">
        {/* Clean Header */}
        <section className="glass-emerald rounded-3xl p-6 sm:p-8 grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-3">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white leading-tight">
              Everyone&apos;s Christmas Wishes
            </h1>
            <p className="text-sm text-[#D8B66A]">
              Budget: {formatCurrency(event.minimum_budget, event.currency)} –{" "}
              {formatCurrency(event.maximum_budget, event.currency)} · {participants.length} people ·{" "}
              {initialWishes.length} wishes
            </p>
            <div className="pt-1">
              <Link href={basePath || "/"}>
                <Button variant="gold" size="md">
                  <Heart className="h-4 w-4 text-[#B83232]" />
                  {currentParticipant ? "Add / Edit My Wishes" : "Select Name & Add Wishes"}
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <CountdownTimer
              targetDate={event.exchange_date}
              label="Gift Exchange · Wednesday 4:00 PM"
            />
          </div>
        </section>

        <FunkyChristmasCrew compact />

        {/* Search & View Mode Controls */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="h-4 w-4 text-[#F8F3E8]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or gift..."
                aria-label="Search participants or gifts"
                className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/45 focus:border-[#D8B66A] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              <div
                role="group"
                aria-label="View mode"
                className="inline-flex rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 p-1"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-pressed={viewMode === "grid"}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    viewMode === "grid"
                      ? "bg-[#D8B66A] text-[#0B3027]"
                      : "text-[#F8F3E8]/75 hover:text-white"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-pressed={viewMode === "list"}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    viewMode === "list"
                      ? "bg-[#D8B66A] text-[#0B3027]"
                      : "text-[#F8F3E8]/75 hover:text-white"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>

          {viewMode === "grid" ? (
            filteredParticipants.length === 0 ? (
              <div className="glass-emerald rounded-3xl p-10 text-center text-sm text-[#F8F3E8]/70">
                No matching wishes found.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredParticipants.map((person) => {
                  const pWishes = wishesByParticipant.get(person.id) ?? [];
                  return (
                    <div
                      key={person.id}
                      className="glass-emerald rounded-3xl p-5 flex flex-col justify-between gap-4 hover:border-[#D8B66A]/55 transition-all"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#D8B66A]/15 border border-[#D8B66A]/35 text-2xl">
                            {person.avatar}
                          </span>
                          <div className="min-w-0">
                            <h3 className="font-serif text-lg font-semibold text-white truncate">
                              {person.display_name}
                            </h3>
                            <p className="text-xs text-[#D8B66A]">
                              {pWishes.length} {pWishes.length === 1 ? "wish" : "wishes"}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {pWishes.map((w) => (
                            <div
                              key={w.id}
                              className="rounded-xl bg-[#07221B]/70 border border-white/8 px-3 py-2 text-xs flex items-center justify-between gap-2"
                            >
                              <span className="text-white/90">{w.title}</span>
                              {w.estimated_price !== null && (
                                <span className="text-[#D8B66A] shrink-0">
                                  {formatCurrency(w.estimated_price, event.currency)}
                                </span>
                              )}
                            </div>
                          ))}
                          {pWishes.length === 0 && (
                            <p className="text-xs text-[#F8F3E8]/55 italic py-1">
                              No wishes added yet
                            </p>
                          )}
                        </div>
                      </div>

                      <Link href={`${basePath}/wishlist/${person.id}`}>
                        <Button variant="outline" size="sm" className="w-full">
                          View Full Wishlist
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )
          ) : filteredFlatWishes.length === 0 ? (
            <div className="glass-emerald rounded-3xl p-10 text-center text-sm text-[#F8F3E8]/70">
              No wishes match the current filter.
            </div>
          ) : (
            <div className="glass-emerald rounded-3xl overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#D8B66A]/20 bg-[#07221B]/75 text-xs uppercase tracking-wider text-[#D8B66A]">
                  <tr>
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Wish Item</th>
                    <th className="px-5 py-3.5">Est. Price</th>
                    <th className="px-5 py-3.5 text-right">Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredFlatWishes.map((w) => {
                    const owner = participantMap.get(w.participant_id)!;
                    return (
                      <tr key={w.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <Link
                            href={`${basePath}/wishlist/${owner.id}`}
                            className="inline-flex items-center gap-2 font-medium text-white hover:text-[#D8B66A]"
                          >
                            <span>{owner.avatar}</span>
                            <span>{owner.display_name}</span>
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-white">{w.title}</td>
                        <td className="px-5 py-3.5 text-xs text-[#D8B66A] whitespace-nowrap">
                          {formatCurrency(w.estimated_price, event.currency)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {w.product_url ? (
                            <a
                              href={w.product_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[#D8B66A] hover:underline"
                            >
                              Open <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-[#F8F3E8]/40">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </EventShell>
  );
}
