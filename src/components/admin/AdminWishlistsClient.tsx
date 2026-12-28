"use client";

import React, { useMemo, useState } from "react";
import { Flag, Pencil, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { AdminShell } from "./AdminShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency } from "@/lib/utils";
import type {
  ModerationLogRecord,
  PublicEvent,
  PublicParticipant,
  WishlistItemRecord,
} from "@/types";

interface AdminWishlistsClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  participants: PublicParticipant[];
  initialWishes: WishlistItemRecord[];
  initialLogs: ModerationLogRecord[];
}

export function AdminWishlistsClient({
  event,
  participant,
  isAdmin,
  participants,
  initialWishes,
  initialLogs,
}: AdminWishlistsClientProps) {
  const [wishes, setWishes] = useState(initialWishes);
  const [logs, setLogs] = useState(initialLogs);
  const [editing, setEditing] = useState<WishlistItemRecord | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editReason, setEditReason] = useState("");
  const [saving, setSaving] = useState(false);

  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants]
  );

  const toggleFlag = async (wish: WishlistItemRecord) => {
    const res = await fetch(`/api/events/${event.slug}/wishes/${wish.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        is_flagged: !wish.is_flagged,
        flag_reason: !wish.is_flagged ? "Flagged by event organizer for review" : null,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setWishes((prev) => prev.map((w) => (w.id === wish.id ? json.wish : w)));
    }
  };

  const deleteWish = async (wish: WishlistItemRecord) => {
    const res = await fetch(`/api/events/${event.slug}/wishes/${wish.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setWishes((prev) => prev.filter((w) => w.id !== wish.id));
      setLogs((prev) => [
        {
          id: crypto.randomUUID(),
          event_id: event.id,
          admin_action: "wish_deleted",
          target_id: wish.id,
          reason: `Deleted wish "${wish.title}"`,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${event.slug}/wishes/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          description: editDesc,
          moderation_reason: editReason || "Moderated by organizer",
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setWishes((prev) => prev.map((w) => (w.id === editing.id ? json.wish : w)));
        setEditing(null);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell event={event} participant={participant} isAdmin={isAdmin}>
      <div className="space-y-6">
        <div className="glass-emerald rounded-3xl p-6 space-y-4">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
            Wishlist Moderation ({wishes.length} items)
          </h1>

          {wishes.length === 0 ? (
            <p className="text-sm text-[#F8F3E8]/70">No wishlist items have been submitted yet.</p>
          ) : (
            <div className="divide-y divide-white/10">
              {wishes.map((w) => {
                const owner = participantMap.get(w.participant_id);
                return (
                  <div
                    key={w.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-white">{w.title}</span>
                        <Badge variant="muted">{w.category}</Badge>
                        {w.estimated_price !== null && (
                          <Badge variant="gold">
                            {formatCurrency(w.estimated_price, event.currency)}
                          </Badge>
                        )}
                        {w.is_flagged && <Badge variant="crimson">Flagged</Badge>}
                      </div>
                      <p className="text-xs text-[#D8B66A]">
                        By {owner ? `${owner.avatar} ${owner.display_name}` : "Unknown guest"}
                      </p>
                      {w.description && (
                        <p className="text-xs text-[#F8F3E8]/70 line-clamp-2">{w.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleFlag(w)}
                      >
                        <Flag className="h-3.5 w-3.5" />
                        {w.is_flagged ? "Unflag" : "Flag"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditing(w);
                          setEditTitle(w.title);
                          setEditDesc(w.description);
                          setEditReason("");
                        }}
                        aria-label={`Edit ${w.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteWish(w)}
                        aria-label={`Delete ${w.title}`}
                        className="text-[#f5a5a5] hover:bg-[#B83232]/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass-emerald rounded-3xl p-6 space-y-3">
          <h2 className="font-serif text-xl font-semibold text-white">Moderation Log</h2>
          {logs.length === 0 ? (
            <p className="text-xs text-[#F8F3E8]/65">No moderation actions recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {logs.map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between border-b border-white/10 pb-2"
                >
                  <span className="text-[#F8F3E8]/85">
                    <strong className="text-[#D8B66A]">{log.admin_action}</strong> — {log.reason}
                  </span>
                  <span className="text-[#F8F3E8]/50">
                    {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Moderate Wishlist Item"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Title</label>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Moderation Note</label>
            <input
              type="text"
              value={editReason}
              onChange={(e) => setEditReason(e.target.value)}
              placeholder="Reason for edit"
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" loading={saving}>
              Save Moderation
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
