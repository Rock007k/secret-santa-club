"use client";

import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { MusicPlayer } from "./MusicPlayer";
import { Button } from "@/components/ui/Button";

export function SiteHeader({ showCreateButton = true }: { showCreateButton?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D8B66A]/15 bg-[#0B3027]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8B66A]/15 border border-[#D8B66A]/40 text-[#D8B66A] transition-transform group-hover:scale-105">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <span className="font-serif text-lg font-semibold tracking-tight text-white block leading-none">
              The Secret Santa Club
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#D8B66A]/85 hidden sm:block mt-0.5">
              Make a wish. Spread some magic.
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <MusicPlayer />
          {showCreateButton && (
            <Link href="/create-event">
              <Button size="sm" variant="gold">
                Create Event
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
