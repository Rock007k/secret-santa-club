"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, Gift, Lock, Snowflake, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { EventShell } from "@/components/layout/EventShell";
import { Button } from "@/components/ui/Button";
import { WishCard } from "@/components/wishlist/WishCard";
import { triggerFestiveConfetti } from "@/components/animations/ConfettiBurst";
import { formatCurrency } from "@/lib/utils";
import type { MySantaAssignmentView, PublicEvent, PublicParticipant } from "@/types";

interface SantaExperienceClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  assignment: MySantaAssignmentView | null;
  autoExpanded?: boolean;
  basePath?: string;
}

export function SantaExperienceClient({
  event,
  participant,
  isAdmin,
  assignment,
  autoExpanded = false,
  basePath = "",
}: SantaExperienceClientProps) {
  const [unwrapped, setUnwrapped] = useState(autoExpanded);
  const [revealing, setRevealing] = useState(false);

  const handleReveal = () => {
    setRevealing(true);
    window.setTimeout(() => {
      setRevealing(false);
      setUnwrapped(true);
      triggerFestiveConfetti("celebration");
    }, 900);
  };

  if (!participant) {
    return (
      <EventShell event={event} participant={null} isAdmin={isAdmin} basePath={basePath}>
        <div className="glass-emerald rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto mt-8 space-y-4">
          <Lock className="h-10 w-10 text-[#D8B66A] mx-auto" />
          <h1 className="font-serif text-3xl text-white">Join to View Your Secret Santa</h1>
          <p className="text-sm text-[#F8F3E8]/75">
            Secret Santa assignments are strictly private to joined participants.
          </p>
          <Link href={basePath ? `${basePath}/join` : "/"}>
            <Button variant="gold" size="lg">
              Join Celebration
            </Button>
          </Link>
        </div>
      </EventShell>
    );
  }

  return (
    <EventShell event={event} participant={participant} isAdmin={isAdmin} basePath={basePath}>
      <div className="space-y-8">
        {!assignment || !assignment.assigned ? (
          <div className="glass-emerald rounded-3xl p-8 sm:p-14 text-center max-w-2xl mx-auto space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D8B66A]/15 border border-[#D8B66A]/40 text-[#D8B66A]">
              <Snowflake className="h-8 w-8 animate-spin" style={{ animationDuration: "16s" }} />
            </div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D8B66A]">
              Secret Santa Status
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
              {assignment?.drawStatus === "needs_redraw"
                ? "New Guests Joined — Draw Update Pending"
                : "Santa Is Checking the List Twice"}
            </h1>
            <p className="text-sm text-[#F8F3E8]/75 max-w-md mx-auto leading-relaxed">
              The event organizer hasn&apos;t finalized the Secret Santa draw yet. In the meantime, polish your wishlist and explore the Wish Cloud!
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href={`${basePath}/wishlist`}>
                <Button variant="gold">Update My Wishlist</Button>
              </Link>
              <Link href={`${basePath}/wish-cloud`}>
                <Button variant="outline">Visit Wish Cloud</Button>
              </Link>
            </div>
          </div>
        ) : !unwrapped ? (
          <div className="glass-emerald rounded-3xl p-8 sm:p-14 text-center max-w-2xl mx-auto space-y-6">
            <motion.div
              animate={revealing ? { scale: [1, 1.15, 0.96, 1.08], rotate: [0, -6, 6, 0] } : { y: [0, -6, 0] }}
              transition={{ duration: revealing ? 0.85 : 3, repeat: revealing ? 0 : Infinity }}
              className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-[#B83232] border-2 border-[#D8B66A] shadow-[0_0_45px_rgba(216,182,106,0.4)]"
            >
              <Gift className="h-12 w-12 text-[#F8F3E8]" />
            </motion.div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.22em] text-[#D8B66A]">
                Your Match Is Ready
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                Discover Who You&apos;re Gifting To
              </h1>
              <p className="text-sm text-[#F8F3E8]/75 max-w-md mx-auto">
                Only you can see your assigned recipient. Keep it a merry secret until gift exchange day!
              </p>
            </div>

            <Button
              variant="gold"
              size="lg"
              loading={revealing}
              onClick={handleReveal}
            >
              <Sparkles className="h-5 w-5" />
              {revealing ? "Unwrapping Magic…" : "Reveal My Secret Santa Assignment"}
            </Button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Revealed Recipient Banner */}
            <div className="glass-emerald rounded-3xl p-6 sm:p-10 grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-8 flex items-center gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-[#D8B66A]/20 border-2 border-[#D8B66A] text-4xl shadow-lg">
                  {assignment.recipient?.avatar || "🎁"}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-[#D8B66A]">
                    You Are Secret Santa For
                  </p>
                  <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white mt-1">
                    {assignment.recipient?.display_name}
                  </h1>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#F8F3E8]/80">
                    <span className="inline-flex items-center gap-1.5">
                      <Gift className="h-3.5 w-3.5 text-[#D8B66A]" />
                      Budget: {formatCurrency(assignment.budget.min, assignment.budget.currency)} –{" "}
                      {formatCurrency(assignment.budget.max, assignment.budget.currency)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#D8B66A]" />
                      Exchange: {format(new Date(assignment.exchangeDate), "MMM d, yyyy")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex lg:justify-end">
                <Link href={`${basePath}/santa/my-gift`}>
                  <Button variant="outline" size="md">
                    Open Dedicated Gift View
                  </Button>
                </Link>
              </div>
            </div>

            {/* Revealed Santa (only after admin explicitly reveals event identities) */}
            {assignment.revealedSanta ? (
              <div className="rounded-3xl border border-[#D8B66A]/45 bg-[#D8B66A]/15 p-5 flex items-center gap-4">
                <span className="text-3xl">{assignment.revealedSanta.avatar}</span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#D8B66A] font-semibold">
                    Secret Identity Revealed!
                  </p>
                  <p className="text-sm text-white mt-0.5">
                    Your Secret Santa was{" "}
                    <strong>{assignment.revealedSanta.display_name}</strong>!
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#07221B]/75 border border-white/10 px-4 py-3 text-xs text-[#F8F3E8]/70 flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-[#D8B66A] shrink-0" />
                <span>
                  Who is buying a gift for <strong>you</strong> remains a secret until the event organizer reveals all Secret Santas!
                </span>
              </div>
            )}

            {/* Recipient's Wishlist */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                {assignment.recipient?.display_name}&apos;s Wishlist (
                {assignment.recipientWishes.length})
              </h2>

              {assignment.recipientWishes.length === 0 ? (
                <div className="glass-emerald rounded-3xl p-10 text-center space-y-2">
                  <p className="font-serif text-xl text-white">
                    {assignment.recipient?.display_name} hasn&apos;t added wishes yet
                  </p>
                  <p className="text-sm text-[#F8F3E8]/70">
                    Check back soon or surprise them with something thoughtful within the{" "}
                    {formatCurrency(assignment.budget.min, assignment.budget.currency)} –{" "}
                    {formatCurrency(assignment.budget.max, assignment.budget.currency)} budget.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {assignment.recipientWishes.map((wish) => (
                    <WishCard
                      key={wish.id}
                      wish={wish}
                      currency={assignment.budget.currency}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </EventShell>
  );
}
