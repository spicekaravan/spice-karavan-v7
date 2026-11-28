"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { blends } from "@/data/catalog";
import { addToCart, formatPrice, packPrice, useCart } from "./cart-store";
import { QuantityPicker } from "./quantity-picker";

type Blend = (typeof blends)[number];
const onlineOrderingEnabled = false;

export function BlendCollection() {
  const [selected, setSelected] = useState<Blend | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { count } = useCart();
  const panel = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (selected && !panel.current?.open) panel.current?.showModal();
  }, [selected]);

  return (
    <>
      <section className="section" id="blends">
        <div className="wrap">
          <div className="section-title">
            <div className="eyebrow">Our collection</div>
            <h2>Our signature spice blends</h2>
            <p className="muted">Five thoughtfully crafted blends for everyday cooking, grilling, chai and flavour-packed finishing.</p>
            <ul aria-label="Collection highlights" className="blend-highlights" role="list">
              <li>No fillers</li>
              <li>No added MSG</li>
              <li>Recipes always free</li>
            </ul>
          </div>
          <div className="grid4 grid5">
            {blends.map(product => (
              <article className="product" key={product.id}>
                <div className="photo">
                  <img alt={product.imageAlt} decoding="async" loading="lazy" src={product.image} />
                </div>
                <div className="product-body">
                  <h3>{product.name}</h3>
                  <p className="muted">{product.description}</p>
                  <button
                    aria-haspopup="dialog"
                    aria-label={`Buy now — ${product.name}`}
                    className="textlink buy-trigger"
                    onClick={() => {
                      if (!onlineOrderingEnabled) {
                        panel.current?.showModal();
                        return;
                      }

                      setQuantity(1);
                      setAdded(false);
                      setSelected(product);
                    }}
                    type="button"
                  >
                    Buy now →
                  </button>
                </div>
              </article>
            ))}
          </div>
          <p className="muted text-[12px]">Packaging images &amp; labels may vary.</p>
        </div>
      </section>
      <dialog
        aria-labelledby={onlineOrderingEnabled ? "blend-panel-title" : "ordering-notice-title"}
        className={onlineOrderingEnabled ? "blend-panel" : "ordering-notice"}
        onClick={event => {
          if (event.target === event.currentTarget) panel.current?.close();
        }}
        onClose={() => setSelected(null)}
        ref={panel}
      >
        {!onlineOrderingEnabled && (
          <form method="dialog">
            <h2 id="ordering-notice-title">Online ordering is coming soon</h2>
            <button className="btn cursor-pointer" type="submit">Continue browsing</button>
          </form>
        )}
        {selected && (
          <>
            <div className="blend-panel-content">
              <div className="blend-panel-photo">
                <button className="blend-panel-close" type="button" onClick={() => panel.current?.close()} aria-label="Close product details">
                  <span aria-hidden="true">×</span>
                </button>
                <img src={selected.image} alt={selected.imageAlt} />
              </div>

              <header className="blend-panel-details">
                <h2 id="blend-panel-title">{selected.name}</h2>
                <p className="muted">{selected.description}</p>
              </header>

              <div className="blend-panel-meta">
                <p className="shop-price">{formatPrice(packPrice)} <span>CAD</span></p>
                <strong>100 g</strong>
              </div>

              <div className="blend-panel-actions">
                <div className="blend-panel-buy">
                  <div>
                    <span className="blend-panel-quantity-label">Quantity</span>
                    <QuantityPicker name={selected.name} quantity={quantity} onChange={setQuantity} />
                  </div>
                  <button className="btn cursor-pointer" type="button" onClick={() => {
                    addToCart(selected.id, quantity);
                    setAdded(true);
                  }}>
                    Add to cart
                  </button>
                </div>
                <p className="muted m-0 text-center text-[13px]" role="status">
                  {added && `Added to cart · ${count} ${count === 1 ? "item" : "items"}`}
                </p>
              </div>
            </div>
            {count > 0 && (
              <footer className="blend-panel-footer">
                <Link className="btn alt w-full" href="/checkout/" onClick={() => panel.current?.close()}>
                  View cart &amp; checkout
                </Link>
              </footer>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
