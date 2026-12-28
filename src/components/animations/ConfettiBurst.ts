"use client";

import confetti from "canvas-confetti";

export function triggerFestiveConfetti(intensity: "subtle" | "celebration" = "subtle") {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  const colors = ["#D8B66A", "#B83232", "#123D32", "#F8F3E8"];

  if (intensity === "subtle") {
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.68 },
      colors,
      disableForReducedMotion: true,
    });
    return;
  }

  confetti({
    particleCount: 70,
    angle: 60,
    spread: 55,
    origin: { x: 0.1, y: 0.65 },
    colors,
    disableForReducedMotion: true,
  });
  confetti({
    particleCount: 70,
    angle: 120,
    spread: 55,
    origin: { x: 0.9, y: 0.65 },
    colors,
    disableForReducedMotion: true,
  });
}
