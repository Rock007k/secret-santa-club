"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { triggerFestiveConfetti } from "./ConfettiBurst";
import type { PublicParticipant } from "@/types";

interface SantaSleighRosterShowcaseProps {
  participants: PublicParticipant[];
}

const STARDUST = [
  { left: "12%", top: "28%", size: 8, delay: 0 },
  { left: "22%", top: "42%", size: 6, delay: 0.3 },
  { left: "34%", top: "22%", size: 9, delay: 0.7 },
  { left: "48%", top: "35%", size: 7, delay: 0.2 },
  { left: "62%", top: "18%", size: 8, delay: 0.9 },
  { left: "74%", top: "32%", size: 6, delay: 0.5 },
  { left: "86%", top: "24%", size: 9, delay: 1.1 },
  { left: "18%", top: "64%", size: 7, delay: 0.6 },
  { left: "54%", top: "58%", size: 6, delay: 0.4 },
  { left: "78%", top: "62%", size: 8, delay: 0.8 },
];

export function SantaSleighRosterShowcase({
  participants,
}: SantaSleighRosterShowcaseProps) {
  return (
    <section
      aria-label="Santa's Sleigh and Reindeer Roster"
      className="relative z-10 mt-14 sm:mt-20 pt-12 pb-20 border-t border-[#D8B66A]/20 overflow-hidden"
    >
      {/* Warm Moonlit Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-96 w-[820px] max-w-[95vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(216,182,106,0.22),rgba(18,61,50,0.2)_55%,transparent_75%)] blur-3xl"
      />

      <div className="mx-auto max-w-5xl px-4 space-y-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-1.5"
        >
          <p className="text-xs uppercase tracking-[0.26em] text-[#D8B66A] flex items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            On Santa&apos;s Sleigh Tonight
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-white">
            Santa &amp; His Reindeer Crew
          </h2>
        </motion.div>

        {/* High-Graphic Sleigh Showcase + Live Animations + Participant Name Tags */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto rounded-[2.2rem] overflow-hidden border-2 border-[#D8B66A]/45 bg-[#07221B] shadow-[0_35px_95px_-20px_rgba(0,0,0,0.85)]"
        >
          {/* Floating Sleigh Image with Subtle Motion */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="relative"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/santa-sleigh-reindeer.jpg"
              alt="Santa Claus riding an emerald sleigh with flying reindeer across the moonlit winter sky"
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-cover max-h-[540px]"
            />

            {/* Vignette for seamless dark emerald blend */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,34,27,0.12)_0%,transparent_35%,rgba(7,34,27,0.88)_100%)]"
            />

            {/* Animated Golden Stardust & Magic Shimmer Over Artwork */}
            {STARDUST.map((dot, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                animate={{
                  opacity: [0.2, 1, 0.2],
                  scale: [0.7, 1.5, 0.7],
                  x: [0, -12, 0],
                  y: [0, -8, 0],
                }}
                transition={{
                  duration: 2.6 + (idx % 3) * 0.6,
                  repeat: Infinity,
                  delay: dot.delay,
                  ease: "easeInOut",
                }}
                style={{
                  left: dot.left,
                  top: dot.top,
                  width: dot.size,
                  height: dot.size,
                }}
                className="pointer-events-none absolute rounded-full bg-[#FFF2B2] shadow-[0_0_16px_4px_#D8B66A] mix-blend-screen motion-reduce:hidden"
              />
            ))}
          </motion.div>

          {/* Animated Participant Names Riding with Santa */}
          <div className="relative z-10 px-4 pb-6 pt-3 sm:px-8 sm:pb-8 bg-[#07221B]/80 backdrop-blur-md border-t border-[#D8B66A]/25">
            {participants.length === 0 ? (
              <p className="text-sm text-[#F8F3E8]/75">
                Pick your name above to hop onto Santa&apos;s sleigh! 🛷
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                {participants.map((person, idx) => (
                  <motion.div
                    key={person.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: Math.min(idx * 0.06, 0.5) }}
                    animate={{ y: [0, -5, 0] }}
                    whileHover={{ scale: 1.1, y: -6 }}
                  >
                    <Link
                      href={`/wishlist/${person.id}`}
                      onClick={() => triggerFestiveConfetti("subtle")}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D8B66A]/55 bg-gradient-to-r from-[#123D32] to-[#0B3027] px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(216,182,106,0.22)] hover:border-[#FFF2B2] transition-all"
                    >
                      <span className="text-lg">{person.avatar}</span>
                      <span>{person.display_name}</span>
                      <span className="text-xs text-[#D8B66A]" aria-hidden="true">
                        ✦
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
