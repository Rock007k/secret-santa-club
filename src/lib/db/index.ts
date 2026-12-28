import { isSupabaseConfigured } from "@/lib/supabase/server";
import { LocalDevRepository } from "./local-dev-repo";
import { isPostgresConfigured, PostgresRepository } from "./postgres-repo";
import { SupabaseRepository } from "./supabase-repo";
import { DatabaseNotConfiguredError, type DatabaseRepository } from "./types";

let cachedRepo: DatabaseRepository | null = null;

export function getRepository(): DatabaseRepository {
  if (cachedRepo) return cachedRepo;

  if (isSupabaseConfigured()) {
    cachedRepo = new SupabaseRepository();
    return cachedRepo;
  }

  if (isPostgresConfigured()) {
    cachedRepo = new PostgresRepository();
    return cachedRepo;
  }

  if (process.env.LOCAL_DEV_MODE === "true") {
    cachedRepo = new LocalDevRepository();
    return cachedRepo;
  }

  throw new DatabaseNotConfiguredError();
}

export * from "./types";
