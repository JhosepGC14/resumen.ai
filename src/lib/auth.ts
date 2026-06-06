import "server-only";
import type { User } from "@supabase/supabase-js";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

/**
 * Returns the currently authenticated user (or null). Memoized per request via
 * React cache so multiple callers in one render don't refetch. Returns null
 * when Supabase isn't configured.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
});
