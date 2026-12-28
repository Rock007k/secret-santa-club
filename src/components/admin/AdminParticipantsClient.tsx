"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Plus, Search, Trash2, UserPlus } from "lucide-react";
import { AdminShell } from "./AdminShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { FESTIVE_AVATARS } from "@/constants/christmas";
import type { PublicEvent, PublicParticipant, WishlistItemRecord } from "@/types";

interface AdminParticipantsClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  initialParticipants: PublicParticipant[];
  wishes: WishlistItemRecord[];
}

export function AdminParticipantsClient({
  event,
  participant,
  isAdmin,
  initialParticipants,
  wishes,
}: AdminParticipantsClientProps) {
  const [participants, setParticipants] = useState(initialParticipants);
  const [query, setQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState<string>(FESTIVE_AVATARS[0]);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<PublicParticipant | null>(null);

  const wishCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of wishes) {
      map.set(w.participant_id, (map.get(w.participant_id) ?? 0) + 1);
    }
    return map;
  }, [wishes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter((p) => p.display_name.toLowerCase().includes(q));
  }, [participants, query]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedLink(null);
    setAdding(true);
    try {
      const res = await fetch(`/api/events/${event.slug}/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: newName, avatar: newAvatar }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not add participant");
        return;
      }
      setParticipants((prev) => [...prev, json.participant]);
      setCreatedLink(json.continuationUrl);
      setNewName("");
    } catch {
      setError("Network error while adding participant");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async () => {
    if (!confirmRemove) return;
    const res = await fetch(`/api/events/${event.slug}/participants/${confirmRemove.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setParticipants((prev) => prev.filter((p) => p.id !== confirmRemove.id));
    }
    setConfirmRemove(null);
  };

  const drawActive = event.draw_status === "completed" || event.draw_status === "revealed";

  return (
    <AdminShell event={event} participant={participant} isAdmin={isAdmin}>
      <div className="space-y-6">
        <div className="glass-emerald rounded-3xl p-6 space-y-4">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-[#D8B66A]" />
            Participant Management ({participants.length})
          </h1>

          {error && (
            <div className="rounded-xl border border-[#B83232]/50 bg-[#B83232]/20 px-4 py-2.5 text-xs text-[#ffd2d2]">
              {error}
            </div>
          )}

          {createdLink && (
            <div className="rounded-2xl bg-[#07221B]/85 border border-[#D8B66A]/35 p-4 space-y-2">
              <p className="text-xs font-semibold text-[#D8B66A]">
                Participant Added! Share this personal continuation link with them:
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={createdLink}
                  className="flex-1 rounded-lg bg-[#0B3027] border border-white/10 px-3 py-1.5 text-xs text-white"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(createdLink);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
          )}

          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
            <select
              value={newAvatar}
              onChange={(e) => setNewAvatar(e.target.value)}
              aria-label="Select participant avatar"
              className="rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2.5 text-lg"
            >
              {FESTIVE_AVATARS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Add guest manually (e.g. Elena Rossi)"
              className="flex-1 rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
            />
            <Button type="submit" variant="gold" loading={adding}>
              <Plus className="h-4 w-4" />
              Add Participant
            </Button>
          </form>
        </div>

        <div className="glass-emerald rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold text-white">All Guests</h2>
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-[#F8F3E8]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search participants..."
                className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] pl-9 pr-3 py-2 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-white/10">
            {filtered.map((p) => {
              const count = wishCountMap.get(p.id) ?? 0;
              return (
                <div
                  key={p.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{p.avatar}</span>
                    <div>
                      <p className="font-medium text-white">{p.display_name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge variant={count > 0 ? "gold" : "muted"}>
                          {count > 0 ? `${count} wishes` : "No wishes yet"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href={`/e/${event.slug}/wishlist/${p.id}`}>
                      <Button variant="outline" size="sm">
                        View Wishlist
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmRemove(p)}
                      aria-label={`Remove ${p.display_name}`}
                      className="text-[#f5a5a5] hover:bg-[#B83232]/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(confirmRemove)}
        onClose={() => setConfirmRemove(null)}
        title={`Remove ${confirmRemove?.display_name}?`}
      >
        <div className="space-y-4 text-sm text-[#F8F3E8]/80">
          <p>
            Are you sure you want to remove <strong>{confirmRemove?.display_name}</strong> from{" "}
            {event.name}?
          </p>
          {drawActive && (
            <div className="rounded-xl border border-[#B83232]/50 bg-[#B83232]/20 p-3 text-xs text-[#ffd2d2]">
              Warning: A Secret Santa draw is currently active. Removing this participant will reset the draw and require running a fresh assignment for the remaining guests.
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmRemove(null)}>
              Cancel
            </Button>
            <Button variant="crimson" onClick={handleRemove}>
              Remove Participant
            </Button>
          </div>
        </div>
      </Modal>
    </AdminShell>
  );
}
