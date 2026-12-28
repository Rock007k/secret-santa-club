"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { triggerFestiveConfetti } from "./ConfettiBurst";

const TREE_LIGHTS = [
  { left: "49%", top: "13%", color: "#FFF5B8", size: 11, delay: 0.2 },
  { left: "44%", top: "24%", color: "#D8B66A", size: 9, delay: 0.4 },
  { left: "56%", top: "27%", color: "#FF5A5A", size: 10, delay: 0.6 },
  { left: "40%", top: "36%", color: "#FFF2B2", size: 10, delay: 0.3 },
  { left: "51%", top: "39%", color: "#D8B66A", size: 11, delay: 0.8 },
  { left: "61%", top: "42%", color: "#FF5A5A", size: 9, delay: 0.5 },
  { left: "35%", top: "51%", color: "#D8B66A", size: 11, delay: 0.9 },
  { left: "47%", top: "54%", color: "#FF5A5A", size: 10, delay: 0.35 },
  { left: "63%", top: "56%", color: "#FFF2B2", size: 11, delay: 1.1 },
  { left: "32%", top: "67%", color: "#FF5A5A", size: 11, delay: 0.7 },
  { left: "45%", top: "69%", color: "#FFF2B2", size: 12, delay: 0.25 },
  { left: "58%", top: "71%", color: "#D8B66A", size: 11, delay: 1.0 },
  { left: "68%", top: "70%", color: "#FF5A5A", size: 10, delay: 0.65 },
  { left: "38%", top: "78%", color: "#FFF2B2", size: 10, delay: 0.85 },
  { left: "53%", top: "80%", color: "#D8B66A", size: 10, delay: 0.45 },
];

/**
 * Shared circular/spiral golden light sweep & orbiting glow ring around the tree.
 */
function TreeCircularSpiralOverlay({ fastIntro = false }: { fastIntro?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 560"
      fill="none"
      className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen motion-reduce:hidden"
    >
      <defs>
        <linearGradient id="spiralGold" x1="200" y1="485" x2="200" y2="65" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D8B66A" stopOpacity="0.25" />
          <stop offset="45%" stopColor="#FFF4B8" stopOpacity="1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.98" />
        </linearGradient>
        <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer circular halo ring pulsing around the tree */}
      <motion.circle
        cx="200"
        cy="290"
        r="165"
        stroke="#D8B66A"
        strokeWidth="1.8"
        strokeDasharray="10 8"
        strokeOpacity="0.55"
        initial={{ rotate: 0, scale: 0.75, opacity: 0 }}
        animate={{ rotate: 360, scale: [0.85, 1.04, 0.96], opacity: [0.3, 0.75, 0.4] }}
        transition={{
          rotate: { duration: 18, repeat: Infinity, ease: "linear" },
          scale: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
          opacity: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
        }}
        style={{ transformOrigin: "200px 290px" }}
      />

      {/* Sweeping circular spiral ribbon ascending from gifts to star */}
      <motion.path
        d="M92 475 C315 450, 330 392, 118 365 C295 338, 288 282, 140 262 C265 240, 255 190, 165 170 C238 150, 228 112, 200 68"
        stroke="url(#spiralGold)"
        strokeWidth="6"
        strokeLinecap="round"
        filter="url(#goldGlow)"
        initial={{ pathLength: 0, opacity: 0.95 }}
        animate={
          fastIntro
            ? { pathLength: [0, 1], opacity: [0.4, 1, 0.9] }
            : { pathLength: [0, 1, 1], opacity: [0, 1, 0.25] }
        }
        transition={
          fastIntro
            ? { duration: 2.2, ease: "easeInOut" }
            : { duration: 2.8, repeat: Infinity, repeatDelay: 3.2, ease: "easeInOut" }
        }
      />
    </svg>
  );
}

/**
 * Full-screen dramatic Christmas Tree & circular spiral reveal played right when the URL opens.
 */
export function OpeningChristmasTreeIntro({
  onFinish,
}: {
  onFinish: () => void;
}) {
  const onFinishRef = React.useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq?.matches) {
      onFinishRef.current();
      return;
    }
    const timer = window.setTimeout(() => onFinishRef.current(), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,#0F3D31_0%,#061E18_65%,#03100D_100%)] px-4"
      aria-label="Opening Christmas tree animation"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.72, y: 28 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-xs sm:max-w-sm rounded-[2.2rem] overflow-hidden border-2 border-[#D8B66A]/60 bg-[#07221B] shadow-[0_0_90px_rgba(216,182,106,0.35)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/giant-christmas-tree.jpg"
          alt="Illuminated Christmas tree lighting up"
          className="w-full h-auto object-cover"
        />

        <TreeCircularSpiralOverlay fastIntro />

        {/* Crown Star Ignition */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.8, 1.15], opacity: [0, 1, 0.85] }}
          transition={{ duration: 1.4, delay: 1.2 }}
          style={{ left: "50%", top: "11%" }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(255,250,210,0.95)_0%,rgba(216,182,106,0.45)_45%,transparent_72%)] blur-sm mix-blend-screen"
        />

        {TREE_LIGHTS.map((light, idx) => (
          <motion.span
            key={idx}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0.45, 1], scale: [0, 1.5, 1, 1.3] }}
            transition={{ duration: 1.4, delay: 0.4 + idx * 0.09, repeat: Infinity }}
            style={{
              left: light.left,
              top: light.top,
              width: light.size,
              height: light.size,
              backgroundColor: light.color,
              boxShadow: `0 0 18px 4px ${light.color}`,
            }}
            className="pointer-events-none absolute rounded-full mix-blend-screen"
          />
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="mt-5 text-center space-y-2"
      >
        <p className="font-serif text-2xl sm:text-3xl font-semibold text-white">
          The Secret Santa Club
        </p>
        <button
          type="button"
          onClick={onFinish}
          className="rounded-full border border-[#D8B66A]/45 bg-[#07221B]/80 px-5 py-1.5 text-xs font-medium text-[#F5DDA0] hover:bg-[#D8B66A] hover:text-[#0B3027] transition-colors cursor-pointer"
        >
          Enter Celebration →
        </button>
      </motion.div>
    </motion.div>
  );
}

/**
 * Hero-ready animated Christmas Tree with rising golden circular spiral,
 * igniting topper star, twinkling fairy lights, and interactive confetti burst.
 */
export function AnimatedChristmasTreeCard({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [sparklesTriggered, setSparklesTriggered] = useState(0);

  const handleTreeMagic = () => {
    setSparklesTriggered((n) => n + 1);
    triggerFestiveConfetti("celebration");
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className={`relative mx-auto w-full ${compact ? "max-w-md" : "max-w-xl sm:max-w-2xl"}`}
    >
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.45, 0.85, 0.45], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -inset-4 rounded-[3rem] bg-[radial-gradient(circle,rgba(216,182,106,0.28)_0%,rgba(184,50,50,0.12)_45%,transparent_72%)] blur-2xl"
      />

      <button
        type="button"
        onClick={handleTreeMagic}
        aria-label="Sparkle the giant Christmas tree"
        className="group relative block w-full rounded-[2.2rem] overflow-hidden border border-[#D8B66A]/45 bg-[#07221B] shadow-[0_35px_90px_-20px_rgba(0,0,0,0.85)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/giant-christmas-tree.jpg"
          alt="Giant glowing magical Christmas tree surrounded by wrapped presents"
          fetchPriority="high"
          decoding="async"
          className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(7,34,27,0.72)_100%)]"
        />

        <TreeCircularSpiralOverlay />

        <motion.div
          aria-hidden="true"
          animate={{
            scale: [0.85, 1.35, 0.85],
            opacity: [0.5, 1, 0.5],
            rotate: [0, 45, 90],
          }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          style={{ left: "50%", top: "11%" }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-16 w-16 rounded-full bg-[radial-gradient(circle,rgba(255,248,200,0.85)_0%,rgba(216,182,106,0.35)_45%,transparent_72%)] blur-sm mix-blend-screen motion-reduce:hidden"
        />

        {TREE_LIGHTS.map((light, idx) => (
          <motion.span
            key={`${sparklesTriggered}-${idx}`}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.8, 1.45, 0.8],
            }}
            transition={{
              duration: 1.7 + (idx % 4) * 0.35,
              repeat: Infinity,
              delay: light.delay,
              ease: "easeInOut",
            }}
            style={{
              left: light.left,
              top: light.top,
              width: light.size,
              height: light.size,
              backgroundColor: light.color,
              boxShadow: `0 0 18px 4px ${light.color}`,
            }}
            className="pointer-events-none absolute rounded-full mix-blend-screen motion-reduce:hidden"
          />
        ))}

        <motion.span
          aria-hidden="true"
          animate={{ y: [0, -10, 0], rotate: [-6, 6, -6] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute bottom-4 left-4 sm:bottom-6 sm:left-6 text-3xl sm:text-4xl drop-shadow-xl"
        >
          🎁
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={{ y: [0, -12, 0], rotate: [6, -6, 6] }}
          transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          className="pointer-events-none absolute bottom-4 right-4 sm:bottom-6 sm:right-6 text-3xl sm:text-4xl drop-shadow-xl"
        >
          ⛄
        </motion.span>

        <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#07221B]/80 border border-[#D8B66A]/40 px-3 py-1 text-[11px] font-medium text-[#F5DDA0] backdrop-blur-md">
          ✨ Tap tree for magic
        </span>
      </button>
    </motion.div>
  );
}

export function GiantChristmasTreeShowcase() {
  return (
    <section
      aria-label="Giant Illuminated Christmas Tree"
      className="relative z-10 mt-12 sm:mt-16 pt-10 pb-16 border-t border-[#D8B66A]/20 overflow-hidden"
    >
      <div className="mx-auto max-w-5xl px-4 text-center space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-2"
        >
          <p className="text-xs uppercase tracking-[0.26em] text-[#D8B66A] flex items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Gather Around the Tree
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-white">
            Light Up Our Christmas Tree
          </h2>
        </motion.div>

        <AnimatedChristmasTreeCard />
      </div>
    </section>
  );
}

export function TreeIntroWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <>
      <AnimatePresence>
        {showIntro && <OpeningChristmasTreeIntro onFinish={() => setShowIntro(false)} />}
      </AnimatePresence>
      {children}
    </>
  );
}
