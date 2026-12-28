import React, { Suspense } from "react";
import { loadAdminContext } from "@/lib/admin/load-admin-context";
import { AdminWishlistsClient } from "@/components/admin/AdminWishlistsClient";

export const dynamic = "force-dynamic";

export default async function AdminWishlistsPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const ctx = await loadAdminContext(eventSlug);

  return (
    <Suspense fallback={<div className="min-h-screen bg-christmas-night" />}>
      <AdminWishlistsClient
        event={ctx.event}
        participant={ctx.participant}
        isAdmin={ctx.isAdmin}
        participants={ctx.participants}
        initialWishes={ctx.wishes}
        initialLogs={ctx.moderationLogs}
      />
    </Suspense>
  );
}
