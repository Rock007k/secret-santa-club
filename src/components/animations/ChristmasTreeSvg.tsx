"use client";

import React from "react";
import { motion } from "framer-motion";

export function ChristmasTreeSvg({ className = "w-72 h-80" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Soft atmospheric halo */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full bg-[#D8B66A]/15 blur-3xl"
      />
      <svg
        viewBox="0 0 320 380"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full drop-shadow-[0_24px_38px_rgba(0,0,0,0.45)]"
        aria-label="Illuminated Christmas Tree illustration"
      >
        <defs>
          <linearGradient id="treeLayer1" x1="160" y1="55" x2="160" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D5C4B" />
            <stop offset="100%" stopColor="#0B3027" />
          </linearGradient>
          <linearGradient id="goldStar" x1="160" y1="18" x2="160" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5DDA0" />
            <stop offset="100%" stopColor="#B88E3D" />
          </linearGradient>
        </defs>

        {/* Ground snow shadow */}
        <ellipse cx="160" cy="348" rx="115" ry="16" fill="#061A15" opacity="0.65" />

        {/* Trunk */}
        <rect x="142" y="295" width="36" height="48" rx="6" fill="#5A3A28" />

        {/* Bottom foliage tier */}
        <path
          d="M160 175 L270 302 Q160 320 50 302 Z"
          fill="url(#treeLayer1)"
          stroke="#D8B66A"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        {/* Middle foliage tier */}
        <path
          d="M160 112 L245 225 Q160 242 75 225 Z"
          fill="url(#treeLayer1)"
          stroke="#D8B66A"
          strokeOpacity="0.32"
          strokeWidth="1.5"
        />
        {/* Top foliage tier */}
        <path
          d="M160 56 L220 150 Q160 164 100 150 Z"
          fill="url(#treeLayer1)"
          stroke="#D8B66A"
          strokeOpacity="0.38"
          strokeWidth="1.5"
        />

        {/* Delicate gold garlands */}
        <path
          d="M112 138 Q160 158 208 134"
          stroke="#D8B66A"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.7"
          fill="none"
        />
        <path
          d="M88 212 Q160 240 232 208"
          stroke="#D8B66A"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.65"
          fill="none"
        />
        <path
          d="M66 285 Q160 315 254 282"
          stroke="#D8B66A"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity="0.6"
          fill="none"
        />

        {/* Ornaments */}
        {[
          { cx: 140, cy: 120, r: 6, fill: "#B83232" },
          { cx: 182, cy: 132, r: 5.5, fill: "#D8B66A" },
          { cx: 118, cy: 196, r: 7, fill: "#D8B66A" },
          { cx: 164, cy: 184, r: 6.5, fill: "#B83232" },
          { cx: 204, cy: 206, r: 6, fill: "#F8F3E8" },
          { cx: 96, cy: 274, r: 7.5, fill: "#B83232" },
          { cx: 150, cy: 262, r: 7, fill: "#D8B66A" },
          { cx: 215, cy: 276, r: 7.5, fill: "#B83232" },
          { cx: 182, cy: 292, r: 6, fill: "#F8F3E8" },
        ].map((orb, idx) => (
          <motion.circle
            key={idx}
            cx={orb.cx}
            cy={orb.cy}
            r={orb.r}
            fill={orb.fill}
            initial={{ opacity: 0.8 }}
            animate={{ opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 2.5 + (idx % 3), repeat: Infinity, delay: idx * 0.25 }}
          />
        ))}

        {/* Topper Star */}
        <motion.path
          d="M160 16 L167 33 L185 35 L171 47 L175 65 L160 55 L145 65 L149 47 L135 35 L153 33 Z"
          fill="url(#goldStar)"
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "160px 42px" }}
        />

        {/* Wrapped Gift Boxes beneath tree */}
        <g transform="translate(65, 312)">
          <rect width="46" height="34" rx="5" fill="#B83232" />
          <rect x="19" width="8" height="34" fill="#D8B66A" />
          <rect y="13" width="46" height="7" fill="#D8B66A" />
        </g>
        <g transform="translate(206, 316)">
          <rect width="42" height="30" rx="5" fill="#D8B66A" />
          <rect x="17" width="8" height="30" fill="#B83232" />
          <rect y="11" width="42" height="7" fill="#B83232" />
        </g>
      </svg>
    </div>
  );
}
