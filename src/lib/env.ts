/**
 * Centralized, validated access to environment variables.
 *
 * Public (NEXT_PUBLIC_*) values are safe in the browser. Server-only secrets
 * are read lazily via getters so importing this module client-side never
 * throws and never leaks the secret.
 */

const requirePublic = (key: string, value: string | undefined): string => {
  if (!value) {
    throw new Error(`Missing required public env var: ${key}`);
  }
  return value;
};

/**
 * Public Supabase config. Accessed via getters so a missing value only throws
 * when a client is actually created at runtime (not at import/build time).
 */
export const publicEnv = {
  get supabaseUrl() {
    return requirePublic("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
  },
  get supabaseAnonKey() {
    return requirePublic(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );
  },
};

const requireServer = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required server env var: ${key}`);
  }
  return value;
};

/** Server-only secrets. Never import these into client components. */
export const serverEnv = {
  get openaiApiKey() {
    return requireServer("OPENAI_API_KEY");
  },
  get openaiModel() {
    return process.env.OPENAI_MODEL ?? "gpt-4o";
  },
  get supabaseServiceRoleKey() {
    return requireServer("SUPABASE_SERVICE_ROLE_KEY");
  },
  get stripeSecretKey() {
    return requireServer("STRIPE_SECRET_KEY");
  },
  get stripePriceId() {
    return requireServer("STRIPE_PRICE_ID");
  },
  get stripeWebhookSecret() {
    return requireServer("STRIPE_WEBHOOK_SECRET");
  },
};
