import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CloudSnow, Gift } from "lucide-react";
import { getRepository } from "@/lib/db";
import {
  getParticipantSession,
  isAdminSession,
  toPublicEvent,
  toPublicParticipant,
} from "@/lib/auth/session";
import { EventShell } from "@/components/layout/EventShell";
import { WishCard } from "@/components/wishlist/WishCard";
import { ShareWishlistBar } from "@/components/wishlist/ShareWishlistBar";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PublicParticipantWishlistPage({
  params,
}: {
  params: Promise<{ eventSlug: string; participantId: string }>;
}) {
  const { eventSlug, participantId } = await params;
  const repo = getRepository();
  const event = await repo.getEventBySlug(eventSlug);
  if (!event) notFound();

  const targetParticipant = await repo.getParticipantById(event.id, participantId);
  if (!targetParticipant || targetParticipant.status !== "active") {
    notFound();
  }

  const [wishes, currentParticipant, isAdmin] = await Promise.all([
    repo.listWishesForParticipant(event.id, targetParticipant.id),
    getParticipantSession(event),
    isAdminSession(event),
  ]);

  const publicEvent = toPublicEvent(event);
  const publicTarget = toPublicParticipant(targetParticipant);

  return (
    <EventShell
      event={publicEvent}
      participant={currentParticipant ? toPublicParticipant(currentParticipant) : null}
      isAdmin={isAdmin}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/e/${event.slug}/dashboard`}
            className="inline-flex items-center gap-1.5 text-sm text-[#D8B66A] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Celebration Dashboard
          </Link>

          <Link href={`/e/${event.slug}/wish-cloud`}>
            <Button variant="emerald" size="sm">
              <CloudSnow className="h-4 w-4 text-[#D8B66A]" />
              View in Wish Cloud
            </Button>
          </Link>
        </div>

        <div className="glass-emerald rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D8B66A]/15 border border-[#D8B66A]/40 text-3xl">
              {publicTarget.avatar}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D8B66A]">
                {publicEvent.name}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                {publicTarget.display_name}&apos;s Wishlist
              </h1>
              <p className="text-xs text-[#F8F3E8]/70 mt-1">
                {wishes.length} {wishes.length === 1 ? "wish" : "wishes"} · Event Budget:{" "}
                {formatCurrency(publicEvent.minimum_budget, publicEvent.currency)} –{" "}
                {formatCurrency(publicEvent.maximum_budget, publicEvent.currency)}
              </p>
            </div>
          </div>

          <ShareWishlistBar
            eventSlug={publicEvent.slug}
            participantId={publicTarget.id}
            participantName={publicTarget.display_name}
          />
        </div>

        {wishes.length === 0 ? (
          <div className="glass-emerald rounded-3xl p-12 text-center space-y-3">
            <Gift className="h-10 w-10 text-[#D8B66A]/65 mx-auto" />
            <h2 className="font-serif text-2xl text-white">No Wishes Submitted Yet</h2>
            <p className="text-sm text-[#F8F3E8]/70">
              {publicTarget.display_name} hasn&apos;t added gift ideas yet. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {wishes.map((wish) => (
              <WishCard key={wish.id} wish={wish} currency={publicEvent.currency} />
            ))}
          </div>
        )}
      </div>
    </EventShell>
  );
}
