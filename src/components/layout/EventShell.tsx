"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { MusicPlayer } from "./MusicPlayer";
import { ChristmasLightsGarland } from "@/components/animations/ChristmasLightsGarland";
import { PeekingChristmasMascot } from "@/components/animations/FunkyChristmasCharacters";
import type { PublicEvent, PublicParticipant } from "@/types";

interface EventShellProps {
  event: PublicEvent;
  participant?: PublicParticipant | null;
  isAdmin?: boolean;
  basePath?: string;
  children: React.ReactNode;
}

export function EventShell({
  event,
  participant,
  basePath = "",
  children,
}: EventShellProps) {
  const pathname = usePathname();
  const homeHref = basePath || "/";
  const dashboardHref = `${basePath}/dashboard`;
  const onDashboard = pathname === dashboardHref;

  return (
    <div className="min-h-screen bg-christmas-night text-[#F8F3E8] pb-16 md:pb-8">
      <ChristmasLightsGarland />

      <header className="sticky top-0 z-40 border-b border-[#D8B66A]/20 bg-[#0B3027]/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={homeHref}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D8B66A]/15 border border-[#D8B66A]/40 text-xl"
              aria-label="The Secret Santa Club Home"
            >
              🎅
            </Link>
            <div className="min-w-0">
              <Link
                href={homeHref}
                className="font-serif text-base sm:text-lg font-semibold text-white truncate block hover:text-[#D8B66A] transition-colors"
              >
                The Secret Santa Club
              </Link>
              <p className="text-xs text-[#F8F3E8]/65 truncate">
                {participant
                  ? `${participant.avatar} ${participant.display_name}`
                  : event.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <MusicPlayer />

            {/* Single clear Dashboard / My Wishes toggle */}
            {onDashboard ? (
              <Link
                href={homeHref}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold bg-[#D8B66A] text-[#0B3027] hover:bg-[#e5c782] shadow-sm transition-colors"
                )}
              >
                <Heart className="h-4 w-4 text-[#B83232]" />
                <span>My Wishlist</span>
              </Link>
            ) : (
              <Link
                href={dashboardHref}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold bg-[#D8B66A] text-[#0B3027] hover:bg-[#e5c782] shadow-sm transition-colors"
                )}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>

      <PeekingChristmasMascot emoji="🧝" label="Jingle says: Make a wish!" side="right" />
    </div>
  );
}
