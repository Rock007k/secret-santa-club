import React from "react";
import { DEFAULT_EVENT_SLUG, ensureDefaultEvent } from "@/lib/single-event";
import { loadMyAssignment } from "@/app/e/[eventSlug]/santa/page";
import { SantaExperienceClient } from "@/components/santa/SantaExperienceClient";

export const dynamic = "force-dynamic";

export default async function SantaMyGiftSinglePage() {
  await ensureDefaultEvent();
  const data = await loadMyAssignment(DEFAULT_EVENT_SLUG);
  if (!data) return null;

  return (
    <SantaExperienceClient
      event={data.event}
      participant={data.participant}
      isAdmin={data.isAdmin}
      assignment={data.assignment}
      autoExpanded
    />
  );
}
