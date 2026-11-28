import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutCart } from "@/components/checkout-cart";

export const metadata: Metadata = {
  title: "Checkout | Spice Karavan",
};

export default function CheckoutPage() {
  return (
    <CheckoutCart>
      <header className="checkout-heading">
        <h1 className="sr-only">Checkout</h1>
        <Link className="textlink" href="/#blends">← Continue shopping</Link>
      </header>
    </CheckoutCart>
  );
}
