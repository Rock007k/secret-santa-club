"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Gift, Plus, Share2, SlidersHorizontal } from "lucide-react";
import { EventShell } from "@/components/layout/EventShell";
import { Button } from "@/components/ui/Button";
import { WishCard } from "@/components/wishlist/WishCard";
import { WishFormModal } from "@/components/wishlist/WishFormModal";
import { triggerFestiveConfetti } from "@/components/animations/ConfettiBurst";
import { buildAbsoluteUrl } from "@/lib/utils";
import type { PublicEvent, PublicParticipant, WishlistItemRecord } from "@/types";

interface PersonalWishlistClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  initialWishes: WishlistItemRecord[];
  basePath?: string;
}

export function PersonalWishlistClient({
  event,
  participant,
  isAdmin,
  initialWishes,
  basePath = "",
}: PersonalWishlistClientProps) {
  const [wishes, setWishes] = useState<WishlistItemRecord[]>(initialWishes);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickAdding, setQuickAdding] = useState(false);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWish, setEditingWish] = useState<WishlistItemRecord | null>(null);
  const [copied, setCopied] = useState(false);

  if (!participant) {
    return (
      <EventShell event={event} participant={null} isAdmin={isAdmin} basePath={basePath}>
        <div className="glass-emerald rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto mt-8 space-y-4">
          <Gift className="h-10 w-10 text-[#D8B66A] mx-auto" />
          <h1 className="font-serif text-3xl text-white">Join to Add Your Wishes</h1>
          <Link href={basePath ? `${basePath}/join` : "/"}>
            <Button variant="gold" size="lg">
              Join Celebration
            </Button>
          </Link>
        </div>
      </EventShell>
    );
  }

  const handleSaved = (savedWish: WishlistItemRecord, isFirstWish: boolean) => {
    setWishes((prev) => {
      const idx = prev.findIndex((w) => w.id === savedWish.id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = savedWish;
        return next;
      }
      return [...prev, savedWish];
    });

    if (isFirstWish) {
      triggerFestiveConfetti("celebration");
    }
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    setQuickError(null);
    setQuickAdding(true);

    try {
      const res = await fetch(`/api/events/${event.slug}/wishes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category: "Other",
          priority: "nice_to_have",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setQuickError(json.error || "Could not add item");
        return;
      }
      setQuickTitle("");
      handleSaved(json.wish as WishlistItemRecord, Boolean(json.isFirstWish));
    } catch {
      setQuickError("Network error adding wish.");
    } finally {
      setQuickAdding(false);
    }
  };

  const handleDelete = async (wish: WishlistItemRecord) => {
    const res = await fetch(`/api/events/${event.slug}/wishes/${wish.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setWishes((prev) => prev.filter((w) => w.id !== wish.id));
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        buildAbsoluteUrl(`${basePath}/wishlist/${participant.id}`)
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <EventShell event={event} participant={participant} isAdmin={isAdmin} basePath={basePath}>
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
              {participant.display_name}&apos;s Christmas Wishes
            </h1>
            {wishes.length > 0 && (
              <p className="text-xs text-[#D8B66A] mt-1">
                Your Christmas wishlist is ready!
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8B66A]/35 px-3 py-1.5 text-xs font-medium text-[#D8B66A] hover:bg-[#D8B66A]/10 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Share"}
          </button>
        </div>

        {/* Clean Single-Row Quick Add */}
        <form
          onSubmit={handleQuickAdd}
          className="glass-emerald rounded-2xl p-3 flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Add a gift item..."
            aria-label="Quick add gift item"
            maxLength={140}
            className="flex-1 rounded-xl border border-[#D8B66A]/30 bg-[#07221B]/85 px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#D8B66A] focus:outline-none"
          />
          <div className="flex gap-2">
            <Button
              type="submit"
              variant="gold"
              size="md"
              loading={quickAdding}
              disabled={!quickTitle.trim()}
              className="flex-1 sm:flex-initial"
            >
              <Plus className="h-4 w-4" />
              Add Item
            </Button>
            <Button
              type="button"
              variant="emerald"
              size="md"
              aria-label="Add item with photo or details"
              onClick={() => {
                setEditingWish(null);
                setModalOpen(true);
              }}
            >
              <SlidersHorizontal className="h-4 w-4 text-[#D8B66A]" />
            </Button>
          </div>
        </form>

        {quickError && <p className="text-xs text-[#ffd2d2] px-2">{quickError}</p>}

        {wishes.length === 0 ? (
          <div className="glass-emerald rounded-3xl p-10 text-center space-y-4">
            <div className="text-4xl">🎁</div>
            <p className="font-serif text-2xl text-white">No wishes yet</p>
            <Button
              variant="gold"
              size="md"
              onClick={() => {
                setEditingWish(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Your First Wish
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishes.map((wish) => (
              <WishCard
                key={wish.id}
                wish={wish}
                currency={event.currency}
                canEdit
                onEdit={(w) => {
                  setEditingWish(w);
                  setModalOpen(true);
                }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      <WishFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eventSlug={event.slug}
        currency={event.currency}
        initialWish={editingWish}
        onSaved={handleSaved}
      />
    </EventShell>
  );
}
