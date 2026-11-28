"use client";

import { useMemo, useSyncExternalStore } from "react";
import { blends, type BlendId } from "@/data/catalog";

type Cart = Partial<Record<BlendId, number>>;

const storageKey = "spicekaravan:cart";
const cartChanged = "spicekaravan:cart-changed";
const emptySnapshot = "{}";
let inMemorySnapshot: string | undefined;

export const packPrice = 1000;
const currency = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

export function formatPrice(cents: number) {
  return currency.format(cents / 100);
}

export function getCartProducts(cart: Cart) {
  return blends.flatMap(product => {
    const quantity = cart[product.id];
    return quantity ? [{ ...product, quantity, lineTotal: formatPrice(quantity * packPrice) }] : [];
  });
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

    const cart: Cart = {};
    for (const { id } of blends) {
      const quantity = (saved as Record<string, unknown>)[id];
      if (typeof quantity === "number" && Number.isSafeInteger(quantity) && quantity > 0) {
        cart[id] = quantity;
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

export function addToCart(id: BlendId, quantity: number) {
  const cart = readCart(getSnapshot());
  const total = Math.min((cart[id] ?? 0) + quantity, Number.MAX_SAFE_INTEGER);
  saveCart({ ...cart, [id]: total });
}

export function setCartQuantity(id: BlendId, quantity: number) {
  const cart = readCart(getSnapshot());
  if (quantity === 0) delete cart[id];
  else cart[id] = quantity;
  saveCart(cart);
}

export function clearCart() {
  saveCart({});
}

export function useCart() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const cart = useMemo(() => readCart(snapshot ?? emptySnapshot), [snapshot]);
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  return { cart, count, ready: snapshot !== null };
}
