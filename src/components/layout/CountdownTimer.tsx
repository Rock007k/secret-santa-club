"use client";

import React, { useEffect, useState } from "react";
import { getCountdownParts } from "@/lib/utils";

interface CountdownTimerProps {
  targetDate: string;
  label?: string;
}

export function CountdownTimer({ targetDate, label = "Gift Exchange Countdown" }: CountdownTimerProps) {
  const [parts, setParts] = useState(() => getCountdownParts(targetDate));

  useEffect(() => {
    setParts(getCountdownParts(targetDate));
    const timer = window.setInterval(() => {
      setParts(getCountdownParts(targetDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetDate]);

  const blocks = [
    { label: "Days", value: parts.days },
    { label: "Hours", value: parts.hours },
    { label: "Min", value: parts.minutes },
    { label: "Sec", value: parts.seconds },
  ];

  return (
    <div className="rounded-2xl glass-emerald px-4 py-3.5">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#D8B66A] font-medium mb-2">
        {parts.isPast ? "Celebration Day Has Arrived" : label}
      </p>
      <div className="grid grid-cols-4 gap-2">
        {blocks.map((block) => (
          <div
            key={block.label}
            className="rounded-xl bg-[#07221B]/75 border border-[#D8B66A]/20 py-2 px-1 text-center"
          >
            <div className="font-serif text-xl sm:text-2xl font-semibold text-white tabular-nums">
              {String(block.value).padStart(2, "0")}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-[#F8F3E8]/60 mt-0.5">
              {block.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
