export const checkoutShipping = {
  countryCode: "CA",
  albertaCents: 1500,
  canadaCents: 2000,
  freeThresholdCents: 10_000,
  announcement: "Free shipping across Canada on orders of $100 or more.",
  policy: "canada_province_flat_rate_v1",
} as const;

const provinces = {
  AB: "Alberta", BC: "British Columbia", MB: "Manitoba", NB: "New Brunswick",
  NL: "Newfoundland and Labrador", NS: "Nova Scotia", NT: "Northwest Territories",
  NU: "Nunavut", ON: "Ontario", PE: "Prince Edward Island", QC: "Quebec",
  SK: "Saskatchewan", YT: "Yukon",
} as const;

export type CanadianProvince = keyof typeof provinces;

export function getCanadianProvince(value: unknown): CanadianProvince | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toUpperCase();
  if (Object.hasOwn(provinces, normalized)) return normalized as CanadianProvince;
  return (Object.keys(provinces) as CanadianProvince[]).find(code =>
    provinces[code].toUpperCase() === normalized,
  ) ?? null;
}

export function getDiscountedSubtotal(subtotalCents: number, discountCents: number) {
  return Math.max(0, subtotalCents - discountCents);
}

export function getShippingCents(subtotalCents: number, discountCents: number, province: CanadianProvince | null) {
  if (getDiscountedSubtotal(subtotalCents, discountCents) >= checkoutShipping.freeThresholdCents) return 0;
  if (!province) return null;
  return province === "AB" ? checkoutShipping.albertaCents : checkoutShipping.canadaCents;
}

export type ShippingDetails = {
  name: string;
  address: {
    country: typeof checkoutShipping.countryCode;
    state: CanadianProvince;
    line1: string;
    line2: string;
    city: string;
    postal_code: string;
  };
};

function cleanAddressField(value: unknown, maxLength: number) {
  if (typeof value !== "string" || value.length > maxLength || /[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/u.test(value)) {
    return null;
  }
  return value.trim();
}

export function validateShippingDetails(value: unknown): ShippingDetails | null {
  if (!value || typeof value !== "object" || !("name" in value) || !("address" in value)) return null;
  const address = value.address;
  if (!address || typeof address !== "object" || Array.isArray(address)) return null;
  const fields = address as Record<string, unknown>;
  const name = cleanAddressField(value.name, 120);
  const line1 = cleanAddressField(fields.line1, 200);
  const line2 = cleanAddressField(fields.line2 ?? "", 200);
  const city = cleanAddressField(fields.city, 120);
  const state = getCanadianProvince(fields.state);
  const postal = cleanAddressField(fields.postal_code, 16)?.replace(/\s/g, "").toUpperCase();
  if (fields.country !== checkoutShipping.countryCode || !name || !line1 || line2 === null || !city || !state ||
      !postal || !/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\d[ABCEGHJ-NPRSTV-Z]\d$/.test(postal)) return null;
  return {
    name,
    address: {
      country: checkoutShipping.countryCode,
      state,
      line1,
      line2,
      city,
      postal_code: `${postal.slice(0, 3)} ${postal.slice(3)}`,
    },
  };
}

export function sameShippingDetails(first: ShippingDetails | null, second: ShippingDetails | null) {
  return JSON.stringify(first) === JSON.stringify(second);
}

// Estimate the empty pouch from the 112 g filled sample, using 100 g net.
const estimatedPouchTareGrams = 12;
const smallBubbleMailer = {
  weightGrams: 30,
  // The 100 g reference pouch and mailer total 142 g before this allowance.
  packingAllowanceGrams: 8,
  dimensionsCm: "25 x 16 x 3",
  maxSinglePouchNetGrams: 100,
};

export function getPackingMetadata(lines: readonly { grams: number; quantity: number }[]) {
  let pouchCount = 0;
  let netGrams = 0;

  for (const { grams, quantity } of lines) {
    pouchCount += quantity;
    netGrams += grams * quantity;
  }

  const filledPouchesGrams = netGrams + pouchCount * estimatedPouchTareGrams;
  const useSmallMailer = pouchCount === 1 && netGrams <= smallBubbleMailer.maxSinglePouchNetGrams;
  const estimatedParcelGrams = filledPouchesGrams + smallBubbleMailer.weightGrams + smallBubbleMailer.packingAllowanceGrams;

  // Empty values clear a previous mailer estimate when the cart needs other packaging.
  return {
    pouch_count: String(pouchCount),
    net_spice_g: String(netGrams),
    estimated_filled_pouches_g: String(filledPouchesGrams),
    packing: useSmallMailer ? "Small bubble mailer" : "Weigh and measure sealed parcel",
    outer_packaging_g: useSmallMailer ? String(smallBubbleMailer.weightGrams) : "",
    estimated_parcel_g: useSmallMailer ? String(estimatedParcelGrams) : "",
    estimated_parcel_dimensions_cm: useSmallMailer ? smallBubbleMailer.dimensionsCm : "",
  };
}
