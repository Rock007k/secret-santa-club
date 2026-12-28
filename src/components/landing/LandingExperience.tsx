"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CloudSnow,
  Gift,
  Heart,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SnowfallBackdrop } from "@/components/animations/SnowfallBackdrop";
import { ChristmasTreeSvg } from "@/components/animations/ChristmasTreeSvg";
import type { PublicEvent } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface LandingExperienceProps {
  publicEvents: PublicEvent[];
}

const DEMO_WISHES = [
  { id: 1, title: "Cashmere Scarf", owner: "Maya", icon: "🧣", x: "12%", y: "18%" },
  { id: 2, title: "Pour-Over Kettle", owner: "Liam", icon: "☕", x: "72%", y: "15%" },
  { id: 3, title: "Vinyl Record", owner: "Elena", icon: "🎵", x: "38%", y: "48%" },
  { id: 4, title: "Scented Candle", owner: "Noah", icon: "🕯️", x: "78%", y: "62%" },
  { id: 5, title: "Artisan Chocolates", owner: "Priya", icon: "🍫", x: "18%", y: "72%" },
];

export function LandingExperience({ publicEvents }: LandingExperienceProps) {
  const router = useRouter();
  const [introVisible, setIntroVisible] = useState(true);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [joinInput, setJoinInput] = useState("");
  const [hoveredDemoId, setHoveredDemoId] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroVisible(false), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinInput.trim();
    if (!cleaned) return;
    // Accept either full URL (/e/slug) or slug directly
    const match = cleaned.match(/\/e\/([a-zA-Z0-9-]+)/);
    const slug = (match ? match[1] : cleaned).toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!slug) return;
    setJoinModalOpen(false);
    router.push(`/e/${slug}`);
  };

  return (
    <div className="relative min-h-screen bg-christmas-night text-[#F8F3E8]">
      <SnowfallBackdrop snowCount={30} goldParticles={16} />

      {/* Brief Magical Entrance with Skip Option */}
      <AnimatePresence>
        {introVisible && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07221B] px-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D8B66A]/15 border border-[#D8B66A]/45 text-[#D8B66A] shadow-[0_0_40px_rgba(216,182,106,0.3)]">
                <Sparkles className="h-8 w-8" />
              </div>
              <p className="text-xs uppercase tracking-[0.28em] text-[#D8B66A]">
                The Magic of Giving
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-white">
                The Secret Santa Club
              </h2>
            </motion.div>
            <button
              type="button"
              onClick={() => setIntroVisible(false)}
              className="mt-8 rounded-full border border-[#D8B66A]/35 px-4 py-1.5 text-xs text-[#F8F3E8]/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Skip Intro
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <SiteHeader />

      {/* HERO SECTION */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D8B66A]/35 bg-[#D8B66A]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-[#D8B66A]">
              <Sparkles className="h-3.5 w-3.5" />
              THE MAGIC OF GIVING
            </span>

            <h1 className="mt-6 font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-white leading-[1.05]">
              The Secret Santa Club
            </h1>

            <p className="mt-6 max-w-2xl mx-auto lg:mx-0 text-lg sm:text-xl text-[#F8F3E8]/85 leading-relaxed">
              Make a wish. Spread some magic. Let Christmas bring everyone a little closer.
            </p>

            <p className="mt-4 max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-[#F8F3E8]/68 leading-relaxed">
              Built for teams, families, and friend groups of 5 to 100+. Create a private celebration in seconds, share wishlists effortlessly, release floating wishes into the Wish Cloud, and run a fair automatic Secret Santa draw.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link href="/create-event" className="w-full sm:w-auto">
                <Button size="lg" variant="gold" className="w-full sm:w-auto">
                  Create Your Christmas Event
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setJoinModalOpen(true)}
                className="w-full sm:w-auto"
              >
                Join an Event
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 border-t border-[#D8B66A]/20 pt-6">
              <div>
                <p className="font-serif text-2xl font-semibold text-[#D8B66A]">Zero Sign-Up</p>
                <p className="text-xs text-[#F8F3E8]/65 mt-0.5">No passwords required for guests</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#D8B66A]">Wish Cloud</p>
                <p className="text-xs text-[#F8F3E8]/65 mt-0.5">Every gift floats as a snowflake</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#D8B66A]">True Secret</p>
                <p className="text-xs text-[#F8F3E8]/65 mt-0.5">Cryptographic fair draw</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="lg:col-span-5 relative flex items-center justify-center"
          >
            {/* Floating gift card accents */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute top-6 left-0 z-20 glass-emerald rounded-2xl px-4 py-3 items-center gap-3 shadow-xl"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B83232]/25 text-lg">
                🎁
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Wish Added</p>
                <p className="text-[11px] text-[#D8B66A]">Pour-Over Coffee Set</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              className="hidden sm:flex absolute bottom-10 right-0 z-20 glass-emerald rounded-2xl px-4 py-3 items-center gap-3 shadow-xl"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8B66A]/20 text-lg">
                ❄️
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Secret Draw Ready</p>
                <p className="text-[11px] text-[#F8F3E8]/70">Every Santa uniquely paired</p>
              </div>
            </motion.div>

            <ChristmasTreeSvg className="w-72 h-80 sm:w-88 sm:h-96" />
          </motion.div>
        </div>
      </section>

      {/* SECTION 1: HOW IT WORKS */}
      <section className="relative z-10 border-t border-[#D8B66A]/15 bg-[#07221B]/55 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.22em] text-[#D8B66A]">How It Works</p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-white">
              From Invitation to Gift Exchange in Minutes
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              {
                step: "01",
                icon: Wand2,
                title: "Create Your Event",
                desc: "Set your gift budget, exchange date, and welcome note to receive a private invite link.",
              },
              {
                step: "02",
                icon: Users,
                title: "Friends Join Fast",
                desc: "Participants pick a display name and festive avatar—no passwords or downloads needed.",
              },
              {
                step: "03",
                icon: Heart,
                title: "Craft Wishlists",
                desc: "Everyone adds gifts with photos, links, categories, prices, and priority levels.",
              },
              {
                step: "04",
                icon: Gift,
                title: "Draw & Celebrate",
                desc: "Release the Wish Cloud and run the fair Secret Santa draw with zero self-matches.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="glass-emerald rounded-3xl p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D8B66A]/15 border border-[#D8B66A]/35 text-[#D8B66A]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-serif text-xl text-[#D8B66A]/60">{item.step}</span>
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#F8F3E8]/72 leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2 & 3: CREATE YOUR WISHLIST + EXPLORE EVERYONE'S WISHES */}
      <section className="relative z-10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-emerald rounded-3xl p-8 sm:p-10 flex flex-col justify-between"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#D8B66A]">
                <Heart className="h-3.5 w-3.5" /> Create Your Wishlist
              </span>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-white">
                Thoughtful Wishes, Beautifully Organized
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#F8F3E8]/75 leading-relaxed">
                Add unlimited gift ideas with uploaded inspiration images, product links, categories, estimated prices, and Must Have vs. Nice to Have priority tags. Share your personal wishlist anywhere—including WhatsApp.
              </p>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#07221B]/80 border border-[#D8B66A]/20 p-4">
                <span className="text-xs font-semibold text-[#D8B66A]">Must Have</span>
                <p className="mt-1 font-medium text-white text-sm">Warm Wool Throw Blanket</p>
                <p className="text-xs text-[#F8F3E8]/60 mt-1">Home & Lifestyle · $45</p>
              </div>
              <div className="rounded-2xl bg-[#07221B]/80 border border-[#D8B66A]/20 p-4">
                <span className="text-xs font-semibold text-[#f5a5a5]">Nice to Have</span>
                <p className="mt-1 font-medium text-white text-sm">Matcha Whisk Set</p>
                <p className="text-xs text-[#F8F3E8]/60 mt-1">Experiences · $28</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass-emerald rounded-3xl p-8 sm:p-10 flex flex-col justify-between"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#D8B66A]">
                <Users className="h-3.5 w-3.5" /> Explore Everyone&apos;s Wishes
              </span>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-white">
                A Shared Celebration Dashboard
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#F8F3E8]/75 leading-relaxed">
                Browse every guest&apos;s wishlist in sleek Grid or List views, search instantly by participant name or gift title, track the live countdown to gift exchange day, and keep up with festive event activity.
              </p>
            </div>
            <div className="mt-8 space-y-2.5">
              {[
                { name: "Elena R.", avatar: "🦌", count: 4, status: "Wishlist Ready" },
                { name: "Marcus T.", avatar: "🎅", count: 3, status: "Wishlist Ready" },
                { name: "Priya S.", avatar: "❄️", count: 5, status: "Wishlist Ready" },
              ].map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between rounded-2xl bg-[#07221B]/80 border border-[#D8B66A]/15 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{row.avatar}</span>
                    <div>
                      <p className="text-sm font-medium text-white">{row.name}</p>
                      <p className="text-xs text-[#F8F3E8]/60">{row.count} wishes submitted</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#D8B66A]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#D8B66A]">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 4: EXPERIENCE THE WISH CLOUD */}
      <section className="relative z-10 border-y border-[#D8B66A]/15 bg-[#07221B]/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#D8B66A]">
                <CloudSnow className="h-3.5 w-3.5" /> Signature Feature
              </span>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-white">
                Release the Christmas Wishes into the Sky
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#F8F3E8]/78 leading-relaxed">
                Every gift wish floats gently across an illuminated winter sky as a glowing snowflake. Hover or tap any snowflake to see whose wish it is, pause the sky, filter by category, and open complete gift details.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs text-[#F8F3E8]/75">
                <span className="rounded-full border border-[#D8B66A]/30 px-3 py-1">
                  Hover &amp; Tap Interactive
                </span>
                <span className="rounded-full border border-[#D8B66A]/30 px-3 py-1">
                  GPU-Accelerated Motion
                </span>
                <span className="rounded-full border border-[#D8B66A]/30 px-3 py-1">
                  Reduced-Motion Accessible
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-80 sm:h-96 rounded-3xl border border-[#D8B66A]/30 bg-gradient-to-b from-[#071D18] via-[#0B3027] to-[#123D32] overflow-hidden shadow-2xl p-6">
                <div className="flex items-center justify-between text-xs text-[#F8F3E8]/70">
                  <span>Interactive Wish Cloud Preview</span>
                  <span className="text-[#D8B66A]">Hover any snowflake</span>
                </div>

                {DEMO_WISHES.map((item, index) => {
                  const isHovered = hoveredDemoId === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setHoveredDemoId(item.id)}
                      onMouseLeave={() => setHoveredDemoId(null)}
                      onClick={() => setHoveredDemoId(isHovered ? null : item.id)}
                      animate={
                        isHovered
                          ? { scale: 1.12 }
                          : { y: [0, -10, 4, 0], x: [0, 6, -5, 0] }
                      }
                      transition={{
                        duration: 7 + index,
                        repeat: isHovered ? 0 : Infinity,
                        ease: "easeInOut",
                      }}
                      style={{ left: item.x, top: item.y }}
                      className="absolute flex flex-col items-center cursor-pointer focus-visible:outline-none"
                    >
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-full border backdrop-blur-md transition-all ${
                          isHovered
                            ? "bg-[#D8B66A]/25 border-[#D8B66A] shadow-[0_0_28px_rgba(216,182,106,0.6)]"
                            : "bg-white/10 border-[#D8B66A]/35 shadow-lg"
                        }`}
                      >
                        <span className="text-2xl">{item.icon}</span>
                      </div>
                      {isHovered ? (
                        <div className="mt-2 rounded-xl bg-[#07221B]/95 border border-[#D8B66A]/45 px-3 py-1.5 text-left shadow-xl whitespace-nowrap z-30">
                          <p className="text-xs font-semibold text-white">{item.title}</p>
                          <p className="text-[11px] text-[#D8B66A]">Wish by {item.owner}</p>
                        </div>
                      ) : (
                        <span className="mt-1.5 text-[11px] text-[#F8F3E8]/75 bg-[#07221B]/60 px-2 py-0.5 rounded-full">
                          {item.title}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: SECRET SANTA DRAWING + PUBLIC EVENTS */}
      <section className="relative z-10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-emerald rounded-3xl p-8 sm:p-12 grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#D8B66A]">
                <Lock className="h-3.5 w-3.5" /> Cryptographic Secret Santa Draw
              </span>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-white">
                Fair, Private, and Effortless Gift Assignments
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#F8F3E8]/78 leading-relaxed">
                Our server-side derangement algorithm guarantees every participant gives and receives exactly one gift—never drawing themselves, respecting custom exclusion pairs, and keeping Secret Santa identities locked until reveal day.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#07221B]/85 border border-[#D8B66A]/20 p-4">
                <ShieldCheck className="h-6 w-6 text-[#D8B66A]" />
                <p className="mt-3 font-semibold text-white text-sm">Exclusion Rules</p>
                <p className="mt-1 text-xs text-[#F8F3E8]/65">
                  Prevent partners or managers from drawing each other.
                </p>
              </div>
              <div className="rounded-2xl bg-[#07221B]/85 border border-[#D8B66A]/20 p-4">
                <Gift className="h-6 w-6 text-[#B83232]" />
                <p className="mt-3 font-semibold text-white text-sm">Private Reveal</p>
                <p className="mt-1 text-xs text-[#F8F3E8]/65">
                  Each guest unwraps only their own recipient.
                </p>
              </div>
            </div>
          </div>

          {publicEvents.length > 0 && (
            <div className="mt-16">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-serif text-2xl font-semibold text-white">
                  Open Public Celebrations
                </h3>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {publicEvents.map((ev) => (
                  <Link
                    key={ev.id}
                    href={`/e/${ev.slug}`}
                    className="glass-emerald rounded-2xl p-5 hover:border-[#D8B66A]/60 transition-all group"
                  >
                    <p className="font-serif text-xl font-semibold text-white group-hover:text-[#D8B66A] transition-colors">
                      {ev.name}
                    </p>
                    <p className="text-xs text-[#F8F3E8]/65 mt-1 line-clamp-2">
                      {ev.description || "Join this festive Secret Santa celebration."}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs text-[#D8B66A]">
                      <span>
                        Budget: {formatCurrency(ev.minimum_budget, ev.currency)} –{" "}
                        {formatCurrency(ev.maximum_budget, ev.currency)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        Open <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6: FINAL CTA */}
      <section className="relative z-10 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-3xl border border-[#D8B66A]/35 bg-gradient-to-br from-[#123D32] via-[#0B3027] to-[#07221B] p-10 sm:p-14 text-center shadow-2xl">
          <p className="text-xs uppercase tracking-[0.24em] text-[#D8B66A]">
            Ready to Begin?
          </p>
          <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-white">
            Bring Everyone Closer This Christmas
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-[#F8F3E8]/78">
            Launch your event in under a minute and invite your friends, family, or team with a single link.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/create-event">
              <Button size="lg" variant="gold">
                Create Your Christmas Event
              </Button>
            </Link>
            <Button size="lg" variant="outline" onClick={() => setJoinModalOpen(true)}>
              Join with Invitation Link
            </Button>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-[#D8B66A]/15 py-8 px-4 text-center text-xs text-[#F8F3E8]/60">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>The Secret Santa Club — Make a wish. Spread some magic.</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setTermsModalOpen(true)}
              className="hover:text-[#D8B66A] transition-colors cursor-pointer"
            >
              Privacy Notice &amp; Participation Terms
            </button>
            <Link href="/create-event" className="hover:text-[#D8B66A] transition-colors">
              Host an Event
            </Link>
          </div>
        </div>
      </footer>

      {/* Join by Event Code / Link Modal */}
      <Modal
        open={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        title="Join a Christmas Celebration"
        subtitle="Paste your event invitation URL or enter the event code (slug)."
      >
        <form onSubmit={handleJoinSubmit} className="space-y-4">
          <div>
            <label htmlFor="event-slug-input" className="block text-sm font-medium mb-1.5">
              Invitation Link or Event Slug
            </label>
            <input
              id="event-slug-input"
              type="text"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)}
              placeholder="e.g. christmas-office-2026 or https://.../e/christmas-office-2026"
              className="w-full rounded-xl border border-[#D8B66A]/35 bg-[#07221B] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setJoinModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold">
              Go to Celebration
            </Button>
          </div>
        </form>
      </Modal>

      {/* Privacy & Terms Modal */}
      <Modal
        open={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        title="Privacy Notice & Participation Terms"
      >
        <div className="space-y-3 text-sm text-[#F8F3E8]/80 leading-relaxed">
          <p>
            <strong>Minimal Data Collection:</strong> Participants join using only a display name and avatar—no email address or password is required.
          </p>
          <p>
            <strong>Cryptographic Session Security:</strong> Your participant session and organizer credentials are stored as hashed tokens via secure HttpOnly cookies and are never exposed publicly.
          </p>
          <p>
            <strong>Secret Santa Confidentiality:</strong> Individual Secret Santa pairings are strictly restricted on the server so participants only see the person they are gifting to.
          </p>
          <p>
            <strong>Community Guidelines:</strong> Please keep wishlist items, uploaded images, and product links appropriate for all event guests. Event organizers may moderate or remove inappropriate entries.
          </p>
        </div>
      </Modal>
    </div>
  );
}
