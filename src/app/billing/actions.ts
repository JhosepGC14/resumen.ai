"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ensureStripeCustomer } from "@/lib/billing";
import { isStripeConfigured } from "@/lib/config";
import { serverEnv } from "@/lib/env";
import { getStripe } from "@/lib/stripe";

const getBaseUrl = async (): Promise<string> => {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl) return envUrl.replace(/\/$/, "");

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  return `${protocol}://${host}`;
};

/** Starts a Stripe Checkout subscription and redirects to the hosted page. */
export const createCheckoutSession = async (): Promise<void> => {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isStripeConfigured()) redirect("/account");

  const customerId = await ensureStripeCustomer(user);
  const baseUrl = await getBaseUrl();

  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: serverEnv.stripePriceId, quantity: 1 }],
    success_url: `${baseUrl}/account?upgraded=1`,
    cancel_url: `${baseUrl}/`,
    allow_promotion_codes: true,
  });

  redirect(session.url ?? "/account");
};

/** Opens the Stripe billing portal so users can manage their subscription. */
export const createPortalSession = async (): Promise<void> => {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isStripeConfigured()) redirect("/account");

  const customerId = await ensureStripeCustomer(user);
  const baseUrl = await getBaseUrl();

  const session = await getStripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: `${baseUrl}/account`,
  });

  redirect(session.url);
};
