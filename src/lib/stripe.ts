import "server-only";
import Stripe from "stripe";
import { serverEnv } from "@/lib/env";

let client: Stripe | null = null;

/** Lazily-instantiated Stripe client (server-only). */
export const getStripe = (): Stripe => {
  if (!client) {
    // Omit `apiVersion` so the SDK uses its bundled pinned version.
    client = new Stripe(serverEnv.stripeSecretKey, { typescript: true });
  }
  return client;
};
