import "server-only";
import Stripe from "stripe";

export const isLiveCheckout = process.env.VERCEL_ENV === "production";
export const checkoutEnvironment = isLiveCheckout ? "live" : "sandbox";
export const integrationIdentifier = `spice-karavan-${checkoutEnvironment}-qvxkgfmp`;
const stripeMode = isLiveCheckout ? "live" : "test";
const secretKeyPattern = new RegExp(`^(rk|sk)_${stripeMode}_[a-z0-9]+$`, "i");
const publishableKeyPattern = new RegExp(`^pk_${stripeMode}_[a-z0-9]+$`, "i");
const sessionIdPattern = new RegExp(`^cs_${stripeMode}_[a-z0-9_-]{1,190}$`, "i");
let stripe: Stripe | undefined;

export function getStripeCheckout() {
  const key = isLiveCheckout ? process.env.STRIPE_LIVE_KEY : process.env.STRIPE_SANDBOX_KEY;
  if (!key || !secretKeyPattern.test(key)) return undefined;
  return stripe ??= new Stripe(key, { maxNetworkRetries: 1, timeout: 10_000 });
}

export function getCheckoutWebhookSecret() {
  const secret = isLiveCheckout ? process.env.STRIPE_LIVE_WEBHOOK_SECRET : process.env.STRIPE_SANDBOX_WEBHOOK_SECRET;
  if (secret && /^whsec_\S+$/.test(secret)) return secret;
}

export function getCheckoutPublishableKey() {
  // The webhook can handle events while new live checkouts are paused.
  if (isLiveCheckout && (process.env.STRIPE_LIVE_CHECKOUT_ENABLED !== "true" || !getCheckoutWebhookSecret())) return;
  const key = isLiveCheckout ? process.env.NEXT_PUBLIC_STRIPE_LIVE_PUBLISHABLE_KEY : process.env.NEXT_PUBLIC_STRIPE_SANDBOX_PUBLISHABLE_KEY;
  if (key && publishableKeyPattern.test(key) && getStripeCheckout()) return key;
}

export function isCheckoutSessionId(value: unknown): value is string {
  return typeof value === "string" && sessionIdPattern.test(value);
}

export function isStoreOrder(session: Stripe.Checkout.Session) {
  return session.livemode === isLiveCheckout && session.mode === "payment" && session.metadata?.checkout_source === integrationIdentifier;
}
