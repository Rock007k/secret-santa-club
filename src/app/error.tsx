"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-christmas-night flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center glass-emerald rounded-3xl p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B83232]/20 border border-[#B83232]/40 text-[#f5a5a5]">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="font-serif text-2xl font-semibold text-white">
          Something Interrupted the Magic
        </h1>
        <p className="mt-2 text-sm text-[#F8F3E8]/75">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <Button onClick={reset} variant="gold">
            Try Again
          </Button>
          <Link href="/">
            <Button variant="outline">Home</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
