"use client";

import React, { useEffect, useState } from "react";
import { Upload, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import type { WishlistItemRecord } from "@/types";

interface WishFormModalProps {
  open: boolean;
  onClose: () => void;
  eventSlug: string;
  currency: string;
  initialWish?: WishlistItemRecord | null;
  onSaved: (wish: WishlistItemRecord, isFirstWish: boolean) => void;
}

export function WishFormModal({
  open,
  onClose,
  eventSlug,
  currency,
  initialWish,
  onSaved,
}: WishFormModalProps) {
  const [title, setTitle] = useState("");
  const [estimatedPrice, setEstimatedPrice] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialWish) {
      setTitle(initialWish.title);
      setEstimatedPrice(
        initialWish.estimated_price !== null ? String(initialWish.estimated_price) : ""
      );
      setProductUrl(initialWish.product_url || "");
      setImageUrl(initialWish.image_url || "");
    } else {
      setTitle("");
      setEstimatedPrice("");
      setProductUrl("");
      setImageUrl("");
    }
  }, [open, initialWish]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/events/${eventSlug}/upload`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Image upload failed");
        return;
      }
      setImageUrl(json.url);
    } catch {
      setError("Network error uploading image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        title,
        category: "Other",
        priority: "nice_to_have" as const,
        estimated_price: estimatedPrice.trim() ? Number(estimatedPrice) : null,
        product_url: productUrl.trim() || null,
        image_url: imageUrl.trim() || null,
        description: "",
      };

      const endpoint = initialWish
        ? `/api/events/${eventSlug}/wishes/${initialWish.id}`
        : `/api/events/${eventSlug}/wishes`;
      const method = initialWish ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save wish");
        return;
      }

      onSaved(json.wish as WishlistItemRecord, Boolean(json.isFirstWish));
      onClose();
    } catch {
      setError("Network error while saving wish.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialWish ? "Edit Wish" : "Add a Wish"}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#B83232]/50 bg-[#B83232]/20 px-3.5 py-2.5 text-xs text-[#ffd2d2]"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="wish-title" className="block text-xs font-medium mb-1">
            Your Wish *
          </label>
          <input
            id="wish-title"
            type="text"
            required
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Wireless Headphones"
            className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="wish-price" className="block text-xs font-medium mb-1">
              Est. Price ({currency})
            </label>
            <input
              id="wish-price"
              type="number"
              min="0"
              step="0.01"
              value={estimatedPrice}
              onChange={(e) => setEstimatedPrice(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wish-url" className="block text-xs font-medium mb-1">
              Link
            </label>
            <input
              id="wish-url"
              type="url"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Photo (optional)</label>
          <div className="flex gap-2 items-center">
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#D8B66A]/45 bg-[#07221B]/70 px-3.5 py-2 text-xs font-medium text-[#D8B66A] hover:bg-[#D8B66A]/10 cursor-pointer shrink-0">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading…" : "Upload"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                className="sr-only"
                disabled={uploading}
              />
            </label>
            <input
              type="text"
              aria-label="Or paste image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Or paste image URL"
              className="flex-1 rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
            />
          </div>
          {imageUrl && (
            <div className="mt-2 relative inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Gift preview"
                className="h-16 w-24 object-cover rounded-xl border border-[#D8B66A]/30"
              />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                aria-label="Remove image"
                className="absolute -top-2 -right-2 rounded-full bg-[#B83232] p-1 text-white shadow cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="gold" loading={saving || uploading}>
            {initialWish ? "Save Changes" : "Add to My Wishlist"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
