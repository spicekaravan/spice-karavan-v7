import { shopBlends, type PouchWeight, type ShopBlendId } from "./catalog";

export type CartLineId = `${ShopBlendId}:${PouchWeight}`;
export type Cart = Partial<Record<CartLineId, number>>;

export function cartLineId(blendId: ShopBlendId, grams: PouchWeight): CartLineId {
  return `${blendId}:${grams}`;
}

export function getCartLines(cart: Cart) {
  return shopBlends.flatMap(blend => blend.pouches.flatMap(pouch => {
    const id = cartLineId(blend.id, pouch.grams);
    const quantity = cart[id];
    if (!quantity) return [];

    return [{
      id,
      name: blend.name,
      image: blend.image,
      ...pouch,
      quantity,
      lineTotalCents: quantity * pouch.priceCents,
    }];
  }));
}
