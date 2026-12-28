"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  LayoutDashboard,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { FESTIVE_AVATARS } from "@/constants/christmas";
import { Button } from "@/components/ui/Button";
import { CountdownTimer } from "@/components/layout/CountdownTimer";
import { MusicPlayer } from "@/components/layout/MusicPlayer";
import { SnowfallBackdrop } from "@/components/animations/SnowfallBackdrop";
import { ChristmasLightsGarland } from "@/components/animations/ChristmasLightsGarland";
import { SantaSleighAnimation } from "@/components/animations/SantaSleighAnimation";
import {
  FunkyChristmasCrew,
  PeekingChristmasMascot,
} from "@/components/animations/FunkyChristmasCharacters";
import {
  AnimatedChristmasTreeCard,
  OpeningChristmasTreeIntro,
} from "@/components/animations/GiantChristmasTreeShowcase";
import { SantaSleighRosterShowcase } from "@/components/animations/SantaSleighRosterShowcase";
import { AnimatePresence, motion } from "framer-motion";
import { triggerFestiveConfetti } from "@/components/animations/ConfettiBurst";
import { WishCard } from "@/components/wishlist/WishCard";
import { WishFormModal } from "@/components/wishlist/WishFormModal";
import { formatCurrency } from "@/lib/utils";
import type { PublicEvent, PublicParticipant, WishlistItemRecord } from "@/types";

interface FriendsHomeClientProps {
  event: PublicEvent;
  participants: PublicParticipant[];
  totalWishCount: number;
  currentParticipant: PublicParticipant | null;
  initialMyWishes: WishlistItemRecord[];
}

export function FriendsHomeClient({
  event,
  participants: initialParticipants,
  totalWishCount,
  currentParticipant: initialCurrent,
  initialMyWishes,
}: FriendsHomeClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const recoverToken = searchParams.get("recover");

  const [participants, setParticipants] = useState<PublicParticipant[]>(initialParticipants);
  const [activePerson, setActivePerson] = useState<PublicParticipant | null>(initialCurrent);
  const [myWishes, setMyWishes] = useState<WishlistItemRecord[]>(initialMyWishes);
  const [selectingMode, setSelectingMode] = useState(!initialCurrent);

  const [displayName, setDisplayName] = useState("");
  const [avatar, setAvatar] = useState<string>(FESTIVE_AVATARS[0]);
  const [joining, setJoining] = useState(false);
  const [recovering, setRecovering] = useState(Boolean(recoverToken));
  const [showTreeIntro, setShowTreeIntro] = useState(() => {
    if (recoverToken) return false;
    if (typeof window !== "undefined") {
      try {
        return sessionStorage.getItem("ssc_intro_seen") !== "1";
      } catch {
        return true;
      }
    }
    return true;
  });
  const [error, setError] = useState<string | null>(null);

  const dismissIntro = () => {
    setShowTreeIntro(false);
    try {
      sessionStorage.setItem("ssc_intro_seen", "1");
    } catch {
      // ignore
    }
  };

  // Quick-add wishlist state
  const [quickTitle, setQuickTitle] = useState("");
  const [quickAdding, setQuickAdding] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWish, setEditingWish] = useState<WishlistItemRecord | null>(null);

  useEffect(() => {
    if (!recoverToken) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/events/${event.slug}/participants/recover`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: recoverToken }),
        });
        if (!active) return;
        if (res.ok) {
          router.replace("/");
          router.refresh();
          return;
        }
      } catch {
        // ignore
      } finally {
        if (active) setRecovering(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [recoverToken, event.slug, router]);

  const loadMyWishes = async () => {
    try {
      const res = await fetch(`/api/events/${event.slug}/participants/me`);
      if (res.ok) {
        const json = await res.json();
        setMyWishes(json.wishes || []);
      }
    } catch {
      // ignore
    }
  };

  const handleSelectExisting = async (person: PublicParticipant) => {
    setError(null);
    setJoining(true);
    try {
      const res = await fetch(`/api/events/${event.slug}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: person.id }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not select name.");
        return;
      }
      setActivePerson(json.participant);
      setSelectingMode(false);
      await loadMyWishes();
      triggerFestiveConfetti("subtle");
    } catch {
      setError("Network error selecting name.");
    } finally {
      setJoining(false);
    }
  };

  const handleNewNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (!trimmed) return;
    setError(null);
    setJoining(true);

    try {
      const res = await fetch(`/api/events/${event.slug}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: trimmed, avatar }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to continue.");
        return;
      }
      const chosen = json.participant as PublicParticipant;
      setActivePerson(chosen);
      setParticipants((prev) =>
        prev.some((p) => p.id === chosen.id) ? prev : [...prev, chosen]
      );
      setSelectingMode(false);
      setDisplayName("");
      await loadMyWishes();
      triggerFestiveConfetti("celebration");
    } catch {
      setError("Network error while checking in.");
    } finally {
      setJoining(false);
    }
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    setError(null);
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
        setError(json.error || "Could not add wish.");
        return;
      }
      setQuickTitle("");
      const saved = json.wish as WishlistItemRecord;
      setMyWishes((prev) => [...prev, saved]);
      if (json.isFirstWish) {
        triggerFestiveConfetti("celebration");
      }
    } catch {
      setError("Network error adding wish.");
    } finally {
      setQuickAdding(false);
    }
  };

  const handleModalSaved = (savedWish: WishlistItemRecord, isFirstWish: boolean) => {
    setMyWishes((prev) => {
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

  const handleDeleteWish = async (wish: WishlistItemRecord) => {
    const res = await fetch(`/api/events/${event.slug}/wishes/${wish.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMyWishes((prev) => prev.filter((w) => w.id !== wish.id));
    }
  };

  if (recovering) {
    return (
      <div className="min-h-screen bg-christmas-night flex items-center justify-center p-6 text-center">
        <div className="glass-emerald rounded-3xl p-8 max-w-sm w-full">
          <Sparkles className="h-8 w-8 text-[#D8B66A] mx-auto animate-pulse" />
          <h2 className="font-serif text-2xl text-white mt-3">Entering The Secret Santa Club…</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-christmas-night text-[#F8F3E8] overflow-hidden">
      <AnimatePresence>
        {showTreeIntro && (
          <OpeningChristmasTreeIntro onFinish={dismissIntro} />
        )}
      </AnimatePresence>
      <ChristmasLightsGarland />
      <SnowfallBackdrop snowCount={18} goldParticles={8} />

      {/* Santa & Reindeer Sledging Over Snowy Hills */}
      <SantaSleighAnimation />

      {/* Minimal Header with ONE Dashboard Button */}
      <header className="sticky top-0 z-40 border-b border-[#D8B66A]/20 bg-[#0B3027]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <motion.span
              animate={{ rotate: [0, 12, -12, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8B66A]/15 border border-[#D8B66A]/40 text-xl"
            >
              🎅
            </motion.span>
            <div>
              <span className="font-serif text-lg font-semibold text-white block leading-none">
                The Secret Santa Club
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D8B66A]/85 hidden sm:block mt-0.5">
                Make a wish. Spread some magic.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <MusicPlayer />
            <Link href="/dashboard">
              <Button variant="gold" size="sm">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-10 pb-6 sm:px-6 lg:pt-16">
        {/* Bouncing Side Ornaments */}
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, -14, 0], rotate: [-12, 8, -12] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          className="hidden xl:block absolute -left-6 top-28 text-5xl drop-shadow-xl select-none"
        >
          🔔
        </motion.div>
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, 14, 0], rotate: [12, -10, 12] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="hidden xl:block absolute -right-6 top-24 text-5xl drop-shadow-xl select-none"
        >
          🦌
        </motion.div>

        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Left: Animated Christmas Tree + Countdown */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            className="lg:col-span-5 space-y-5 text-center lg:text-left"
          >
            <AnimatedChristmasTreeCard compact />

            <div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
                The Secret Santa Club
              </h1>
              <p className="mt-2 text-sm text-[#D8B66A]">
                Budget: {formatCurrency(event.minimum_budget, event.currency)} –{" "}
                {formatCurrency(event.maximum_budget, event.currency)} · {participants.length} joined ·{" "}
                {totalWishCount} wishes
              </p>
            </div>

            <CountdownTimer
              targetDate={event.exchange_date}
              label="Gift Exchange · Wednesday 4:00 PM"
            />
          </motion.div>

          {/* Right: Select Name & Add/Edit 5-10 Wishes + ONE Dashboard Button */}
          <motion.div
            initial={{ opacity: 0, x: 24, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.08 }}
            className="lg:col-span-7"
          >
            {selectingMode || !activePerson ? (
              <div className="glass-emerald rounded-3xl p-6 sm:p-9 space-y-6 shadow-2xl relative">
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: [0, 12, -12, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -top-5 -right-3 text-4xl drop-shadow-lg select-none"
                >
                  🎄
                </motion.span>

                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D8B66A]">
                    Step 1 · Pick Your Name
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-semibold text-white">
                    Who&apos;s Making a Wish?
                  </h2>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-[#B83232]/50 bg-[#B83232]/20 px-4 py-3 text-sm text-[#ffd2d2]"
                  >
                    {error}
                  </div>
                )}

                {participants.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#F8F3E8]/75 font-medium">
                      Click your name if you&apos;re already on the list:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {participants.map((person) => (
                        <motion.button
                          key={person.id}
                          type="button"
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          disabled={joining}
                          onClick={() => handleSelectExisting(person)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-[#D8B66A]/35 bg-[#07221B]/80 px-4 py-2.5 text-sm font-medium text-white hover:border-[#D8B66A] hover:bg-[#123D32] transition-all cursor-pointer"
                        >
                          <span className="text-lg">{person.avatar}</span>
                          <span>{person.display_name}</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {event.status === "open" ? (
                  <form
                    onSubmit={handleNewNameSubmit}
                    className="space-y-4 pt-2 border-t border-white/10"
                  >
                    <div>
                      <label htmlFor="friend-name" className="block text-sm font-medium mb-1.5">
                        {participants.length > 0 ? "Or enter your name:" : "Enter your name:"}
                      </label>
                      <input
                        id="friend-name"
                        type="text"
                        required
                        maxLength={80}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Alex"
                        className="w-full rounded-xl border border-[#D8B66A]/35 bg-[#07221B]/85 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-xs text-[#F8F3E8]/70 mb-2">Pick an avatar</span>
                      <div className="grid grid-cols-8 gap-2">
                        {FESTIVE_AVATARS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setAvatar(emoji)}
                            aria-label={`Select avatar ${emoji}`}
                            aria-pressed={avatar === emoji}
                            className={`h-10 rounded-xl text-xl flex items-center justify-center transition-all cursor-pointer ${
                              avatar === emoji
                                ? "bg-[#D8B66A]/25 border-2 border-[#D8B66A] scale-105"
                                : "bg-[#07221B]/70 border border-white/10 hover:border-[#D8B66A]/45"
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="gold"
                      size="lg"
                      className="w-full"
                      loading={joining}
                      disabled={!displayName.trim()}
                    >
                      Continue to My Wishlist
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                ) : (
                  <p className="text-sm text-[#ffd2d2]">
                    New sign-ups are closed, but you can select your name above or view the Dashboard.
                  </p>
                )}
              </div>
            ) : (
              <div className="glass-emerald rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D8B66A]/20 border border-[#D8B66A]/45 text-2xl">
                      {activePerson.avatar}
                    </span>
                    <div>
                      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                        {activePerson.display_name}&apos;s Wishlist
                      </h2>
                      <p className="text-xs text-[#D8B66A]">
                        {myWishes.length} / 5–10 wishes added
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectingMode(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs text-[#F8F3E8]/80 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Switch Name
                  </button>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#B83232]/50 bg-[#B83232]/20 px-3.5 py-2 text-xs text-[#ffd2d2]"
                  >
                    {error}
                  </div>
                )}

                {/* Quick-Add Bar for 5-10 Items */}
                <form onSubmit={handleQuickAdd} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder="Add a wish (e.g. Cozy Hoodie, Headphones)..."
                    aria-label="Quick add gift item"
                    maxLength={140}
                    className="flex-1 rounded-xl border border-[#D8B66A]/35 bg-[#07221B]/85 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-[#D8B66A] focus:outline-none"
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

                {/* Own Wishes List (Editable!) */}
                {myWishes.length === 0 ? (
                  <div className="rounded-2xl bg-[#07221B]/60 border border-white/10 p-6 text-center space-y-3">
                    <p className="text-sm text-[#F8F3E8]/80">
                      Add 5 to 10 things you&apos;d love for Christmas!
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingWish(null);
                        setModalOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Add First Wish
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 max-h-[380px] overflow-y-auto pr-1">
                    {myWishes.map((wish) => (
                      <WishCard
                        key={wish.id}
                        wish={wish}
                        currency={event.currency}
                        canEdit
                        onEdit={(w) => {
                          setEditingWish(w);
                          setModalOpen(true);
                        }}
                        onDelete={handleDeleteWish}
                      />
                    ))}
                  </div>
                )}

                {/* ONE Dashboard Button */}
                <div className="pt-2 border-t border-white/10">
                  <Link href="/dashboard" className="block">
                    <Button variant="crimson" size="lg" className="w-full">
                      <LayoutDashboard className="h-5 w-5" />
                      Open All Wishes Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Funky Interactive Christmas Crew */}
        <div className="mt-14 space-y-2 text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D8B66A]/85">
            Tap or Hover Our North Pole Crew
          </p>
          <FunkyChristmasCrew />
        </div>
      </main>

      {/* High-Graphic Santa Sleigh & Reindeer Showing All Participants */}
      <SantaSleighRosterShowcase participants={participants} />

      <PeekingChristmasMascot emoji="🎅" label="Ho Ho Ho! Merry Christmas!" side="right" />

      <WishFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eventSlug={event.slug}
        currency={event.currency}
        initialWish={editingWish}
        onSaved={handleModalSaved}
      />
    </div>
  );
}
