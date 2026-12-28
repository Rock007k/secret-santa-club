"use client";

import React from "react";
import { ExternalLink, Gift, Pencil, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { WishlistItemRecord } from "@/types";

interface WishCardProps {
  wish: WishlistItemRecord;
  currency: string;
  ownerName?: string;
  ownerAvatar?: string;
  canEdit?: boolean;
  canReorder?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onEdit?: (wish: WishlistItemRecord) => void;
  onDelete?: (wish: WishlistItemRecord) => void;
  onMove?: (wishId: string, direction: "up" | "down") => void;
  onClickCard?: (wish: WishlistItemRecord) => void;
}

export function WishCard({
  wish,
  currency,
  ownerName,
  ownerAvatar,
  canEdit = false,
  onEdit,
  onDelete,
  onClickCard,
}: WishCardProps) {
  const showFooter = Boolean(wish.product_url) || canEdit;

  return (
    <article
      onClick={onClickCard ? () => onClickCard(wish) : undefined}
      className={`group rounded-3xl glass-emerald overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#D8B66A]/60 hover:-translate-y-0.5 ${
        onClickCard ? "cursor-pointer" : ""
      }`}
    >
      <div>
        {wish.image_url ? (
          <div className="relative aspect-[16/10] w-full bg-[#07221B] overflow-hidden border-b border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={wish.image_url}
              alt={wish.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        ) : null}

        <div className="p-5 space-y-2">
          {ownerName && (
            <div className="flex items-center gap-2 text-xs text-[#D8B66A]">
              <span>{ownerAvatar || "🎄"}</span>
              <span className="font-medium truncate">{ownerName}</span>
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              {!wish.image_url && (
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#D8B66A]/15 text-[#D8B66A]">
                  <Gift className="h-4 w-4" />
                </span>
              )}
              <h3 className="font-serif text-lg font-semibold text-white leading-snug line-clamp-2">
                {wish.title}
              </h3>
            </div>
            {wish.estimated_price !== null && (
              <span className="shrink-0 rounded-full bg-[#D8B66A]/15 border border-[#D8B66A]/35 px-2.5 py-0.5 text-xs font-semibold text-[#D8B66A]">
                {formatCurrency(wish.estimated_price, currency)}
              </span>
            )}
          </div>

          {wish.description && (
            <p className="text-sm text-[#F8F3E8]/78 line-clamp-2 leading-relaxed">
              {wish.description}
            </p>
          )}
        </div>
      </div>

      {showFooter && (
        <div
          className="px-5 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-white/8"
          onClick={(e) => e.stopPropagation()}
        >
          {wish.product_url ? (
            <a
              href={wish.product_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8B66A] hover:underline"
            >
              View Item
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span />
          )}

          {canEdit && (
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(wish)}
                  aria-label={`Edit ${wish.title}`}
                  className="rounded-lg p-1.5 text-[#F8F3E8]/75 hover:text-[#D8B66A] hover:bg-white/10 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(wish)}
                  aria-label={`Delete ${wish.title}`}
                  className="rounded-lg p-1.5 text-[#F8F3E8]/75 hover:text-[#f5a5a5] hover:bg-[#B83232]/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
