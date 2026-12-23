import {
  checkoutEnvironment, getCheckoutWebhookSecret, getStripeCheckout, isLiveCheckout, isStoreOrder,
} from "@/lib/stripe-checkout";
import { hasCorrectPaidShipping } from "@/lib/stripe-shipping";

export async function POST(request: Request) {
  const stripe = getStripeCheckout();
  const secret = getCheckoutWebhookSecret();
  if (!stripe || !secret) return new Response(null, { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response(null, { status: 400 });

  let event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response(null, { status: 400 });
  }

  if (event.livemode !== isLiveCheckout || (event.type !== "checkout.session.completed" &&
      event.type !== "checkout.session.async_payment_succeeded")) {
    return new Response(null, { status: 204 });
  }

  const session = event.data.object;
  if (!isStoreOrder(session) || session.payment_status !== "paid") return new Response(null, { status: 204 });

  try {
    // The Checkout Session is the order record in the Stripe Dashboard.
    const statusKey = isLiveCheckout ? "order_status" : "sandbox_order";
    const status = hasCorrectPaidShipping(session) ? "confirmed" : "shipping_review";
    await stripe.checkout.sessions.update(session.id, {
      metadata: { [statusKey]: status },
    }, { idempotencyKey: `confirm-${checkoutEnvironment}-order-${session.id}` });
    return new Response(null, { status: 204 });
  } catch (cause) {
    console.error("Stripe order confirmation failed", cause instanceof Error ? cause.name : "UnknownError");
    return new Response(null, { status: 502 });
  }
}
