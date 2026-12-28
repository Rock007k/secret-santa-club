"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Copy, KeyRound, Sparkles } from "lucide-react";
import { FESTIVE_AVATARS } from "@/constants/christmas";
import { Button } from "@/components/ui/Button";
import { GiftBoxReveal } from "@/components/animations/GiftBoxReveal";
import { triggerFestiveConfetti } from "@/components/animations/ConfettiBurst";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SnowfallBackdrop } from "@/components/animations/SnowfallBackdrop";
import type { PublicEvent, PublicParticipant } from "@/types";

interface JoinEventClientProps {
  event: PublicEvent;
  existingParticipant: PublicParticipant | null;
}

export function JoinEventClient({ event, existingParticipant }: JoinEventClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const recoverToken = searchParams.get("recover");

  const [displayName, setDisplayName] = useState("");
  const [avatar, setAvatar] = useState<string>(FESTIVE_AVATARS[0]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [recovering, setRecovering] = useState(Boolean(recoverToken));
  const [error, setError] = useState<string | null>(null);
  const [joinedResult, setJoinedResult] = useState<{
    participant: PublicParticipant;
    recoveryUrl: string;
  } | null>(null);
  const [copiedRecovery, setCopiedRecovery] = useState(false);

  useEffect(() => {
    if (!recoverToken) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/events/${event.slug}/participants/recover`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: recoverToken }),
        });
        if (!active) return;
        if (res.ok) {
          router.replace(`/e/${event.slug}/dashboard`);
          router.refresh();
          return;
        }
        const json = await res.json();
        setError(json.error || "Could not restore your session from this continuation link.");
      } catch {
        if (active) setError("Network error while restoring your session.");
      } finally {
        if (active) setRecovering(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [recoverToken, event.slug, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/events/${event.slug}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: displayName,
          avatar,
          accepted_terms: acceptedTerms,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to join this event.");
        setSubmitting(false);
        return;
      }

      triggerFestiveConfetti("celebration");
      setJoinedResult(json);
    } catch {
      setError("Network error while joining. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyRecovery = async () => {
    if (!joinedResult) return;
    try {
      await navigator.clipboard.writeText(joinedResult.recoveryUrl);
      setCopiedRecovery(true);
      setTimeout(() => setCopiedRecovery(false), 2000);
    } catch {
      // ignore
    }
  };

  if (recovering) {
    return (
      <div className="min-h-screen bg-christmas-night flex items-center justify-center p-6 text-center">
        <div className="glass-emerald rounded-3xl p-8 max-w-sm w-full">
          <Sparkles className="h-8 w-8 text-[#D8B66A] mx-auto animate-pulse" />
          <h2 className="font-serif text-2xl text-white mt-4">Restoring Your Festive Pass…</h2>
          <p className="text-xs text-[#F8F3E8]/70 mt-2">
            Verifying your personal continuation link.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-christmas-night text-[#F8F3E8]">
      <SnowfallBackdrop snowCount={22} goldParticles={12} />
      <SiteHeader showCreateButton={false} />

      <main className="relative z-10 mx-auto max-w-2xl px-4 py-12 sm:px-6">
        {joinedResult ? (
          <div className="space-y-6">
            <GiftBoxReveal
              title={`Ho Ho Ho, ${joinedResult.participant.display_name}!`}
              closedPrompt="Tap the Christmas gift box to unwrap Santa's welcome"
              revealedMessage="Ho Ho Ho! Welcome to The Secret Santa Club. Your Christmas adventure starts here — add your wishes to the sky and discover everyone's holiday dreams!"
              ctaLabel="Go to My Celebration Dashboard"
              onCtaClick={() => {
                router.push(`/e/${event.slug}/dashboard`);
                router.refresh();
              }}
            />

            <div className="glass-emerald rounded-3xl p-6 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D8B66A] flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5" /> Your Personal Continuation Link
              </p>
              <p className="text-xs text-[#F8F3E8]/75">
                No password required! Save this link if you want to edit your wishlist or check your Secret Santa assignment from another phone or browser.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={joinedResult.recoveryUrl}
                  aria-label="Personal Continuation Link"
                  className="flex-1 rounded-xl bg-[#07221B] border border-white/10 px-3 py-2 text-xs text-white select-all"
                />
                <Button type="button" variant="outline" size="sm" onClick={copyRecovery}>
                  {copiedRecovery ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedRecovery ? "Copied" : "Copy Link"}
                </Button>
              </div>
            </div>
          </div>
        ) : existingParticipant ? (
          <div className="glass-emerald rounded-3xl p-8 text-center space-y-4">
            <div className="text-5xl">{existingParticipant.avatar}</div>
            <h1 className="font-serif text-3xl text-white">
              Welcome back, {existingParticipant.display_name}!
            </h1>
            <p className="text-sm text-[#F8F3E8]/75">
              You are already signed in to {event.name}.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link href={`/e/${event.slug}/dashboard`}>
                <Button variant="gold" size="lg">
                  Go to Dashboard
                </Button>
              </Link>
              <Link href={`/e/${event.slug}/wishlist`}>
                <Button variant="outline" size="lg">
                  Manage My Wishlist
                </Button>
              </Link>
            </div>
          </div>
        ) : event.status !== "open" ? (
          <div className="glass-emerald rounded-3xl p-8 text-center space-y-4">
            <h1 className="font-serif text-3xl text-white">Registration Is Closed</h1>
            <p className="text-sm text-[#F8F3E8]/75">
              {event.name} is currently not accepting new participants. If you already joined, open your personal continuation link.
            </p>
            <Link href={`/e/${event.slug}`}>
              <Button variant="outline">Back to Event Page</Button>
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="glass-emerald rounded-3xl p-6 sm:p-10 space-y-6 shadow-2xl"
          >
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.22em] text-[#D8B66A]">
                {event.name}
              </p>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-white">
                Join the Christmas Celebration
              </h1>
              <p className="mt-2 text-sm text-[#F8F3E8]/75">
                Pick your display name and festive avatar—no account or password needed.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-[#B83232]/50 bg-[#B83232]/20 px-4 py-3 text-sm text-[#ffd2d2]"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="display_name" className="block text-sm font-medium mb-1.5">
                Your Display Name *
              </label>
              <input
                id="display_name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                maxLength={80}
                required
                className="w-full rounded-xl border border-[#D8B66A]/35 bg-[#07221B]/85 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#D8B66A] focus:outline-none"
              />
              <p className="mt-1 text-xs text-[#F8F3E8]/55">
                If someone shares your first name, add your last initial so your Secret Santa knows it&apos;s you.
              </p>
            </div>

            <div>
              <span className="block text-sm font-medium mb-2">Choose Your Festive Avatar</span>
              <div className="grid grid-cols-8 gap-2">
                {FESTIVE_AVATARS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setAvatar(emoji)}
                    aria-label={`Select avatar ${emoji}`}
                    aria-pressed={avatar === emoji}
                    className={`h-11 rounded-xl text-2xl flex items-center justify-center transition-all cursor-pointer ${
                      avatar === emoji
                        ? "bg-[#D8B66A]/25 border-2 border-[#D8B66A] scale-105"
                        : "bg-[#07221B]/70 border border-white/10 hover:border-[#D8B66A]/45"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-2xl bg-[#07221B]/65 border border-white/10 p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 accent-[#D8B66A]"
              />
              <span className="text-xs text-[#F8F3E8]/80 leading-relaxed">
                I agree to participate kindly in {event.name}, respect the gift budget, keep my Secret Santa recipient thoughtful, and accept the event&apos;s privacy notice (no email/password stored; secure session cookie used).
              </span>
            </label>

            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="w-full"
              loading={submitting}
              disabled={!displayName.trim() || !acceptedTerms}
            >
              Join the Christmas Celebration
            </Button>
          </form>
        )}
      </main>
    </div>
  );
}
