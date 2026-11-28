"use client";

import { useState, type ReactNode } from "react";
import { clearCart, formatPrice, getCartProducts, packPrice, setCartQuantity, useCart } from "./cart-store";
import { CheckoutSummary } from "./checkout-summary";
import { QuantityPicker } from "./quantity-picker";

export function CheckoutCart({ children }: { children: ReactNode }) {
  const { cart, count, ready } = useCart();
  const [completed, setCompleted] = useState(false);
  const products = getCartProducts(cart);

  if (!ready) {
    return (
      <>
        {children}
        <p className="muted" role="status">Loading cart…</p>
      </>
    );
  }

  if (count === 0 && !completed) {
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
        <ul className="checkout-items">
          {products.map(product => (
            <li className="checkout-item" key={product.id}>
              <div className="checkout-item-photo">
                <img src={product.image} alt="" />
              </div>
              <div className="checkout-item-details">
                <h3>{product.name}</h3>
                <p className="muted">100 g · {formatPrice(packPrice)} CAD each</p>
              </div>
              <strong className="checkout-line-total">{product.lineTotal}</strong>
              <div className="checkout-item-actions">
                <QuantityPicker
                  name={product.name}
                  quantity={product.quantity}
                  onChange={quantity => setCartQuantity(product.id, quantity)}
                />
                <button
                  aria-label={`Remove ${product.name} from cart`}
                  className="checkout-remove"
                  onClick={() => setCartQuantity(product.id, 0)}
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
        {count === 0 && <p className="muted">Your cart is empty.</p>}
      </section>

      <CheckoutSummary
        products={products}
        total={formatPrice(count * packPrice)}
        completed={completed}
        onComplete={() => {
          setCompleted(true);
          clearCart();
        }}
      />
    </div>
  );
}
