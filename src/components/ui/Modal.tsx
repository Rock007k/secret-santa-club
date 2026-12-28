"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  tone?: "dark" | "light";
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-lg",
  tone = "dark",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.72, y: 38, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20, rotate: 2 }}
            transition={{ type: "spring", stiffness: 320, damping: 20, mass: 0.85 }}
            className={cn(
              "relative z-10 w-full rounded-3xl p-6 sm:p-7 shadow-[0_30px_90px_-15px_rgba(216,182,106,0.4)] max-h-[90vh] overflow-y-auto",
              maxWidthClass,
              tone === "dark"
                ? "bg-[#0B3027] text-[#F8F3E8] border-2 border-[#D8B66A]/55"
                : "bg-[#F8F3E8] text-[#0B3027] border-2 border-[#0B3027]/20"
            )}
          >
            {/* Festive animated sparkle accents on popup */}
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: [0, 1.3, 1], rotate: [0, 18, 0] }}
              transition={{ duration: 0.6 }}
              className="pointer-events-none absolute top-3 right-14 text-[#D8B66A]"
            >
              <Sparkles className="h-4 w-4" />
            </motion.span>

            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                {title && (
                  <h3 className="font-serif text-2xl font-semibold leading-tight flex items-center gap-2">
                    <span aria-hidden="true">🎁</span>
                    <span>{title}</span>
                  </h3>
                )}
                {subtitle && (
                  <p
                    className={cn(
                      "text-sm mt-1",
                      tone === "dark" ? "text-[#F8F3E8]/70" : "text-[#0B3027]/70"
                    )}
                  >
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className={cn(
                  "rounded-full p-2 transition-colors cursor-pointer",
                  tone === "dark"
                    ? "text-[#F8F3E8]/70 hover:text-white hover:bg-white/10"
                    : "text-[#0B3027]/70 hover:text-[#0B3027] hover:bg-[#0B3027]/10"
                )}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
