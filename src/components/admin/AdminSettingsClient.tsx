"use client";

import React, { useState } from "react";
import { Check, Save } from "lucide-react";
import { AdminShell } from "./AdminShell";
import { Button } from "@/components/ui/Button";
import { CURRENCIES } from "@/constants/christmas";
import type { EventStatus, EventVisibility, PublicEvent, PublicParticipant } from "@/types";

interface AdminSettingsClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
}

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 16);
}

export function AdminSettingsClient({
  event,
  participant,
  isAdmin,
}: AdminSettingsClientProps) {
  const [name, setName] = useState(event.name);
  const [description, setDescription] = useState(event.description);
  const [eventDate, setEventDate] = useState(toDatetimeLocal(event.event_date));
  const [exchangeDate, setExchangeDate] = useState(toDatetimeLocal(event.exchange_date));
  const [deadline, setDeadline] = useState(toDatetimeLocal(event.wishlist_deadline));
  const [currency, setCurrency] = useState(event.currency);
  const [minBudget, setMinBudget] = useState(String(event.minimum_budget));
  const [maxBudget, setMaxBudget] = useState(String(event.maximum_budget));
  const [welcomeMessage, setWelcomeMessage] = useState(event.welcome_message);
  const [visibility, setVisibility] = useState<EventVisibility>(event.visibility);
  const [status, setStatus] = useState<EventStatus>(event.status);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const res = await fetch(`/api/events/${event.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          event_date: eventDate,
          exchange_date: exchangeDate,
          wishlist_deadline: deadline || null,
          currency,
          minimum_budget: Number(minBudget),
          maximum_budget: Number(maxBudget),
          welcome_message: welcomeMessage,
          visibility,
          status,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to update settings.");
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell event={event} participant={participant} isAdmin={isAdmin}>
      <form onSubmit={handleSave} className="glass-emerald rounded-3xl p-6 sm:p-8 space-y-5 max-w-3xl">
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
          Event Configuration
        </h1>

        {error && (
          <div className="rounded-xl border border-[#B83232]/50 bg-[#B83232]/20 px-4 py-2.5 text-xs text-[#ffd2d2]">
            {error}
          </div>
        )}

        {saved && (
          <div className="rounded-xl border border-[#D8B66A]/45 bg-[#D8B66A]/15 px-4 py-2.5 text-xs text-[#D8B66A] flex items-center gap-2">
            <Check className="h-4 w-4" /> Event configuration saved!
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Event Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Event Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as EventStatus)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="draft">Draft</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Visibility</label>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as EventVisibility)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="link_only">Invite Link Only</option>
              <option value="public">Publicly Listed</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Event Date</label>
            <input
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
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
            <label className="block text-xs font-medium mb-1">Wishlist Submission Deadline</label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
            />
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

          <div>
            <label className="block text-xs font-medium mb-1">Minimum Budget</label>
            <input
              type="number"
              min="0"
              value={minBudget}
              onChange={(e) => setMinBudget(e.target.value)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Maximum Budget</label>
            <input
              type="number"
              min="0"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Welcome Message</label>
            <textarea
              rows={2}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              className="w-full rounded-xl border border-[#D8B66A]/30 bg-[#07221B] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <Button type="submit" variant="gold" loading={saving}>
          <Save className="h-4 w-4" />
          Save Settings
        </Button>
      </form>
    </AdminShell>
  );
}
