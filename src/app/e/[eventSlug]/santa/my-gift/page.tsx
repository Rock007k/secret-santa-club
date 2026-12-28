import React from "react";
import { notFound } from "next/navigation";
import { loadMyAssignment } from "../page";
import { SantaExperienceClient } from "@/components/santa/SantaExperienceClient";

export const dynamic = "force-dynamic";

export default async function SantaMyGiftPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const data = await loadMyAssignment(eventSlug);
  if (!data) notFound();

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
