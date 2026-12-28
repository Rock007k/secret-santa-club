"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ExternalLink,
  Gift,
  Pause,
  Play,
  RotateCcw,
  Search,
  Snowflake,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { SnowfallBackdrop } from "@/components/animations/SnowfallBackdrop";
import { MusicPlayer } from "@/components/layout/MusicPlayer";
import { WISH_CATEGORIES } from "@/constants/christmas";
import { formatCurrency } from "@/lib/utils";
import type { PublicEvent, WishlistItemWithOwner } from "@/types";

interface WishCloudExperienceProps {
  event: PublicEvent;
  wishes: WishlistItemWithOwner[];
  basePath?: string;
}

function hashSeed(str: string, salt: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

interface PositionedWish {
  wish: WishlistItemWithOwner;
  xPercent: number;
  yPercent: number;
  scale: number;
  duration: number;
  delay: number;
  dx1: number;
  dy1: number;
  dx2: number;
  dy2: number;
  dx3: number;
  dy3: number;
  rot1: number;
  rot2: number;
  rot3: number;
}

export function WishCloudExperience({ event, wishes, basePath = "" }: WishCloudExperienceProps) {
  const [paused, setPaused] = useState(false);
  const [seedOffset, setSeedOffset] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [hoveredWishId, setHoveredWishId] = useState<string | null>(null);
  const [tappedPreviewId, setTappedPreviewId] = useState<string | null>(null);
  const [selectedWish, setSelectedWish] = useState<WishlistItemWithOwner | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(120);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq) {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) setPaused(true);
    }
  }, []);

  const filteredWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wishes.filter((w) => {
      if (categoryFilter !== "All" && w.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.participant.display_name.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q)
      );
    });
  }, [wishes, searchQuery, categoryFilter]);

  // Progressive reveal for very large wish counts (hundreds of wishes)
  useEffect(() => {
    if (filteredWishes.length <= 120) {
      setVisibleLimit(filteredWishes.length);
      return;
    }
    setVisibleLimit(120);
    const timer = window.setInterval(() => {
      setVisibleLimit((prev) => {
        if (prev >= filteredWishes.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 60;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [filteredWishes.length]);

  const displayedWishes = useMemo(
    () => filteredWishes.slice(0, visibleLimit),
    [filteredWishes, visibleLimit]
  );

  // Jittered stratified distribution so snowflakes spread cleanly across the sky without clumping
  const positioned = useMemo<PositionedWish[]>(() => {
    const total = Math.max(1, displayedWishes.length);
    const cols = Math.max(3, Math.ceil(Math.sqrt(total * 1.4)));
    const rows = Math.max(2, Math.ceil(total / cols));

    return displayedWishes.map((wish, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);

      const cellWidth = 84 / cols;
      const cellHeight = 76 / rows;

      const jitterX = (hashSeed(wish.id, seedOffset + 11) - 0.5) * cellWidth * 0.65;
      const jitterY = (hashSeed(wish.id, seedOffset + 23) - 0.5) * cellHeight * 0.65;

      const xPercent = Math.min(90, Math.max(6, 8 + (col + 0.5) * cellWidth + jitterX));
      const yPercent = Math.min(86, Math.max(10, 10 + (row + 0.5) * cellHeight + jitterY));

      const scale = 0.9 + hashSeed(wish.id, seedOffset + 37) * 0.25;
      const duration = 12 + hashSeed(wish.id, seedOffset + 49) * 10;
      const delay = -hashSeed(wish.id, seedOffset + 61) * 12;

      return {
        wish,
        xPercent,
        yPercent,
        scale,
        duration,
        delay,
        dx1: Math.round((hashSeed(wish.id, seedOffset + 71) - 0.5) * 26),
        dy1: Math.round((hashSeed(wish.id, seedOffset + 73) - 0.5) * 22),
        dx2: Math.round((hashSeed(wish.id, seedOffset + 79) - 0.5) * 26),
        dy2: Math.round((hashSeed(wish.id, seedOffset + 83) - 0.5) * 22),
        dx3: Math.round((hashSeed(wish.id, seedOffset + 89) - 0.5) * 22),
        dy3: Math.round((hashSeed(wish.id, seedOffset + 97) - 0.5) * 20),
        rot1: Math.round((hashSeed(wish.id, seedOffset + 101) - 0.5) * 8),
        rot2: Math.round((hashSeed(wish.id, seedOffset + 103) - 0.5) * 8),
        rot3: Math.round((hashSeed(wish.id, seedOffset + 107) - 0.5) * 8),
      };
    });
  }, [displayedWishes, seedOffset]);

  const activePreviewId = hoveredWishId || tappedPreviewId;

  const handleSnowflakeActivate = (wish: WishlistItemWithOwner, isTouchLike: boolean) => {
    if (isTouchLike && tappedPreviewId !== wish.id) {
      setTappedPreviewId(wish.id);
      return;
    }
    setTappedPreviewId(null);
    setSelectedWish(wish);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#041611] via-[#0B3027] to-[#123D32] text-[#F8F3E8] flex flex-col">
      <SnowfallBackdrop snowCount={38} goldParticles={22} />

      {/* Atmospheric celestial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_15%,rgba(216,182,106,0.16),transparent_70%)]"
      />

      {/* Top Cloud Control Bar */}
      <header className="relative z-30 border-b border-[#D8B66A]/20 bg-[#07221B]/80 backdrop-blur-xl px-4 py-3 sm:px-6">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href={`${basePath}/dashboard`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="font-serif text-lg sm:text-xl font-semibold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#D8B66A]" />
                The Magical Wish Cloud
              </h1>
              <p className="text-[11px] text-[#F8F3E8]/65">
                {event.name} · {filteredWishes.length}{" "}
                {filteredWishes.length === 1 ? "floating wish" : "floating wishes"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#F8F3E8]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search wishes or names..."
                aria-label="Search wishes in cloud"
                className="w-44 sm:w-56 rounded-xl border border-[#D8B66A]/30 bg-[#0B3027]/85 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-white/45 focus:border-[#D8B66A] focus:outline-none"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter wish cloud by category"
              className="rounded-xl border border-[#D8B66A]/30 bg-[#0B3027]/85 px-2.5 py-1.5 text-xs text-white focus:border-[#D8B66A] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {WISH_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <Button
              type="button"
              variant="emerald"
              size="sm"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume cloud animation" : "Pause cloud animation"}
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {paused ? "Resume" : "Pause"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSeedOffset((s) => s + 17);
                setTappedPreviewId(null);
              }}
              aria-label="Reset cloud"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>

            <MusicPlayer />
          </div>
        </div>
      </header>

      {/* Sky Canvas */}
      <main
        className="relative z-10 flex-1 min-h-[75vh] w-full overflow-hidden touch-pan-y"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setTappedPreviewId(null);
          }
        }}
      >
        {wishes.length === 0 ? (
          <div className="h-full min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
            <div className="glass-emerald rounded-3xl p-8 sm:p-12 max-w-md space-y-4">
              <Snowflake className="h-12 w-12 text-[#D8B66A] mx-auto animate-spin" style={{ animationDuration: "14s" }} />
              <h2 className="font-serif text-2xl sm:text-3xl text-white">
                The sky is waiting for its first Christmas wish.
              </h2>
              <p className="text-sm text-[#F8F3E8]/75">
                Add a gift to your wishlist to release the first glowing snowflake into this celebration sky.
              </p>
              <Link href={`${basePath}/wishlist`}>
                <Button variant="gold" size="lg">
                  Add a Christmas Wish
                </Button>
              </Link>
            </div>
          </div>
        ) : filteredWishes.length === 0 ? (
          <div className="h-full min-h-[65vh] flex flex-col items-center justify-center p-6 text-center">
            <div className="glass-emerald rounded-3xl p-8 max-w-md space-y-3">
              <p className="font-serif text-2xl text-white">No Wishes Match That Filter</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("All");
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="relative w-full h-[78vh] min-h-[540px] max-w-[1600px] mx-auto"
            aria-label="Interactive Christmas Wish Cloud"
          >
            {positioned.map((node, index) => {
              const isActive = activePreviewId === node.wish.id;
              const styleVars = {
                left: `${node.xPercent}%`,
                top: `${node.yPercent}%`,
                "--float-duration": `${node.duration}s`,
                "--float-delay": `${node.delay}s`,
                "--dx1": `${node.dx1}px`,
                "--dy1": `${node.dy1}px`,
                "--dx2": `${node.dx2}px`,
                "--dy2": `${node.dy2}px`,
                "--dx3": `${node.dx3}px`,
                "--dy3": `${node.dy3}px`,
                "--rot1": `${node.rot1}deg`,
                "--rot2": `${node.rot2}deg`,
                "--rot3": `${node.rot3}deg`,
              } as React.CSSProperties;

              return (
                <motion.div
                  key={node.wish.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: Math.min(index * 0.025, 0.8),
                  }}
                  style={styleVars}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 animate-wish-float ${
                    paused || isActive ? "animate-wish-paused z-30" : "z-10"
                  }`}
                >
                  <div
                    className="relative flex flex-col items-center"
                    onMouseEnter={() => setHoveredWishId(node.wish.id)}
                    onMouseLeave={() => setHoveredWishId((prev) => (prev === node.wish.id ? null : prev))}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        const isTouch =
                          typeof window !== "undefined" &&
                          window.matchMedia?.("(hover: none)").matches;
                        e.stopPropagation();
                        handleSnowflakeActivate(node.wish, Boolean(isTouch));
                      }}
                      aria-label={`Wish: ${node.wish.title} by ${node.wish.participant.display_name}`}
                      style={{ transform: `scale(${isActive ? 1.18 : node.scale})` }}
                      className={`group relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] ${
                        isActive
                          ? "bg-[#D8B66A]/25 border-[#D8B66A] shadow-[0_0_32px_rgba(216,182,106,0.75)]"
                          : "bg-white/10 border-[#D8B66A]/40 backdrop-blur-md hover:border-[#D8B66A] shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
                      }`}
                    >
                      {/* Delicate snowflake filigree ring */}
                      <Snowflake
                        aria-hidden="true"
                        className="absolute inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)] text-white/25 pointer-events-none"
                      />

                      {node.wish.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={node.wish.image_url}
                          alt=""
                          className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border border-[#D8B66A]/60 relative z-10"
                        />
                      ) : (
                        <Gift className="h-5 w-5 sm:h-6 sm:w-6 text-[#D8B66A] relative z-10" />
                      )}
                    </button>

                    {/* Compact label when idle */}
                    {!isActive && (
                      <span className="mt-1.5 max-w-[120px] truncate rounded-full bg-[#07221B]/70 border border-white/10 px-2 py-0.5 text-[10px] font-medium text-[#F8F3E8]/85 pointer-events-none">
                        {node.wish.title}
                      </span>
                    )}

                    {/* Hover / Tap Preview Card */}
                    {isActive && (
                      <div
                        role="status"
                        className="mt-2 w-56 rounded-2xl border border-[#D8B66A]/55 bg-[#07221B]/95 p-3.5 shadow-2xl backdrop-blur-xl text-left z-40"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-white leading-snug line-clamp-2">
                            {node.wish.title}
                          </p>
                          {tappedPreviewId === node.wish.id && (
                            <button
                              type="button"
                              aria-label="Dismiss wish preview"
                              onClick={(e) => {
                                e.stopPropagation();
                                setTappedPreviewId(null);
                              }}
                              className="text-white/60 hover:text-white p-0.5 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-xs text-[#D8B66A]">
                          <span>{node.wish.participant.avatar}</span>
                          <span className="truncate font-medium">
                            Wish by {node.wish.participant.display_name}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-[#F8F3E8]/70">
                          <span>{node.wish.category}</span>
                          {node.wish.estimated_price !== null && (
                            <span className="text-[#D8B66A] font-semibold">
                              {formatCurrency(node.wish.estimated_price, event.currency)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTappedPreviewId(null);
                            setSelectedWish(node.wish);
                          }}
                          className="mt-2.5 w-full rounded-lg bg-[#D8B66A] py-1.5 text-[11px] font-semibold text-[#0B3027] hover:bg-[#e5c782] cursor-pointer"
                        >
                          Open Wish Details
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* Complete Wish Detail Modal */}
      <Modal
        open={Boolean(selectedWish)}
        onClose={() => setSelectedWish(null)}
        title={selectedWish?.title}
        subtitle={
          selectedWish
            ? `${selectedWish.participant.avatar} Wish by ${selectedWish.participant.display_name}`
            : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {selectedWish && (
          <div className="space-y-4">
            {selectedWish.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedWish.image_url}
                alt={selectedWish.title}
                className="w-full max-h-60 object-cover rounded-2xl border border-[#D8B66A]/25"
              />
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={selectedWish.priority === "must_have" ? "crimson" : "gold"}>
                {selectedWish.priority === "must_have" ? "Must Have" : "Nice to Have"}
              </Badge>
              <Badge variant="emerald">{selectedWish.category}</Badge>
              {selectedWish.estimated_price !== null && (
                <Badge variant="gold">
                  {formatCurrency(selectedWish.estimated_price, event.currency)}
                </Badge>
              )}
            </div>

            {selectedWish.description && (
              <p className="text-sm text-[#F8F3E8]/85 leading-relaxed">
                {selectedWish.description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {selectedWish.product_url && (
                <a
                  href={selectedWish.product_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="gold" className="w-full">
                    View Product Link
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              )}
              <Link
                href={`${basePath}/wishlist/${selectedWish.participant.id}`}
                className="flex-1"
              >
                <Button variant="outline" className="w-full">
                  <User className="h-4 w-4" />
                  Full Wishlist
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
