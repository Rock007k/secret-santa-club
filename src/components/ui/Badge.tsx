import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "gold" | "crimson" | "emerald" | "cream" | "muted";
  className?: string;
}

export function Badge({ children, variant = "gold", className }: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    gold: "bg-[#D8B66A]/20 text-[#D8B66A] border-[#D8B66A]/35",
    crimson: "bg-[#B83232]/20 text-[#f5a5a5] border-[#B83232]/40",
    emerald: "bg-[#123D32] text-[#F8F3E8] border-[#D8B66A]/25",
    cream: "bg-[#0B3027]/10 text-[#0B3027] border-[#0B3027]/15",
    muted: "bg-white/10 text-[#F8F3E8]/80 border-white/15",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
