import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { isPostgresConfigured } from "@/lib/db/postgres-repo";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const postgresConfigured = isPostgresConfigured();
  const localDevMode = process.env.LOCAL_DEV_MODE === "true";

  const mode = supabaseConfigured
    ? "supabase"
    : postgresConfigured
      ? "vercel_postgres"
      : localDevMode
        ? "local_dev"
        : "unconfigured";

  return NextResponse.json({
    ok: supabaseConfigured || postgresConfigured || localDevMode,
    mode,
    supabaseConfigured,
    postgresConfigured,
    localDevMode,
  });
}
