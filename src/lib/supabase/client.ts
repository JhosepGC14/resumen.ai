import { createBrowserClient } from "@supabase/ssr";
import { publicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Supabase client for use in Client Components. Uses the public anon key and
 * is safe to run in the browser.
 */
export const createClient = () =>
  createBrowserClient<Database>(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey);
