import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { updatePlanForCustomer } from "@/lib/billing";
import { isStripeConfigured } from "@/lib/config";
import { serverEnv } from "@/lib/env";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

const isActiveStatus = (status: Stripe.Subscription.Status): boolean =>
  status === "active" || status === "trialing";

const syncSubscription = async (subscription: Stripe.Subscription): Promise<void> => {
  const plan = isActiveStatus(subscription.status) ? "pro" : "free";
  const periodEnd = subscription.items.data[0]?.current_period_end ?? null;
  await updatePlanForCustomer(subscription.customer as string, plan, periodEnd);
};

/**
 * Stripe webhook: verifies the signature against the raw body and keeps each
 * user's plan in sync with their subscription state.
 */
export const POST = async (request: Request) => {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Billing is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const stripe = getStripe();
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, serverEnv.stripeWebhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        if (session.mode === "subscription" && session.subscription) {
          const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
          await syncSubscription(subscription);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await syncSubscription(event.data.object);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error("[stripe/webhook] handler failed:", error);
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
};
