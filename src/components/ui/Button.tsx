"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "gold" | "crimson" | "emerald" | "outline" | "ghost" | "light";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "gold", size = "md", loading, disabled, children, ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      gold: "bg-[#D8B66A] text-[#0B3027] hover:bg-[#e4c682] shadow-[0_10px_28px_-10px_rgba(216,182,106,0.65)] font-semibold",
      crimson:
        "bg-[#B83232] text-white hover:bg-[#9E2828] shadow-[0_10px_28px_-10px_rgba(184,50,50,0.65)] font-semibold",
      emerald:
        "bg-[#123D32] text-[#F8F3E8] border border-[#D8B66A]/30 hover:bg-[#194f41] font-medium",
      outline:
        "bg-transparent text-[#F8F3E8] border border-[#D8B66A]/45 hover:bg-[#D8B66A]/10 font-medium",
      ghost: "bg-transparent text-[#F8F3E8]/85 hover:text-[#F8F3E8] hover:bg-white/5 font-medium",
      light:
        "bg-[#0B3027] text-[#F8F3E8] hover:bg-[#123D32] shadow-sm font-medium",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-sm rounded-lg",
      md: "h-11 px-5 text-sm rounded-xl",
      lg: "h-13 px-7 text-base rounded-2xl",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B66A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B3027] disabled:opacity-50 disabled:pointer-events-none cursor-pointer active:scale-[0.98]",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && (
          <span
            aria-hidden="true"
            className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin"
          />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
