"use client";

import React, { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buildAbsoluteUrl } from "@/lib/utils";

interface ShareWishlistBarProps {
  eventSlug: string;
  participantId: string;
  participantName: string;
  basePath?: string;
}

export function ShareWishlistBar({
  eventSlug,
  participantId,
  participantName,
  basePath = "",
}: ShareWishlistBarProps) {
  const [copied, setCopied] = useState(false);

  const wishlistUrl = buildAbsoluteUrl(
    basePath ? `${basePath}/wishlist/${participantId}` : `/wishlist/${participantId}`
  );
  const whatsappMessage = `Hey! Here's my Christmas wishlist 🎄 Have a look at what I'd love to receive this Christmas: ${wishlistUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(wishlistUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${participantName}'s Christmas Wishlist`,
          text: "Have a look at what I'd love to receive this Christmas 🎄",
          url: wishlistUrl,
        });
        return;
      } catch {
        // fallback to copy
      }
    }
    await handleCopy();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
        {copied ? <Check className="h-4 w-4 text-[#D8B66A]" /> : <Copy className="h-4 w-4" />}
        {copied ? "Link Copied" : "Copy Wishlist Link"}
      </Button>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 h-9 px-3.5 text-sm font-medium rounded-lg bg-[#123D32] text-[#F8F3E8] border border-[#D8B66A]/30 hover:bg-[#194f41] transition-colors"
      >
        <Share2 className="h-4 w-4 text-[#D8B66A]" />
        WhatsApp
      </a>

      <Button type="button" variant="ghost" size="sm" onClick={handleNativeShare}>
        Share
      </Button>
    </div>
  );
}
