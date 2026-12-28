"use client";

import React from "react";
import { motion } from "framer-motion";

/**
 * Animated Christmas night sky with rolling snow-covered hills, cozy lit cottages,
 * a glowing winter moon, and Santa's reindeer sleigh sledging right over the hill crest.
 */
export function SantaSleighAnimation() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[470px] sm:h-[540px] overflow-hidden z-0"
    >
      {/* Northern Lights Aurora */}
      <motion.div
        animate={{
          opacity: [0.3, 0.6, 0.3],
          scale: [1, 1.08, 1],
          x: [-30, 30, -30],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-20 left-1/4 h-72 w-[75vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(52,211,153,0.24),rgba(216,182,106,0.16),transparent_70%)] blur-3xl"
      />

      {/* Giant Glowing Full Moon */}
      <motion.div
        animate={{ scale: [1, 1.05, 1], opacity: [0.86, 1, 0.86] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[8%] sm:right-[15%] top-12 h-40 w-40 sm:h-60 sm:w-60 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 45% 45%, #FFFFFF 0%, #FFF7DC 40%, rgba(216,182,106,0.42) 66%, transparent 78%)",
          boxShadow: "0 0 95px 28px rgba(255, 245, 210, 0.25)",
        }}
      />

      {/* Twinkling Starfield */}
      {[
        { left: "8%", top: "14%", delay: 0 },
        { left: "22%", top: "24%", delay: 0.7 },
        { left: "38%", top: "10%", delay: 1.3 },
        { left: "55%", top: "20%", delay: 0.4 },
        { left: "74%", top: "12%", delay: 1.7 },
        { left: "90%", top: "26%", delay: 1.0 },
        { left: "16%", top: "40%", delay: 2.0 },
        { left: "64%", top: "36%", delay: 0.5 },
      ].map((star, idx) => (
        <motion.span
          key={idx}
          animate={{ opacity: [0.25, 1, 0.25], scale: [0.7, 1.5, 0.7] }}
          transition={{ duration: 2.4 + (idx % 3), repeat: Infinity, delay: star.delay }}
          style={{ left: star.left, top: star.top }}
          className="absolute text-[#F5DDA0] text-xs sm:text-sm"
        >
          ✦
        </motion.span>
      ))}

      {/* Rolling Snowy Christmas Hills + Pine Silhouettes + Warm Cabins */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-36 sm:h-48 opacity-85"
      >
        <defs>
          <linearGradient id="backHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#164A3D" />
            <stop offset="100%" stopColor="#0B3027" />
          </linearGradient>
          <linearGradient id="frontHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6F2EE" stopOpacity="0.24" />
            <stop offset="35%" stopColor="#123D32" />
            <stop offset="100%" stopColor="#0B3027" />
          </linearGradient>
        </defs>

        {/* Distant Snowy Hill */}
        <path
          d="M0 165 Q 340 55 720 135 T 1440 110 L 1440 240 L 0 240 Z"
          fill="url(#backHill)"
        />
        {/* Foreground Snowy Crest */}
        <path
          d="M0 190 Q 420 95 860 170 T 1440 145 L 1440 240 L 0 240 Z"
          fill="url(#frontHill)"
        />

        {/* Little Snowy Pine Trees on the Hills */}
        {[120, 175, 420, 465, 980, 1030, 1290].map((x, i) => (
          <g key={i} transform={`translate(${x}, ${i % 2 === 0 ? 118 : 132})`}>
            <polygon points="12,0 24,26 0,26" fill="#0B3027" stroke="#D8B66A" strokeOpacity="0.35" strokeWidth="1" />
            <polygon points="12,10 26,38 -2,38" fill="#07221B" />
          </g>
        ))}

        {/* Cozy Glowing Cabin on the Hill */}
        <g transform="translate(650, 108)">
          <rect x="4" y="14" width="32" height="22" rx="2" fill="#5A3A28" />
          <polygon points="0,16 20,0 40,16" fill="#F8F3E8" />
          <rect x="10" y="20" width="7" height="7" rx="1" fill="#FFD966" />
          <rect x="23" y="20" width="7" height="7" rx="1" fill="#FFD966" />
        </g>
      </svg>

      {/* Santa & Reindeer Sleigh Sledging Up & Over the Snowy Hill */}
      <motion.div
        initial={{ x: "-26vw", y: 230, rotate: -14, scale: 0.8 }}
        animate={{
          x: ["-24vw", "18vw", "52vw", "86vw", "118vw"],
          y: [240, 120, 75, 145, 70],
          rotate: [-16, -8, 4, 12, -5],
          scale: [0.8, 1.04, 1.12, 0.98, 0.82],
        }}
        transition={{
          duration: 13,
          repeat: Infinity,
          ease: "easeInOut",
          repeatDelay: 1,
        }}
        className="absolute top-14 left-0 flex items-center motion-reduce:hidden"
      >
        {/* Sparkling Stardust Trail */}
        <div className="flex items-center gap-1.5 mr-2 opacity-95">
          {[11, 9, 7, 5, 4].map((size, i) => (
            <motion.span
              key={i}
              animate={{ opacity: [0.25, 1, 0.25], y: [0, -6, 4, 0] }}
              transition={{ duration: 1.0, repeat: Infinity, delay: i * 0.16 }}
              style={{ width: size, height: size }}
              className="rounded-full bg-[#F5DDA0] shadow-[0_0_14px_#D8B66A]"
            />
          ))}
        </div>

        {/* Crisp Vector Sleigh & Reindeer */}
        <svg
          width="280"
          height="96"
          viewBox="0 0 280 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)] w-56 sm:w-76 h-auto"
        >
          <path
            d="M84 52 C115 48, 155 44, 232 38"
            stroke="#D8B66A"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <path
            d="M16 58 Q18 76 42 76 L78 76 Q92 76 94 58 L76 54 L66 64 L34 62 Z"
            fill="#165B46"
            stroke="#D8B66A"
            strokeWidth="2"
          />
          <path
            d="M12 82 Q45 88 92 79 Q100 77 102 70"
            stroke="#D8B66A"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="34" cy="54" r="11" fill="#8B5A2B" />
          <rect x="44" y="45" width="12" height="12" rx="2" fill="#B83232" stroke="#D8B66A" strokeWidth="1" />
          <rect x="52" y="49" width="10" height="10" rx="2" fill="#D8B66A" />

          <circle cx="66" cy="40" r="8" fill="#FDE2C8" />
          <path d="M58 43 Q66 56 74 43 Z" fill="#FFFFFF" />
          <path d="M58 37 Q66 25 76 35 Z" fill="#B83232" />
          <circle cx="77" cy="34" r="3" fill="#FFFFFF" />
          <rect x="58" y="47" width="16" height="13" rx="4" fill="#B83232" />
          <circle cx="14" cy="70" r="4" fill="#FFE793" />

          <g transform="translate(132, 30)">
            <ellipse cx="20" cy="22" rx="13" ry="7" fill="#9C6B3B" />
            <circle cx="33" cy="14" r="5" fill="#9C6B3B" />
            <path d="M32 9 L30 2 M34 9 L38 2" stroke="#D8B66A" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M10 26 L4 36 M28 26 L36 34" stroke="#7B5028" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="38" cy="14" r="2" fill="#B83232" />
          </g>

          <g transform="translate(198, 18)">
            <ellipse cx="22" cy="24" rx="14" ry="7.5" fill="#B67E46" />
            <circle cx="36" cy="14" r="5.5" fill="#B67E46" />
            <path d="M35 9 L32 1 M37 9 L42 1" stroke="#D8B66A" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M12 29 L5 39 M30 28 L39 36" stroke="#8C5D30" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="42" cy="14" r="2.8" fill="#FF3B3B" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}
