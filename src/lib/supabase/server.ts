import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Supabase client for Server Components, Route Handlers, and Server Actions.
 *
 * Wires Next.js cookies so that, once authentication is added, sessions are
 * read and refreshed automatically. In Server Components the cookie `set`
 * calls can throw (read-only context); we swallow that since middleware will
 * own session refresh when auth lands.
 */
export const createClient = async () => {
  const cookieStore = await cookies();

  return createServerClient<Database>(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component; safe to ignore when middleware
          // is responsible for refreshing sessions.
        }
      },
    },
  });
};
