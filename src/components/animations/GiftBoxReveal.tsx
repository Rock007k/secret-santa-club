"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Gift, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { triggerFestiveConfetti } from "./ConfettiBurst";

interface GiftBoxRevealProps {
  title?: string;
  closedPrompt?: string;
  revealedMessage: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  onOpen?: () => void;
}

export function GiftBoxReveal({
  title = "A Christmas Surprise Awaits",
  closedPrompt = "Tap the gift box to unwrap your festive welcome",
  revealedMessage,
  ctaLabel,
  onCtaClick,
  onOpen,
}: GiftBoxRevealProps) {
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    if (opened) return;
    setOpened(true);
    triggerFestiveConfetti("celebration");
    onOpen?.();
  };

  return (
    <div className="relative flex flex-col items-center text-center p-6 sm:p-8 rounded-3xl glass-emerald max-w-md mx-auto">
      {opened && (
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1.15 }}
          className="pointer-events-none absolute top-10 h-36 w-36 rounded-full bg-[#D8B66A]/25 blur-2xl"
        />
      )}

      <button
        type="button"
        onClick={handleOpen}
        aria-label={opened ? "Gift opened" : "Open Christmas gift box"}
        className="relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] rounded-2xl p-4"
      >
        {/* Lid */}
        <motion.div
          animate={
            opened
              ? { y: -34, rotate: -14, x: -12, opacity: 0.85 }
              : { y: [0, -4, 0], rotate: [0, -1.5, 1.5, 0] }
          }
          transition={
            opened
              ? { type: "spring", stiffness: 220, damping: 16 }
              : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
          }
          className="relative z-20 mx-auto w-28 h-7 rounded-lg bg-[#B83232] border border-[#D8B66A]/50 shadow-lg flex items-center justify-center"
        >
          <div className="h-full w-4 bg-[#D8B66A]" />
          <div className="absolute -top-3 flex gap-1">
            <span className="h-3 w-4 rounded-full border-2 border-[#D8B66A] -rotate-12" />
            <span className="h-3 w-4 rounded-full border-2 border-[#D8B66A] rotate-12" />
          </div>
        </motion.div>

        {/* Box Base */}
        <div className="relative z-10 mx-auto -mt-1 w-24 h-20 rounded-b-xl bg-[#932323] border border-[#D8B66A]/40 shadow-xl flex items-center justify-center overflow-hidden">
          <div className="h-full w-4 bg-[#D8B66A]" />
          {opened && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex items-center justify-center bg-[#D8B66A]/25"
            >
              <Sparkles className="h-8 w-8 text-[#F5DDA0]" />
            </motion.div>
          )}
        </div>
      </button>

      <h3 className="font-serif text-xl sm:text-2xl text-[#F8F3E8] mt-3">{title}</h3>

      {!opened ? (
        <p className="text-sm text-[#F8F3E8]/75 mt-2 flex items-center gap-1.5">
          <Gift className="h-4 w-4 text-[#D8B66A]" />
          {closedPrompt}
        </p>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 space-y-4"
        >
          <p className="text-sm sm:text-base text-[#F8F3E8]/90 leading-relaxed">
            {revealedMessage}
          </p>
          {ctaLabel && onCtaClick && (
            <Button onClick={onCtaClick} variant="gold" size="md">
              {ctaLabel}
            </Button>
          )}
        </motion.div>
      )}
    </div>
  );
}
