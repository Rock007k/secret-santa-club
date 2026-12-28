import React, { Suspense } from "react";
import { loadAdminContext } from "@/lib/admin/load-admin-context";
import { AdminParticipantsClient } from "@/components/admin/AdminParticipantsClient";

export const dynamic = "force-dynamic";

export default async function AdminParticipantsPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const ctx = await loadAdminContext(eventSlug);

  return (
    <Suspense fallback={<div className="min-h-screen bg-christmas-night" />}>
      <AdminParticipantsClient
        event={ctx.event}
        participant={ctx.participant}
        isAdmin={ctx.isAdmin}
        initialParticipants={ctx.participants}
        wishes={ctx.wishes}
      />
    </Suspense>
  );
}
