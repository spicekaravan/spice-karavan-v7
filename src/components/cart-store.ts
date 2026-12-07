"use client";

import { useMemo, useSyncExternalStore } from "react";
import { shopBlends, type PouchWeight, type ShopBlendId } from "@/data/catalog";
import { cartLineId, type Cart, type CartLineId } from "@/data/cart";

const storageKey = "spicekaravan:cart";
const cartChanged = "spicekaravan:cart-changed";
const emptySnapshot = "{}";
let inMemorySnapshot: string | undefined;

const currency = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  trailingZeroDisplay: "stripIfInteger",
});

export function formatPrice(cents: number) {
  return currency.format(cents / 100);
}

function getSnapshot() {
  if (inMemorySnapshot !== undefined) return inMemorySnapshot;

  try {
    return window.localStorage.getItem(storageKey) ?? emptySnapshot;
  } catch {
    return emptySnapshot;
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange();
  }

  window.addEventListener(cartChanged, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(cartChanged, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function readCart(snapshot: string): Cart {
  try {
    const saved: unknown = JSON.parse(snapshot);
    if (typeof saved !== "object" || saved === null) return {};

    const quantities = saved as Record<string, unknown>;
    const cart: Cart = {};
    for (const { id: blendId, pouches } of shopBlends) {
      for (const { grams } of pouches) {
        const id = cartLineId(blendId, grams);
        // Older carts stored a blend ID for the original 100 g pouch.
        const quantity = quantities[id] ?? (grams === 100 ? quantities[blendId] : undefined);
        if (typeof quantity === "number" && Number.isSafeInteger(quantity) && quantity > 0) {
          cart[id] = quantity;
        }
      }
    }
    return cart;
  } catch {
    return {};
  }
}

function saveCart(cart: Cart) {
  const snapshot = JSON.stringify(cart);
  try {
    window.localStorage.setItem(storageKey, snapshot);
    inMemorySnapshot = undefined;
  } catch {
    inMemorySnapshot = snapshot;
  }
  window.dispatchEvent(new Event(cartChanged));
}

export function addToCart(blendId: ShopBlendId, grams: PouchWeight, quantity: number) {
  const cart = readCart(getSnapshot());
  const id = cartLineId(blendId, grams);
  const total = Math.min((cart[id] ?? 0) + quantity, Number.MAX_SAFE_INTEGER);
  saveCart({ ...cart, [id]: total });
}

export function setCartQuantity(id: CartLineId, quantity: number) {
  const cart = readCart(getSnapshot());
  if (quantity === 0) delete cart[id];
  else cart[id] = quantity;
  saveCart(cart);
}

export function pendingCheckoutKey(sessionId: string) {
  return sessionId.startsWith("cs_live_") ? "spicekaravan:checkout" : "spicekaravan:sandbox-checkout";
}

export function clearPaidCheckoutCart(sessionId: string) {
  try {
    const key = pendingCheckoutKey(sessionId);
    const pending = JSON.parse(window.sessionStorage.getItem(key) ?? "null");
    if (pending?.id !== sessionId) return;

    window.sessionStorage.removeItem(key);
    // Preserve edits made while Stripe Checkout was open.
    if (JSON.stringify(readCart(getSnapshot())) === pending.cart) saveCart({});
  } catch {
    // Checkout still succeeds when browser storage is unavailable.
  }
}

export function useCart() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const cart = useMemo(() => readCart(snapshot ?? emptySnapshot), [snapshot]);
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  return { cart, count, ready: snapshot !== null };
}
