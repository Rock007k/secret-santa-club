"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Gift,
  KeyRound,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { EventShell } from "@/components/layout/EventShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { triggerFestiveConfetti } from "@/components/animations/ConfettiBurst";
import { CURRENCIES, FESTIVE_AVATARS } from "@/constants/christmas";
import { buildAbsoluteUrl, formatCurrency } from "@/lib/utils";
import type {
  DrawStatus,
  EventExclusionRecord,
  EventStatus,
  PublicEvent,
  PublicParticipant,
  WishlistItemRecord,
} from "@/types";

interface HostConsoleClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  initialParticipants: PublicParticipant[];
  initialWishes: WishlistItemRecord[];
  initialExclusions: EventExclusionRecord[];
}

type HostTab = "draw" | "friends" | "settings" | "export";

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 16);
}

export function HostConsoleClient({
  event,
  participant,
  isAdmin,
  initialParticipants,
  initialWishes,
  initialExclusions,
}: HostConsoleClientProps) {
  const router = useRouter();
  const [pinInput, setPinInput] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<HostTab>("draw");
  const [participants, setParticipants] = useState(initialParticipants);
  const [wishes, setWishes] = useState(initialWishes);
  const [exclusions, setExclusions] = useState(initialExclusions);
  const [drawStatus, setDrawStatus] = useState<DrawStatus>(event.draw_status);

  // Draw & exclusions state
  const [personA, setPersonA] = useState(initialParticipants[0]?.id || "");
  const [personB, setPersonB] = useState(initialParticipants[1]?.id || "");
  const [drawing, setDrawing] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Add friend state
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState<string>(FESTIVE_AVATARS[0]);
  const [addingFriend, setAddingFriend] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  // Settings state
  const [eventName, setEventName] = useState(event.name);
  const [welcomeMsg, setWelcomeMsg] = useState(event.welcome_message);
  const [exchangeDate, setExchangeDate] = useState(toDatetimeLocal(event.exchange_date));
  const [currency, setCurrency] = useState(event.currency);
  const [minBudget, setMinBudget] = useState(String(event.minimum_budget));
  const [maxBudget, setMaxBudget] = useState(String(event.maximum_budget));
  const [status, setStatus] = useState<EventStatus>(event.status);
  const [savingSettings, setSavingSettings] = useState(false);

  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants]
  );

  const wishCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of wishes) {
      map.set(w.participant_id, (map.get(w.participant_id) ?? 0) + 1);
    }
    return map;
  }, [wishes]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setUnlocking(true);
    try {
      const res = await fetch(`/api/events/${event.slug}/admin/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostPin: pinInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Incorrect Host PIN");
        setUnlocking(false);
        return;
      }
      router.refresh();
    } catch {
      setAuthError("Network error verifying Host PIN");
      setUnlocking(false);
    }
  };

  if (!isAdmin) {
    return (
      <EventShell event={event} participant={participant} isAdmin={false}>
        <div className="max-w-md mx-auto mt-10 glass-emerald rounded-3xl p-8 space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D8B66A]/20 border border-[#D8B66A]/40 text-[#D8B66A]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-serif text-2xl text-white">Host Controls</h1>
              <p className="text-xs text-[#F8F3E8]/70">
                Unlock to run the Secret Santa draw or edit party settings.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-[#B83232]/50 bg-[#B83232]/20 px-3.5 py-2.5 text-xs text-[#ffd2d2]"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label htmlFor="host-pin" className="block text-xs font-medium mb-1">
                Host PIN
              </label>
              <input
                id="host-pin"
                type="password"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter Host PIN (default: 2512)"
                className="w-full rounded-xl border border-[#D8B66A]/35 bg-[#07221B] px-3.5 py-2.5 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-[#F8F3E8]/55">
                Tip: Customize your Host PIN anytime via the <code>HOST_PIN</code> environment variable.
              </p>
            </div>
            <Button type="submit" variant="gold" className="w-full" loading={unlocking}>
              <KeyRound className="h-4 w-4" />
              Unlock Host Controls
            </Button>
          </form>
        </div>
      </EventShell>
    );
  }

  const handleStartDraw = async () => {
    setError(null);
    setNotice(null);
    setDrawing(true);
    try {
      const [res] = await Promise.all([
        fetch(`/api/events/${event.slug}/santa/draw`, { method: "POST" }),
        new Promise((r) => setTimeout(r, 900)),
      ]);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not complete draw.");
        return;
      }
      setDrawStatus("completed");
      setNotice(
        `Secret Santa Draw complete for ${json.participantCount} friends! Everyone can now open the Secret Santa tab to see their match.`
      );
      triggerFestiveConfetti("celebration");
    } catch {
      setError("Network error running draw.");
    } finally {
      setDrawing(false);
    }
  };

  const handleRevealAll = async () => {
    setError(null);
    const res = await fetch(`/api/events/${event.slug}/santa/reveal`, { method: "POST" });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Could not reveal Santas.");
      return;
    }
    setDrawStatus("revealed");
    setNotice("All Secret Santa identities are now revealed!");
    triggerFestiveConfetti("celebration");
  };

  const handleResetDraw = async () => {
    const res = await fetch(`/api/events/${event.slug}/santa/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: true }),
    });
    if (res.ok) {
      setDrawStatus("pending");
      setNotice("Draw reset. You can add/remove friends or rules and draw again.");
    }
    setResetOpen(false);
  };

  const handleAddExclusion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch(`/api/events/${event.slug}/admin/exclusions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        participant_id: personA,
        excluded_participant_id: personB,
        bidirectional: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Could not add exclusion.");
      return;
    }
    setExclusions((prev) => {
      const ids = new Set(prev.map((x) => x.id));
      return [...prev, ...(json.exclusions as EventExclusionRecord[]).filter((x) => !ids.has(x.id))];
    });
  };

  const handleRemoveExclusion = async (id: string) => {
    const res = await fetch(`/api/events/${event.slug}/admin/exclusions?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setExclusions((prev) => prev.filter((x) => x.id !== id));
    }
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAddingFriend(true);
    try {
      const res = await fetch(`/api/events/${event.slug}/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: newName, avatar: newAvatar }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not add friend.");
        return;
      }
      setParticipants((prev) => [...prev, json.participant]);
      setNewName("");
      setNotice(`${json.participant.display_name} added to the party!`);
    } finally {
      setAddingFriend(false);
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    const res = await fetch(`/api/events/${event.slug}/participants/${friendId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const json = await res.json();
      setParticipants((prev) => prev.filter((p) => p.id !== friendId));
      if (json.drawResetTriggered) {
        setDrawStatus("needs_redraw");
      }
    }
  };

  const handleDeleteWish = async (wishId: string) => {
    const res = await fetch(`/api/events/${event.slug}/wishes/${wishId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setWishes((prev) => prev.filter((w) => w.id !== wishId));
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSavingSettings(true);
    try {
      const res = await fetch(`/api/events/${event.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: eventName,
          welcome_message: welcomeMsg,
          exchange_date: exchangeDate,
          currency,
          minimum_budget: Number(minBudget),
          maximum_budget: Number(maxBudget),
          status,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save settings.");
        return;
      }
      setNotice("Party settings saved!");
      router.refresh();
    } finally {
      setSavingSettings(false);
    }
  };

  const shareUrl = buildAbsoluteUrl("/");
  const canDraw =
    participants.length >= 2 && (drawStatus === "pending" || drawStatus === "needs_redraw");

  return (
    <EventShell event={event} participant={participant} isAdmin>
      <div className="space-y-6">
        {/* Header + Invite Link */}
        <div className="glass-emerald rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D8B66A]">Host Console</p>
            <h1 className="font-serif text-3xl font-semibold text-white mt-1">{eventName}</h1>
            <p className="text-xs text-[#F8F3E8]/70 mt-1">
              {participants.length} friends · {wishes.length} wishes · Budget{" "}
              {formatCurrency(Number(minBudget), currency)}–
              {formatCurrency(Number(maxBudget), currency)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="gold"
              size="sm"
              onClick={async () => {
                await navigator.clipboard.writeText(shareUrl);
                setCopiedInvite(true);
                setTimeout(() => setCopiedInvite(false), 2000);
              }}
            >
              {copiedInvite ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedInvite ? "Copied Party Link" : "Copy Party Link"}
            </Button>
          </div>
        </div>

        {/* Simple 4-Tab Bar */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "draw" as HostTab, label: "Secret Santa Draw", icon: Gift },
            { id: "friends" as HostTab, label: "Friends & Wishes", icon: Users },
            { id: "settings" as HostTab, label: "Party Settings", icon: Settings },
            { id: "export" as HostTab, label: "Export", icon: Download },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium cursor-pointer transition-colors ${
                  tab === item.id
                    ? "bg-[#D8B66A] text-[#0B3027]"
                    : "bg-[#07221B]/70 text-[#F8F3E8]/80 border border-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="rounded-2xl border border-[#B83232]/50 bg-[#B83232]/20 px-4 py-3 text-sm text-[#ffd2d2]">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-2xl border border-[#D8B66A]/45 bg-[#D8B66A]/15 px-4 py-3 text-sm text-[#F8F3E8]">
            {notice}
          </div>
        )}

        {tab === "draw" && (
          <div className="space-y-6">
            <div className="glass-emerald rounded-3xl p-7 sm:p-10 text-center space-y-4">
              <Badge variant={drawStatus === "pending" ? "gold" : "crimson"}>
                Draw Status: {drawStatus.replace("_", " ").toUpperCase()}
              </Badge>
              <h2 className="font-serif text-3xl text-white">
                {drawStatus === "completed" || drawStatus === "revealed"
                  ? "Secret Santa Pairs Are Ready!"
                  : "Ready to Draw Names?"}
              </h2>
              <p className="text-sm text-[#F8F3E8]/75 max-w-lg mx-auto">
                Each of your {participants.length} friends will be randomly paired with someone else—never themselves, and respecting any exclusions below.
              </p>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {canDraw && (
                  <Button variant="gold" size="lg" loading={drawing} onClick={handleStartDraw}>
                    <Sparkles className="h-5 w-5" />
                    {drawing ? "Drawing Names…" : "Start Secret Santa Draw"}
                  </Button>
                )}
                {drawStatus === "completed" && (
                  <Button variant="emerald" size="lg" onClick={handleRevealAll}>
                    <Eye className="h-4 w-4 text-[#D8B66A]" />
                    Reveal All Secret Santas
                  </Button>
                )}
                {drawStatus !== "pending" && (
                  <Button variant="outline" size="lg" onClick={() => setResetOpen(true)}>
                    <RotateCcw className="h-4 w-4" />
                    Reset Draw
                  </Button>
                )}
              </div>
            </div>

            {participants.length >= 2 && (
              <div className="glass-emerald rounded-3xl p-6 space-y-4">
                <h3 className="font-serif text-xl text-white">
                  Pair Exclusions (e.g. Couples / Siblings)
                </h3>
                <form onSubmit={handleAddExclusion} className="grid gap-3 sm:grid-cols-3 items-end">
                  <div>
                    <label className="block text-xs mb-1">Friend A</label>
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
                    <label className="block text-xs mb-1">Cannot Draw Friend B</label>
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
                  <Button type="submit" variant="emerald">
                    <Plus className="h-4 w-4" />
                    Add Exclusion
                  </Button>
                </form>

                {exclusions.length > 0 && (
                  <div className="divide-y divide-white/10 pt-2">
                    {exclusions.map((ex) => (
                      <div key={ex.id} className="py-2 flex items-center justify-between text-sm">
                        <span>
                          {participantMap.get(ex.participant_id)?.display_name} ↔{" "}
                          {participantMap.get(ex.excluded_participant_id)?.display_name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveExclusion(ex.id)}
                          className="text-[#f5a5a5] p-1 cursor-pointer"
                          aria-label="Remove exclusion"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === "friends" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass-emerald rounded-3xl p-6 space-y-4">
              <h2 className="font-serif text-xl text-white">Friends ({participants.length})</h2>
              <form onSubmit={handleAddFriend} className="flex gap-2">
                <select
                  value={newAvatar}
                  onChange={(e) => setNewAvatar(e.target.value)}
                  className="rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-2.5 py-2 text-lg"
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
                  placeholder="Add a friend manually..."
                  className="flex-1 rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2 text-sm text-white"
                />
                <Button type="submit" variant="gold" size="sm" loading={addingFriend}>
                  Add
                </Button>
              </form>

              <div className="divide-y divide-white/10">
                {participants.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{p.avatar}</span>
                      <div>
                        <p className="text-sm font-medium text-white">{p.display_name}</p>
                        <p className="text-xs text-[#D8B66A]">
                          {wishCountMap.get(p.id) ?? 0} wishes
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/wishlist/${p.id}`}>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveFriend(p.id)}
                        className="text-[#f5a5a5] p-1.5 hover:bg-[#B83232]/20 rounded-lg cursor-pointer"
                        aria-label={`Remove ${p.display_name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-emerald rounded-3xl p-6 space-y-4">
              <h2 className="font-serif text-xl text-white">Submitted Wishes ({wishes.length})</h2>
              {wishes.length === 0 ? (
                <p className="text-sm text-[#F8F3E8]/65">No wishes added yet.</p>
              ) : (
                <div className="divide-y divide-white/10 max-h-[480px] overflow-y-auto pr-1">
                  {wishes.map((w) => (
                    <div key={w.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{w.title}</p>
                        <p className="text-xs text-[#D8B66A]">
                          {participantMap.get(w.participant_id)?.display_name} · {w.category}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteWish(w.id)}
                        className="text-[#f5a5a5] p-1.5 hover:bg-[#B83232]/20 rounded-lg cursor-pointer shrink-0"
                        aria-label={`Delete ${w.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="glass-emerald rounded-3xl p-6 sm:p-8 space-y-4 max-w-2xl"
          >
            <h2 className="font-serif text-2xl text-white">Customize Your Celebration</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Celebration Name</label>
                <input
                  type="text"
                  required
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Gift Exchange Date</label>
                <input
                  type="datetime-local"
                  value={exchangeDate}
                  onChange={(e) => setExchangeDate(e.target.value)}
                  className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Joining Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EventStatus)}
                  className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="open">Open for Friends to Join</option>
                  <option value="closed">Closed (No New Joins)</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Min Budget</label>
                  <input
                    type="number"
                    min="0"
                    value={minBudget}
                    onChange={(e) => setMinBudget(e.target.value)}
                    className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Max Budget</label>
                  <input
                    type="number"
                    min="0"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Welcome Note</label>
                <textarea
                  rows={2}
                  value={welcomeMsg}
                  onChange={(e) => setWelcomeMsg(e.target.value)}
                  className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
            <Button type="submit" variant="gold" loading={savingSettings}>
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </form>
        )}

        {tab === "export" && (
          <div className="grid gap-4 sm:grid-cols-2 max-w-2xl">
            <div className="glass-emerald rounded-3xl p-6 space-y-3">
              <FileSpreadsheet className="h-8 w-8 text-[#D8B66A]" />
              <h2 className="font-serif text-xl text-white">Excel Wishlists (.xlsx)</h2>
              <p className="text-xs text-[#F8F3E8]/70">
                Download everyone&apos;s wishes cleanly formatted in Excel (pairings stay private).
              </p>
              <a href={`/api/events/${event.slug}/admin/export?format=xlsx`} download>
                <Button variant="gold" className="w-full">
                  Download Excel
                </Button>
              </a>
            </div>
            <div className="glass-emerald rounded-3xl p-6 space-y-3">
              <FileText className="h-8 w-8 text-[#B83232]" />
              <h2 className="font-serif text-xl text-white">Printable PDF (.pdf)</h2>
              <p className="text-xs text-[#F8F3E8]/70">
                Download a printable holiday gift guide of everyone&apos;s wishlists.
              </p>
              <a href={`/api/events/${event.slug}/admin/export?format=pdf`} download>
                <Button variant="emerald" className="w-full">
                  Download PDF
                </Button>
              </a>
            </div>
          </div>
        )}
      </div>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Reset Secret Santa Draw?">
        <div className="space-y-4 text-sm text-[#F8F3E8]/80">
          <p>
            This clears the current Secret Santa assignments so you can run a fresh draw. Are you sure?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="crimson" onClick={handleResetDraw}>
              Reset Draw
            </Button>
          </div>
        </div>
      </Modal>
    </EventShell>
  );
}
