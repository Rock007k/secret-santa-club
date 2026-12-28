import React, { Suspense } from "react";
import { loadAdminContext } from "@/lib/admin/load-admin-context";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const ctx = await loadAdminContext(eventSlug);

  return (
    <Suspense fallback={<div className="min-h-screen bg-christmas-night" />}>
      <AdminSettingsClient
        event={ctx.event}
        participant={ctx.participant}
        isAdmin={ctx.isAdmin}
      />
    </Suspense>
  );
}
