/**
 * Non-throwing capability checks. Used to gracefully degrade: without OpenAI we
 * fall back to a local mock analyzer, and without Supabase we skip persistence
 * (returning results inline instead of via a shareable link).
 */
export const isOpenAIConfigured = (): boolean => Boolean(process.env.OPENAI_API_KEY);

export const isSupabaseConfigured = (): boolean =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

/**
 * Billing requires Stripe keys, a price to subscribe to, and Supabase (to store
 * the resulting plan). Without it the paywall stays in "coming soon" mode.
 */
export const isStripeConfigured = (): boolean =>
  Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID && isSupabaseConfigured());
