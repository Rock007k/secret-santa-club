"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Eye, Gift, Plus, RotateCcw, ShieldCheck, Snowflake, Sparkles, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { AdminShell } from "./AdminShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { triggerFestiveConfetti } from "@/components/animations/ConfettiBurst";
import type {
  DrawStatus,
  EventExclusionRecord,
  PublicEvent,
  PublicParticipant,
  SantaDrawRecord,
} from "@/types";

interface AdminDrawClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  participants: PublicParticipant[];
  initialExclusions: EventExclusionRecord[];
  initialDraws: SantaDrawRecord[];
}

export function AdminDrawClient({
  event,
  participant,
  isAdmin,
  participants,
  initialExclusions,
  initialDraws,
}: AdminDrawClientProps) {
  const [drawStatus, setDrawStatus] = useState<DrawStatus>(event.draw_status);
  const [exclusions, setExclusions] = useState<EventExclusionRecord[]>(initialExclusions);
  const [draws, setDraws] = useState<SantaDrawRecord[]>(initialDraws);
  const [personA, setPersonA] = useState(participants[0]?.id || "");
  const [personB, setPersonB] = useState(participants[1]?.id || "");
  const [bidirectional, setBidirectional] = useState(true);
  const [drawing, setDrawing] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants]
  );

  const handleAddExclusion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch(`/api/events/${event.slug}/admin/exclusions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        participant_id: personA,
        excluded_participant_id: personB,
        bidirectional,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Could not add exclusion rule.");
      return;
    }
    setExclusions((prev) => {
      const existingIds = new Set(prev.map((x) => x.id));
      const added = (json.exclusions as EventExclusionRecord[]).filter(
        (x) => !existingIds.has(x.id)
      );
      return [...prev, ...added];
    });
  };

  const handleRemoveExclusion = async (id: string) => {
    const res = await fetch(`/api/events/${event.slug}/admin/exclusions?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setExclusions((prev) => prev.filter((ex) => ex.id !== id));
    }
  };

  const handleStartDraw = async () => {
    setError(null);
    setSuccessMsg(null);
    setDrawing(true);

    // Suspenseful Christmas drawing animation delay + real server-side draw
    try {
      const [res] = await Promise.all([
        fetch(`/api/events/${event.slug}/santa/draw`, { method: "POST" }),
        new Promise((resolve) => setTimeout(resolve, 1100)),
      ]);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not complete Secret Santa draw.");
        return;
      }
      setDrawStatus("completed");
      setDraws((prev) => [
        {
          id: json.drawId,
          event_id: event.id,
          status: "completed",
          completed_at: json.completedAt,
          algorithm_version: "csprng-derangement-v1",
          created_at: json.completedAt,
        },
        ...prev,
      ]);
      setSuccessMsg(
        `Draw complete! ${json.participantCount} guests have been secretly paired. Each participant can now unwrap only their own match.`
      );
      triggerFestiveConfetti("celebration");
    } catch {
      setError("Network error while executing Secret Santa draw.");
    } finally {
      setDrawing(false);
    }
  };

  const handleResetDraw = async () => {
    setError(null);
    const res = await fetch(`/api/events/${event.slug}/santa/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: true }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Could not reset draw.");
      setResetModalOpen(false);
      return;
    }
    setDrawStatus("pending");
    setSuccessMsg("Secret Santa draw has been reset. You can adjust guests or exclusions and draw again.");
    setResetModalOpen(false);
  };

  const handleRevealAll = async () => {
    setError(null);
    const res = await fetch(`/api/events/${event.slug}/santa/reveal`, {
      method: "POST",
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Could not reveal Secret Santa identities.");
      return;
    }
    setDrawStatus("revealed");
    setSuccessMsg("Secret Santa identities are now revealed! Guests can see who gifted to them.");
    triggerFestiveConfetti("celebration");
  };

  const canDraw =
    participants.length >= 2 && (drawStatus === "pending" || drawStatus === "needs_redraw");

  return (
    <AdminShell event={event} participant={participant} isAdmin={isAdmin}>
      <div className="space-y-6">
        <div className="glass-emerald rounded-3xl p-6 sm:p-10 text-center space-y-5">
          <div className="flex justify-center">
            <motion.div
              animate={
                drawing
                  ? { scale: [1, 1.15, 0.95, 1.1], rotate: [0, -8, 8, 0] }
                  : { y: [0, -5, 0] }
              }
              transition={{ duration: drawing ? 0.7 : 3, repeat: Infinity }}
              className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#B83232] border-2 border-[#D8B66A] shadow-[0_0_40px_rgba(216,182,106,0.35)]"
            >
              {drawing ? (
                <Snowflake className="h-10 w-10 text-white animate-spin" />
              ) : (
                <Gift className="h-10 w-10 text-white" />
              )}
            </motion.div>
          </div>

          <div>
            <Badge variant={drawStatus === "pending" ? "gold" : "crimson"}>
              Draw Status: {drawStatus.replace("_", " ").toUpperCase()}
            </Badge>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white mt-3">
              Automatic Secret Santa Draw
            </h1>
            <p className="text-sm text-[#F8F3E8]/75 max-w-xl mx-auto mt-2">
              Cryptographically assigns each of the {participants.length} active participants a unique recipient—never themselves, respecting all exclusion rules, and keeping pairings strictly private.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="max-w-xl mx-auto rounded-2xl border border-[#B83232]/50 bg-[#B83232]/20 px-4 py-3 text-sm text-[#ffd2d2]"
            >
              {error}
            </div>
          )}

          {successMsg && (
            <div className="max-w-xl mx-auto rounded-2xl border border-[#D8B66A]/45 bg-[#D8B66A]/15 px-4 py-3 text-sm text-[#F8F3E8]">
              {successMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {canDraw && (
              <Button
                type="button"
                variant="gold"
                size="lg"
                loading={drawing}
                onClick={handleStartDraw}
              >
                <Sparkles className="h-5 w-5" />
                {drawing ? "Drawing Secret Santas…" : "Start the Secret Santa Draw"}
              </Button>
            )}

            {drawStatus === "completed" && (
              <Button type="button" variant="emerald" size="lg" onClick={handleRevealAll}>
                <Eye className="h-4 w-4 text-[#D8B66A]" />
                Reveal Secret Santa Identities
              </Button>
            )}

            {(drawStatus === "completed" ||
              drawStatus === "revealed" ||
              drawStatus === "needs_redraw") && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setResetModalOpen(true)}
              >
                <RotateCcw className="h-4 w-4" />
                Reset Draw
              </Button>
            )}
          </div>

          {participants.length < 2 && (
            <p className="text-xs text-[#f5a5a5]">
              At least 2 active participants are needed before running the draw.
            </p>
          )}
        </div>

        {/* Exclusion Rules */}
        <div className="glass-emerald rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#D8B66A]" />
              Exclusion Rules ({exclusions.length})
            </h2>
            <p className="text-xs text-[#F8F3E8]/70 mt-1">
              Prevent specific pairs (e.g., partners or household members) from drawing each other.
            </p>
          </div>

          {participants.length >= 2 && (
            <form onSubmit={handleAddExclusion} className="grid gap-3 sm:grid-cols-4 items-end">
              <div>
                <label className="block text-xs mb-1">Participant</label>
                <select
                  value={personA}
                  onChange={(e) => setPersonA(e.target.value)}
                  className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2 text-sm text-white"
                >
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.display_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs mb-1">Cannot Draw</label>
                <select
                  value={personB}
                  onChange={(e) => setPersonB(e.target.value)}
                  className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2 text-sm text-white"
                >
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.display_name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs pb-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bidirectional}
                  onChange={(e) => setBidirectional(e.target.checked)}
                  className="accent-[#D8B66A]"
                />
                Mutual exclusion (both ways)
              </label>
              <Button type="submit" variant="emerald" size="md">
                <Plus className="h-4 w-4" />
                Add Rule
              </Button>
            </form>
          )}

          {exclusions.length > 0 && (
            <div className="divide-y divide-white/10 pt-2">
              {exclusions.map((ex) => {
                const a = participantMap.get(ex.participant_id);
                const b = participantMap.get(ex.excluded_participant_id);
                return (
                  <div
                    key={ex.id}
                    className="py-2.5 flex items-center justify-between text-sm"
                  >
                    <span>
                      {a?.display_name || "Unknown"} <strong>cannot draw</strong>{" "}
                      {b?.display_name || "Unknown"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExclusion(ex.id)}
                      aria-label="Delete exclusion rule"
                      className="text-[#f5a5a5] hover:bg-[#B83232]/20 p-1.5 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Draw Audit Log */}
        <div className="glass-emerald rounded-3xl p-6 space-y-3">
          <h2 className="font-serif text-xl font-semibold text-white">Draw Audit History</h2>
          {draws.length === 0 ? (
            <p className="text-xs text-[#F8F3E8]/65">No draws executed yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {draws.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between border-b border-white/10 pb-2"
                >
                  <span>
                    Draw <code className="text-[#D8B66A]">{d.id.slice(0, 8)}</code> · Status:{" "}
                    <strong>{d.status}</strong> ({d.algorithm_version})
                  </span>
                  <span className="text-[#F8F3E8]/60">
                    {format(new Date(d.completed_at), "MMM d, yyyy HH:mm")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Secret Santa Draw?"
      >
        <div className="space-y-4 text-sm text-[#F8F3E8]/80">
          <p>
            Resetting clears all existing Secret Santa assignments so you can add/remove guests or update exclusions and run a fresh draw. Are you sure?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="crimson" onClick={handleResetDraw}>
              Confirm Reset Draw
            </Button>
          </div>
        </div>
      </Modal>
    </AdminShell>
  );
}
