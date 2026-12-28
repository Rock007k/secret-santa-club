"use client";

import React from "react";
import { motion } from "framer-motion";

const BULB_COLORS = ["#FF4D4D", "#FFD966", "#34D399", "#FFFFFF", "#FF6B6B", "#F5DDA0"];

/**
 * Twinkling Christmas string lights garland along the top edge.
 */
export function ChristmasLightsGarland() {
  const bulbs = Array.from({ length: 22 }, (_, idx) => ({
    id: idx,
    color: BULB_COLORS[idx % BULB_COLORS.length],
    delay: (idx % 5) * 0.35,
  }));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-30 w-full overflow-hidden h-7 flex items-start justify-around px-2 bg-[#07221B]/90 border-b border-[#D8B66A]/20"
    >
      {/* Delicate garland wire */}
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 w-full h-5 opacity-60"
      >
        <path
          d="M0 4 Q 60 18 120 4 T 240 4 T 360 4 T 480 4 T 600 4 T 720 4 T 840 4 T 960 4 T 1080 4 T 1200 4"
          stroke="#D8B66A"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>

      {bulbs.map((bulb) => (
        <motion.span
          key={bulb.id}
          animate={{
            opacity: [0.35, 1, 0.35],
            scale: [0.85, 1.2, 0.85],
          }}
          transition={{
            duration: 1.6 + (bulb.id % 3) * 0.4,
            repeat: Infinity,
            delay: bulb.delay,
            ease: "easeInOut",
          }}
          style={{
            backgroundColor: bulb.color,
            boxShadow: `0 0 12px 2px ${bulb.color}`,
          }}
          className="relative top-2 h-2.5 w-2 rounded-full motion-reduce:hidden"
        />
      ))}
    </div>
  );
}
