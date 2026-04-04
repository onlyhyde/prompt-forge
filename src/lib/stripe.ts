import Stripe from "stripe";

// ─── Client ───────────────────────────────────────────────────────────────────

function getStripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  return new Stripe(key, { apiVersion: "2024-12-18.acacia" });
}

/** Lazy-initialized Stripe client — only instantiated when first accessed at runtime. */
export function getStripe() {
  return getStripeClient();
}

// ─── Plans ────────────────────────────────────────────────────────────────────

export const PLANS = {
  free: {
    name: "Free",
    priceId: null,
    limits: { dailyAnalyses: 10, techniques: 5, models: 1 },
  },
  pro: {
    name: "Pro",
    priceId: process.env.STRIPE_PRICE_PRO_MONTHLY!,
    limits: { dailyAnalyses: -1, techniques: 18, models: 3 },
  },
  team: {
    name: "Team",
    priceId: process.env.STRIPE_PRICE_TEAM_MONTHLY!,
    limits: { dailyAnalyses: -1, techniques: 18, models: 3 },
  },
  enterprise: {
    name: "Enterprise",
    priceId: null,
    limits: { dailyAnalyses: -1, techniques: 18, models: 3 },
  },
} as const;

export type PlanId = keyof typeof PLANS;

// ─── Checkout ─────────────────────────────────────────────────────────────────

export async function createCheckoutSession(
  userId: string,
  userEmail: string,
  planId: Exclude<PlanId, "free" | "enterprise">
): Promise<string> {
  const plan = PLANS[planId];

  if (!plan.priceId) {
    throw new Error(`플랜 ${planId}에 대한 가격 ID가 설정되지 않았습니다`);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price: plan.priceId,
        quantity: 1,
      },
    ],
    customer_email: userEmail,
    client_reference_id: userId,
    success_url: `${appUrl}/settings?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/settings?checkout=cancelled`,
    metadata: {
      userId,
      planId,
    },
    subscription_data: {
      metadata: {
        userId,
        planId,
      },
    },
  });

  if (!session.url) {
    throw new Error("Stripe 체크아웃 URL 생성에 실패했습니다");
  }

  return session.url;
}

// ─── Billing Portal ───────────────────────────────────────────────────────────

export async function createPortalSession(
  stripeCustomerId: string
): Promise<string> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await getStripe().billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: `${appUrl}/settings`,
  });

  return session.url;
}

// ─── Subscription Lookup ──────────────────────────────────────────────────────

export async function getSubscription(
  stripeSubscriptionId: string
): Promise<Stripe.Subscription> {
  const subscription = await getStripe().subscriptions.retrieve(
    stripeSubscriptionId,
    {
      expand: ["items.data.price.product"],
    }
  );

  return subscription;
}

// ─── Plan Resolution ──────────────────────────────────────────────────────────

export function getPlanIdFromPriceId(priceId: string): PlanId {
  for (const [planId, plan] of Object.entries(PLANS) as [
    PlanId,
    (typeof PLANS)[PlanId],
  ][]) {
    if (plan.priceId === priceId) {
      return planId;
    }
  }
  return "free";
}
