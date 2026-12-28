import React, { Suspense } from "react";
import { loadAdminContext } from "@/lib/admin/load-admin-context";
import { AdminAnalyticsClient } from "@/components/admin/AdminAnalyticsClient";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  const ctx = await loadAdminContext(eventSlug);

  return (
    <Suspense fallback={<div className="min-h-screen bg-christmas-night" />}>
      <AdminAnalyticsClient
        event={ctx.event}
        participant={ctx.participant}
        isAdmin={ctx.isAdmin}
        analytics={ctx.analytics}
      />
    </Suspense>
  );
}
