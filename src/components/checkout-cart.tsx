"use client";

import { useState, type ReactNode } from "react";
import { getCartLines } from "@/data/cart";
import { checkoutShipping, getDiscountedSubtotal } from "@/data/checkout-shipping";
import { formatPrice, setCartQuantity, useCart } from "./cart-store";
import { CheckoutSummary } from "./checkout-summary";
import { QuantityPicker } from "./quantity-picker";

export function CheckoutCart({ children, sandboxEnabled, publishableKey }: {
  children: ReactNode;
  sandboxEnabled: boolean;
  publishableKey?: string;
}) {
  const { cart, count, ready } = useCart();
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [discount, setDiscount] = useState<{ cartSnapshot: string; cents: number }>();
  const lines = getCartLines(cart);
  const totalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const discountCents = discount?.cartSnapshot === JSON.stringify(cart) ? discount.cents : 0;
  const discountedCents = getDiscountedSubtotal(totalCents, discountCents);
  const remainingCents = Math.max(0, checkoutShipping.freeThresholdCents - discountedCents);

  if (!ready) {
    return (
      <>
        {children}
        <p className="muted" role="status">Loading cart…</p>
      </>
    );
  }

  if (count === 0 && !checkoutBusy) {
    return (
      <>
        {children}
        <p className="checkout-status" role="status">Your cart is empty.</p>
      </>
    );
  }

  return (
    <div className="checkout-grid">
      <section aria-labelledby="cart-title">
        <div className="checkout-cart-header">
          {children}
          <header className="checkout-cart-heading">
            <h2 id="cart-title">Your cart</h2>
            <span className="muted">{count} {count === 1 ? "item" : "items"}</span>
          </header>
        </div>
        <div className="checkout-shipping-progress">
          <p aria-live="polite">
            {remainingCents > 0
              ? <>You&apos;re <strong>{formatPrice(remainingCents)}</strong> away from free shipping.</>
              : <strong>Your order qualifies for free shipping!</strong>}
          </p>
          <progress aria-label="Progress toward free shipping" max={checkoutShipping.freeThresholdCents}
            value={Math.min(discountedCents, checkoutShipping.freeThresholdCents)} />
        </div>
        <ul className="checkout-items">
          {lines.map(line => (
            <li className="checkout-item" key={line.id}>
              <div className="checkout-item-photo">
                <img src={line.image} alt="" />
              </div>
              <div className="checkout-item-details">
                <h3>{line.name}</h3>
                <p className="muted">{line.grams} g · {formatPrice(line.priceCents)} each</p>
              </div>
              <strong className="checkout-line-total">{formatPrice(line.lineTotalCents)}</strong>
              <div className="checkout-item-actions">
                <QuantityPicker
                  name={`${line.name}, ${line.grams} g`}
                  quantity={line.quantity}
                  disabled={checkoutBusy}
                  onChange={quantity => setCartQuantity(line.id, quantity)}
                />
                <button
                  aria-label={`Remove ${line.name}, ${line.grams} g, from cart`}
                  className="checkout-remove"
                  disabled={checkoutBusy}
                  onClick={() => setCartQuantity(line.id, 0)}
                  title="Remove from cart"
                  type="button"
                >
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 7h16m-11 0V4h6v3m3 0-.8 12a1 1 0 0 1-1 1H7.8a1 1 0 0 1-1-1L6 7m4 4v5m4-5v5" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <CheckoutSummary
        cart={cart}
        lines={lines}
        subtotalCents={totalCents}
        discountCents={discountCents}
        onDiscountChange={setDiscount}
        sandboxEnabled={sandboxEnabled}
        publishableKey={publishableKey}
        isBusy={checkoutBusy}
        setBusy={setCheckoutBusy}
      />
    </div>
  );
}
