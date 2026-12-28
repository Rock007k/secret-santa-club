import React, { Suspense } from "react";
import { loadAdminContext } from "@/lib/admin/load-admin-context";
import { AdminDrawClient } from "@/components/admin/AdminDrawClient";

export const dynamic = "force-dynamic";

export default async function AdminDrawPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const ctx = await loadAdminContext(eventSlug);

  return (
    <Suspense fallback={<div className="min-h-screen bg-christmas-night" />}>
      <AdminDrawClient
        event={ctx.event}
        participant={ctx.participant}
        isAdmin={ctx.isAdmin}
        participants={ctx.participants}
        initialExclusions={ctx.exclusions}
        initialDraws={ctx.draws}
      />
    </Suspense>
  );
}
