"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

interface CharacterSpec {
  id: string;
  emoji: string;
  name: string;
  quip: string;
  accent: string;
  bg: string;
}

const CHARACTERS: CharacterSpec[] = [
  {
    id: "cool-santa",
    emoji: "🎅",
    name: "DJ Santa",
    quip: "Ho Ho Ho! Drop your wishes!",
    accent: "border-[#B83232]/60",
    bg: "bg-[#B83232]/20",
  },
  {
    id: "funky-elf",
    emoji: "🧝",
    name: "Jingle Elf",
    quip: "Wrapping magic 24/7!",
    accent: "border-[#34d399]/50",
    bg: "bg-[#123D32]/80",
  },
  {
    id: "disco-reindeer",
    emoji: "🦌",
    name: "Rudolph",
    quip: "Follow the glowing nose!",
    accent: "border-[#D8B66A]/60",
    bg: "bg-[#D8B66A]/15",
  },
  {
    id: "grooving-snowman",
    emoji: "⛄",
    name: "Frosty",
    quip: "Stay cozy & festive!",
    accent: "border-white/40",
    bg: "bg-white/10",
  },
  {
    id: "gingerbread",
    emoji: "🍪",
    name: "Gingy",
    quip: "Sweetest wish wins!",
    accent: "border-[#D8B66A]/55",
    bg: "bg-[#7c4d25]/35",
  },
  {
    id: "winter-penguin",
    emoji: "🐧",
    name: "Pip",
    quip: "Chillin' in the Wish Cloud!",
    accent: "border-[#93c5fd]/45",
    bg: "bg-[#0f3947]/50",
  },
];

/**
 * Interactive funky Christmas crew strip for headers, dashboards, and footers.
 */
export function FunkyChristmasCrew({ compact = false }: { compact?: boolean }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 ${
        compact ? "py-1" : "py-3"
      }`}
      aria-label="Festive Christmas characters"
    >
      {CHARACTERS.map((char, idx) => {
        const isActive = activeId === char.id;
        return (
          <motion.button
            key={char.id}
            type="button"
            onClick={() => setActiveId(isActive ? null : char.id)}
            onMouseEnter={() => setActiveId(char.id)}
            onMouseLeave={() => setActiveId((prev) => (prev === char.id ? null : prev))}
            animate={{
              y: [0, -6, 0],
              rotate: idx % 2 === 0 ? [-3, 3, -3] : [3, -3, 3],
            }}
            transition={{
              duration: 2.6 + (idx % 3) * 0.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: idx * 0.2,
            }}
            whileHover={{ scale: 1.18, rotate: 0 }}
            whileTap={{ scale: 0.94 }}
            className={`relative flex items-center gap-2 rounded-2xl border ${char.accent} ${char.bg} px-3 py-2 backdrop-blur-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A]`}
          >
            <span className={compact ? "text-xl" : "text-2xl sm:text-3xl"}>{char.emoji}</span>
            {!compact && (
              <span className="text-xs font-semibold text-[#F8F3E8] hidden sm:inline">
                {char.name}
              </span>
            )}

            {isActive && (
              <motion.span
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#D8B66A]/60 bg-[#07221B] px-2.5 py-1 text-[11px] font-medium text-[#F5DDA0] shadow-xl z-30 pointer-events-none"
              >
                {char.quip}
              </motion.span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

/**
 * Corner peeking funky Christmas mascot that adds personality to any page without obstructing content.
 */
export function PeekingChristmasMascot({
  emoji = "🎅",
  label = "Ho Ho Ho!",
  side = "right",
}: {
  emoji?: string;
  label?: string;
  side?: "left" | "right";
}) {
  const [popped, setPopped] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={() => setPopped((p) => !p)}
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: [0, -6, 0], opacity: 1 }}
      transition={{ y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.5 } }}
      whileHover={{ scale: 1.15, rotate: side === "right" ? -10 : 10 }}
      aria-label={label}
      className={`hidden lg:flex fixed bottom-6 ${
        side === "right" ? "right-6" : "left-6"
      } z-30 items-center gap-2 rounded-full border border-[#D8B66A]/45 bg-[#07221B]/90 px-3.5 py-2 shadow-2xl backdrop-blur-xl cursor-pointer`}
    >
      <span className="text-2xl">{emoji}</span>
      {popped && (
        <span className="text-xs font-semibold text-[#F5DDA0] pr-1">{label}</span>
      )}
    </motion.button>
  );
}
