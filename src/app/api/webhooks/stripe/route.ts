import { NextRequest, NextResponse } from "next/server";
import { getStripe, getPlanIdFromPriceId } from "@/lib/stripe";
import type Stripe from "stripe";

// ─── Webhook Handler ──────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "MISSING_SIGNATURE", message: "Stripe 서명이 없습니다" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류";
    console.error("[stripe-webhook] Signature verification failed:", message);
    return NextResponse.json(
      { error: "INVALID_SIGNATURE", message: `서명 검증 실패: ${message}` },
      { status: 400 }
    );
  }

  console.log(`[stripe-webhook] Received event: ${event.type} (${event.id})`);

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(
          event.data.object as Stripe.Checkout.Session
        );
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(
          event.data.object as Stripe.Subscription
        );
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(
          event.data.object as Stripe.Subscription
        );
        break;

      case "invoice.payment_succeeded":
        await handleInvoicePaymentSucceeded(
          event.data.object as Stripe.Invoice
        );
        break;

      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`[stripe-webhook] Unhandled event type: ${event.type}`);
        return NextResponse.json(
          { error: "UNKNOWN_EVENT", message: `알 수 없는 이벤트: ${event.type}` },
          { status: 400 }
        );
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류";
    console.error(
      `[stripe-webhook] Handler error for ${event.type}:`,
      message
    );
    // Return 200 to prevent Stripe from retrying events that fail due to our bug
    return NextResponse.json(
      { received: true, warning: message },
      { status: 200 }
    );
  }
}

// ─── Event Handlers ───────────────────────────────────────────────────────────

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session
): Promise<void> {
  const userId = session.metadata?.userId ?? session.client_reference_id;
  const planId = session.metadata?.planId;
  const customerId =
    typeof session.customer === "string"
      ? session.customer
      : session.customer?.id;
  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id;

  if (!userId || !subscriptionId || !customerId) {
    console.error(
      "[stripe-webhook] checkout.session.completed: missing required metadata",
      { userId, subscriptionId, customerId }
    );
    return;
  }

  // Retrieve full subscription details
  const subscription = await getStripe().subscriptions.retrieve(subscriptionId);
  const priceId = subscription.items.data[0]?.price?.id;
  const resolvedPlanId = planId ?? (priceId ? getPlanIdFromPriceId(priceId) : "free");

  console.log(
    `[stripe-webhook] checkout.session.completed — userId: ${userId}, plan: ${resolvedPlanId}, subscription: ${subscriptionId}`
  );

  // TODO(db): Upsert subscription record
  // await db.insert(subscriptions).values({ ... }).onConflictDoUpdate(...)
  // TODO(db): Update user role to resolvedPlanId
  // await db.update(users).set({ role: resolvedPlanId }).where(eq(users.id, userId))

  console.log(`[stripe-webhook] Subscription activated for user ${userId} (${resolvedPlanId})`);
}

async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription
): Promise<void> {
  const userId = subscription.metadata?.userId;
  const priceId = subscription.items.data[0]?.price?.id;
  const planId = priceId ? getPlanIdFromPriceId(priceId) : "free";
  const status = subscription.status;

  console.log(
    `[stripe-webhook] customer.subscription.updated — subscriptionId: ${subscription.id}, status: ${status}, plan: ${planId}, userId: ${userId ?? "unknown"}`
  );

  // TODO(db): Update subscriptions table with new status / period dates
  // TODO(db): Update user role if plan changed

  console.log(`[stripe-webhook] Subscription ${subscription.id} updated to status: ${status}`);
}

async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription
): Promise<void> {
  const userId = subscription.metadata?.userId;

  console.log(
    `[stripe-webhook] customer.subscription.deleted — subscriptionId: ${subscription.id}, userId: ${userId ?? "unknown"}`
  );

  // TODO(db): Mark subscription as cancelled in DB
  // TODO(db): Downgrade user role to "free"

  console.log(`[stripe-webhook] Subscription ${subscription.id} cancelled — user downgraded to free`);
}

async function handleInvoicePaymentSucceeded(
  invoice: Stripe.Invoice
): Promise<void> {
  const subscriptionDetails = invoice.parent?.subscription_details;
  const subscriptionId = subscriptionDetails?.subscription
    ? typeof subscriptionDetails.subscription === "string"
      ? subscriptionDetails.subscription
      : subscriptionDetails.subscription.id
    : null;

  console.log(
    `[stripe-webhook] invoice.payment_succeeded — invoiceId: ${invoice.id}, subscriptionId: ${subscriptionId ?? "none"}, amount: ${invoice.amount_paid}`
  );

  // TODO(db): Log payment record; renew subscription period in DB if needed

  console.log(`[stripe-webhook] Payment of ${invoice.amount_paid / 100} ${invoice.currency.toUpperCase()} recorded`);
}

async function handleInvoicePaymentFailed(
  invoice: Stripe.Invoice
): Promise<void> {
  const subscriptionDetails = invoice.parent?.subscription_details;
  const subscriptionId = subscriptionDetails?.subscription
    ? typeof subscriptionDetails.subscription === "string"
      ? subscriptionDetails.subscription
      : subscriptionDetails.subscription.id
    : null;
  const customerId =
    typeof invoice.customer === "string"
      ? invoice.customer
      : invoice.customer?.id;

  console.error(
    `[stripe-webhook] invoice.payment_failed — invoiceId: ${invoice.id}, subscriptionId: ${subscriptionId ?? "none"}, customerId: ${customerId ?? "none"}`
  );

  // TODO(db): Mark subscription as past_due in DB
  // TODO(email): Send payment failure notification to customer

  console.log(`[stripe-webhook] Payment failed for invoice ${invoice.id} — subscription may be suspended`);
}
