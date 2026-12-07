import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutCart } from "@/components/checkout-cart";
import { getCheckoutPublishableKey, getStripeCheckout, isLiveCheckout } from "@/lib/stripe-checkout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout | Spice Karavan",
};

export default function CheckoutPage() {
  return (
    <CheckoutCart sandboxEnabled={!isLiveCheckout && Boolean(getStripeCheckout())} publishableKey={getCheckoutPublishableKey()}>
      <header className="checkout-heading">
        <h1 className="sr-only">Checkout</h1>
        <Link className="textlink" href="/#blends">← Continue shopping</Link>
      </header>
    </CheckoutCart>
  );
}
