import React, { Suspense } from "react";
import { loadAdminContext } from "@/lib/admin/load-admin-context";
import { AdminExportClient } from "@/components/admin/AdminExportClient";

export const dynamic = "force-dynamic";

export default async function AdminExportPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const ctx = await loadAdminContext(eventSlug);

  return (
    <Suspense fallback={<div className="min-h-screen bg-christmas-night" />}>
      <AdminExportClient
        event={ctx.event}
        participant={ctx.participant}
        isAdmin={ctx.isAdmin}
        totalWishes={ctx.wishes.length}
      />
    </Suspense>
  );
}
