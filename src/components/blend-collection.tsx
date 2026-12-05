"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { blends, shopBlends, type PouchWeight, type ShopBlend } from "@/data/catalog";
import { addToCart, formatPrice, useCart } from "./cart-store";
import { QuantityPicker } from "./quantity-picker";

export function BlendCollection() {
  const [selected, setSelected] = useState<ShopBlend | null>(null);
  const [weight, setWeight] = useState<PouchWeight>();
  const [quantity, setQuantity] = useState(1);
  const { count } = useCart();
  const panel = useRef<HTMLDialogElement>(null);
  const pouch = selected?.pouches.find(option => option.grams === weight) ?? selected?.pouches[0];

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
            <p className="muted">Spice blends for everyday cooking, grilling, finishing and warming drinks.</p>
            <ul aria-label="Collection highlights" className="blend-highlights" role="list">
              <li>No fillers</li>
              <li>No added MSG</li>
              <li>Recipes always free</li>
            </ul>
          </div>
          <div className="blend-grid">
            {blends.map(product => {
              const shopProduct = shopBlends.find(blend => blend.id === product.id);

              return (
                <article className="product" data-blend={product.id} key={product.id}>
                  <div className="photo">
                    <img alt={product.imageAlt} decoding="async" loading="lazy" src={product.image} />
                  </div>
                  <div className="product-body">
                    <h3>{product.name}</h3>
                    <p className="muted">{product.description}</p>
                    {shopProduct ? (
                      <button
                        aria-haspopup="dialog"
                        aria-label={`Buy now — ${shopProduct.name}`}
                        className="textlink buy-trigger"
                        onClick={() => {
                          setWeight(undefined);
                          setQuantity(1);
                          setSelected(shopProduct);
                        }}
                        type="button"
                      >
                        Buy now →
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
          <p className="muted text-[12px]">Pouch images and final labels may vary.</p>
        </div>
      </section>
      <dialog
        aria-labelledby="blend-panel-title"
        className="blend-panel"
        onClick={event => {
          if (event.target === event.currentTarget) panel.current?.close();
        }}
        onClose={() => setSelected(null)}
        ref={panel}
      >
        {selected && pouch && (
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

              <fieldset className="pouch-options">
                <legend>Weight</legend>
                <div className="pouch-options-grid">
                  {selected.pouches.map(option => (
                    <label className="pouch-option" key={option.grams}>
                      <input
                        checked={pouch.grams === option.grams}
                        className="sr-only"
                        name="pouch-weight"
                        onChange={() => setWeight(option.grams)}
                        type="radio"
                        value={option.grams}
                      />
                      {option.grams} g
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="pouch-price" role="status">
                <strong>{formatPrice(pouch.priceCents)} <small>CAD</small></strong>
              </div>

              <div className="blend-panel-actions">
                <div className="blend-panel-buy">
                  <div>
                    <span className="blend-panel-quantity-label">Quantity</span>
                    <QuantityPicker name={selected.name} quantity={quantity} onChange={setQuantity} />
                  </div>
                  <button className="btn cursor-pointer" type="button" onClick={() => addToCart(selected.id, pouch.grams, quantity)}>
                    Add to cart
                  </button>
                </div>
              </div>
            </div>
            <footer aria-atomic="true" aria-live="polite" className="blend-panel-footer">
              {count > 0 && (
                <Link className="btn alt w-full" href="/checkout/" onClick={() => panel.current?.close()}>
                  View cart &amp; checkout · {count} {count === 1 ? "item" : "items"}
                </Link>
              )}
            </footer>
          </>
        )}
      </dialog>
    </>
  );
}
