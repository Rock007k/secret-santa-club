"use client";

import React, { useMemo } from "react";

interface SnowfallBackdropProps {
  snowCount?: number;
  goldParticles?: number;
  className?: string;
}

function seededValue(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function SnowfallBackdrop({
  snowCount = 28,
  goldParticles = 14,
  className = "",
}: SnowfallBackdropProps) {
  const flakes = useMemo(
    () =>
      Array.from({ length: snowCount }, (_, idx) => {
        const left = seededValue(idx + 1) * 100;
        const size = 2.5 + seededValue(idx + 31) * 4.5;
        const duration = 12 + seededValue(idx + 71) * 14;
        const delay = -seededValue(idx + 109) * 18;
        const opacity = 0.25 + seededValue(idx + 151) * 0.5;
        return { id: idx, left, size, duration, delay, opacity };
      }),
    [snowCount]
  );

  const embers = useMemo(
    () =>
      Array.from({ length: goldParticles }, (_, idx) => {
        const left = seededValue(idx + 301) * 100;
        const top = seededValue(idx + 401) * 90;
        const size = 2 + seededValue(idx + 501) * 3.5;
        const duration = 5 + seededValue(idx + 601) * 6;
        const delay = seededValue(idx + 701) * 4;
        return { id: idx, left, top, size, duration, delay };
      }),
    [goldParticles]
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden z-0 ${className}`}
    >
      {flakes.map((flake) => (
        <span
          key={`snow-${flake.id}`}
          className="absolute top-0 rounded-full bg-white motion-reduce:hidden"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            filter: flake.size > 5 ? "blur(1px)" : undefined,
            animation: `gentle-snow ${flake.duration}s linear ${flake.delay}s infinite`,
          }}
        />
      ))}

      {embers.map((ember) => (
        <span
          key={`gold-${ember.id}`}
          className="absolute rounded-full bg-[#D8B66A] motion-reduce:hidden animate-pulse"
          style={{
            left: `${ember.left}%`,
            top: `${ember.top}%`,
            width: `${ember.size}px`,
            height: `${ember.size}px`,
            opacity: 0.45,
            boxShadow: "0 0 10px rgba(216, 182, 106, 0.7)",
            animationDuration: `${ember.duration}s`,
            animationDelay: `${ember.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
