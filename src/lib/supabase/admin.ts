import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { publicEnv, serverEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Service-role Supabase client for trusted server-side operations (e.g.
 * persisting evaluation results from the API route). Bypasses RLS, so it must
 * NEVER be imported into client code.
 */
export const createAdminClient = () =>
  createSupabaseClient<Database>(publicEnv.supabaseUrl, serverEnv.supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
