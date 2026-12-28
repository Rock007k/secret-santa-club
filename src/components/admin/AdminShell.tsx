"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  Download,
  Gift,
  HeartHandshake,
  KeyRound,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EventShell } from "@/components/layout/EventShell";
import { Button } from "@/components/ui/Button";
import type { PublicEvent, PublicParticipant } from "@/types";

interface AdminShellProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  children: React.ReactNode;
}

export function AdminShell({ event, participant, isAdmin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const adminTokenParam = searchParams.get("adminToken");

  const [tokenInput, setTokenInput] = useState("");
  const [authenticating, setAuthenticating] = useState(Boolean(adminTokenParam && !isAdmin));
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!adminTokenParam || isAdmin) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/events/${event.slug}/admin/session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adminToken: adminTokenParam }),
        });
        if (!active) return;
        if (res.ok) {
          // Strip raw token from URL after setting HttpOnly cookie
          router.replace(pathname || `/e/${event.slug}/admin`);
          router.refresh();
          return;
        }
        const json = await res.json();
        setAuthError(json.error || "Invalid administrator recovery token.");
      } catch {
        if (active) setAuthError("Network error verifying admin credentials.");
      } finally {
        if (active) setAuthenticating(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [adminTokenParam, isAdmin, event.slug, pathname, router]);

  const handleManualTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthenticating(true);
    try {
      const res = await fetch(`/api/events/${event.slug}/admin/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminToken: tokenInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Invalid administrator token.");
        setAuthenticating(false);
        return;
      }
      router.refresh();
    } catch {
      setAuthError("Network error verifying admin credentials.");
      setAuthenticating(false);
    }
  };

  const base = `/e/${event.slug}/admin`;
  const tabs = [
    { href: base, label: "Overview", icon: LayoutDashboard },
    { href: `${base}/participants`, label: "Participants", icon: Users },
    { href: `${base}/wishlists`, label: "Moderation", icon: HeartHandshake },
    { href: `${base}/draw`, label: "Secret Santa Draw", icon: Gift },
    { href: `${base}/settings`, label: "Settings", icon: Settings },
    { href: `${base}/analytics`, label: "Analytics", icon: BarChart3 },
    { href: `${base}/export`, label: "Export", icon: Download },
  ];

  if (!isAdmin) {
    return (
      <EventShell event={event} participant={participant} isAdmin={false}>
        <div className="max-w-md mx-auto mt-10 glass-emerald rounded-3xl p-8 space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B83232]/20 border border-[#B83232]/40 text-[#f5a5a5]">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-serif text-2xl text-white">Administrator Access</h1>
              <p className="text-xs text-[#F8F3E8]/70">{event.name}</p>
            </div>
          </div>

          <p className="text-sm text-[#F8F3E8]/80">
            Enter your private administrator access token or open your saved Admin Recovery Link to manage this celebration.
          </p>

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-[#B83232]/50 bg-[#B83232]/20 px-3.5 py-2.5 text-xs text-[#ffd2d2]"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleManualTokenSubmit} className="space-y-3">
            <div>
              <label htmlFor="admin-token-input" className="block text-xs font-medium mb-1">
                Admin Access Token
              </label>
              <input
                id="admin-token-input"
                type="password"
                required
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Paste your admin access token..."
                className="w-full rounded-xl border border-[#D8B66A]/35 bg-[#07221B] px-3.5 py-2.5 text-sm text-white focus:border-[#D8B66A] focus:outline-none"
              />
            </div>
            <Button type="submit" variant="gold" className="w-full" loading={authenticating}>
              <KeyRound className="h-4 w-4" />
              Unlock Admin Console
            </Button>
          </form>
        </div>
      </EventShell>
    );
  }

  return (
    <EventShell event={event} participant={participant} isAdmin>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#D8B66A]/20 pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors",
                  active
                    ? "bg-[#D8B66A] text-[#0B3027]"
                    : "bg-[#07221B]/70 text-[#F8F3E8]/80 border border-white/10 hover:text-white hover:border-[#D8B66A]/40"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>

        {children}
      </div>
    </EventShell>
  );
}
