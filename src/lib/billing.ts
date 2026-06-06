import "server-only";
import type { User } from "@supabase/supabase-js";
import { isStripeConfigured } from "@/lib/config";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import type { UserPlan } from "@/types/evaluation";

/** Reads a user's billing plan. Defaults to "free" when billing isn't set up. */
export const getUserPlan = async (userId: string): Promise<UserPlan> => {
  if (!isStripeConfigured()) return "free";

  const supabase = createAdminClient();
  const { data } = await supabase.from("profiles").select("plan").eq("id", userId).maybeSingle();

  return data?.plan ?? "free";
};

/**
 * Returns the user's Stripe customer id, creating (and persisting) one on first
 * use. Uses the admin client so it works regardless of RLS.
 */
export const ensureStripeCustomer = async (user: User): Promise<string> => {
  const supabase = createAdminClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.stripe_customer_id) return profile.stripe_customer_id;

  const customer = await getStripe().customers.create({
    email: user.email ?? undefined,
    metadata: { supabase_user_id: user.id },
  });

  await supabase
    .from("profiles")
    .upsert({ id: user.id, stripe_customer_id: customer.id }, { onConflict: "id" });

  return customer.id;
};

/** Syncs the plan for a Stripe customer (called from the webhook). */
export const updatePlanForCustomer = async (
  customerId: string,
  plan: UserPlan,
  currentPeriodEnd: number | null,
): Promise<void> => {
  const supabase = createAdminClient();
  await supabase
    .from("profiles")
    .update({
      plan,
      current_period_end: currentPeriodEnd ? new Date(currentPeriodEnd * 1000).toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_customer_id", customerId);
};
