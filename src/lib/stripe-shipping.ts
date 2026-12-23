import "server-only";
import type Stripe from "stripe";
import { checkoutShipping, getShippingCents, validateShippingDetails } from "@/data/checkout-shipping";

export function getSessionShippingCents(session: Stripe.Checkout.Session) {
  const details = validateShippingDetails(session.collected_information?.shipping_details);
  if (!details || session.amount_subtotal === null) return null;
  return getShippingCents(session.amount_subtotal, session.total_details?.amount_discount ?? 0, details.address.state);
}

export function shippingOptions(cents: number): Stripe.Checkout.SessionUpdateParams.ShippingOption[] {
  return [{
    shipping_rate_data: {
      display_name: cents === 0 ? "Free shipping" : cents === checkoutShipping.albertaCents ? "Alberta shipping" : "Canada shipping",
      type: "fixed_amount",
      fixed_amount: { amount: cents, currency: "cad" },
    },
  }];
}

export function hasShippingRate(session: Stripe.Checkout.Session, cents: number) {
  return session.shipping_options.length === 1 && session.shipping_options[0].shipping_amount === cents;
}

export function hasCorrectPaidShipping(session: Stripe.Checkout.Session) {
  // Orders created before this policy retain the shipping terms under which they were placed.
  if (session.metadata?.shipping_policy !== checkoutShipping.policy) return true;
  const cents = getSessionShippingCents(session);
  return cents !== null && hasShippingRate(session, cents) && session.shipping_cost?.amount_subtotal === cents &&
    session.total_details?.amount_shipping === cents && session.permissions?.update_shipping_details === "server_only";
}
