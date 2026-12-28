"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Search, Users } from "lucide-react";
import { EventShell } from "@/components/layout/EventShell";
import { Button } from "@/components/ui/Button";
import type { PublicEvent, PublicParticipant } from "@/types";

interface ParticipantWithCount extends PublicParticipant {
  wishCount: number;
}

interface ParticipantDirectoryClientProps {
  event: PublicEvent;
  currentParticipant: PublicParticipant | null;
  isAdmin: boolean;
  participants: ParticipantWithCount[];
  basePath?: string;
}

export function ParticipantDirectoryClient({
  event,
  currentParticipant,
  isAdmin,
  participants,
  basePath = "",
}: ParticipantDirectoryClientProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter((p) => p.display_name.toLowerCase().includes(q));
  }, [participants, query]);

  return (
    <EventShell event={event} participant={currentParticipant} isAdmin={isAdmin} basePath={basePath}>
      <div className="space-y-6">
        <div className="glass-emerald rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D8B66A]">
              Celebration Directory
            </p>
            <h1 className="font-serif text-3xl font-semibold text-white mt-1">
              Participants ({participants.length})
            </h1>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-[#F8F3E8]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guests..."
              aria-label="Search participants"
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#D8B66A] focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-emerald rounded-3xl p-12 text-center space-y-3">
            <Users className="h-10 w-10 text-[#D8B66A]/65 mx-auto" />
            <h2 className="font-serif text-2xl text-white">No Participants Found</h2>
            <p className="text-sm text-[#F8F3E8]/70">
              Try a different search or invite your friends using the event link.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="glass-emerald rounded-2xl p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D8B66A]/15 border border-[#D8B66A]/35 text-2xl">
                    {p.avatar}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-white truncate">{p.display_name}</p>
                    <p className="text-xs text-[#F8F3E8]/65 flex items-center gap-1 mt-0.5">
                      {p.wishCount > 0 ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#D8B66A]" />
                          <span>
                            {p.wishCount} {p.wishCount === 1 ? "wish" : "wishes"}
                          </span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5 text-[#F8F3E8]/45" />
                          <span>No wishes yet</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <Link href={`${basePath}/wishlist/${p.id}`}>
                  <Button variant="outline" size="sm">
                    Wishlist
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </EventShell>
  );
}
