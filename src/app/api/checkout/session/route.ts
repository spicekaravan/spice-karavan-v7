import { timingSafeEqual } from "node:crypto";
import type Stripe from "stripe";
import { getCartLines, type Cart } from "@/data/cart";
import {
  checkoutShipping as shipping, getPackingMetadata, getShippingCents, sameShippingDetails, validateShippingDetails,
} from "@/data/checkout-shipping";
import { getSessionShippingCents, hasShippingRate, shippingOptions } from "@/lib/stripe-shipping";
import {
  checkoutEnvironment, getCheckoutPublishableKey, getStripeCheckout,
  integrationIdentifier, isCheckoutSessionId, isLiveCheckout, isStoreOrder,
} from "@/lib/stripe-checkout";

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasPackingMetadata(session: Stripe.Checkout.Session, packing: ReturnType<typeof getPackingMetadata>) {
  return Object.entries(packing).every(([key, value]) => (session.metadata?.[key] ?? "") === value);
}

function toStripeLine(item: ReturnType<typeof getCartLines>[number]): Stripe.Checkout.SessionCreateParams.LineItem {
  return {
    quantity: item.quantity,
    metadata: { cart_line: item.id },
    price_data: {
      currency: "cad",
      unit_amount: item.priceCents,
      product_data: { name: `${item.name} · ${item.grams} g` },
    },
  };
}

async function readCartRequest(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin") ?? "";
  if (!origin || origin !== url.origin) {
    // Next can normalize a loopback request to localhost even when the browser uses 127.0.0.1.
    const loopback = ["localhost", "127.0.0.1"];
    const source = origin && URL.canParse(origin) ? new URL(origin) : null;
    if (isLiveCheckout || !source || !loopback.includes(source.hostname) || !loopback.includes(url.hostname) ||
        source.protocol !== url.protocol || source.port !== url.port || source.origin !== origin) {
      return error("Open checkout on this site to continue.", 403);
    }
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return error("Invalid checkout request.", 415);
  }

  let data: unknown;
  try {
    const body = await request.text();
    if (body.length > 10_000) return error("Checkout request is too large.", 413);
    data = JSON.parse(body);
  } catch {
    return error("Invalid checkout request.", 400);
  }

  if (!isRecord(data) || !isRecord(data.cart) ||
      typeof data.attempt !== "string" || !/^[a-f0-9-]{36}$/i.test(data.attempt)) {
    return error("Invalid checkout request.", 400);
  }

  const quantities = Object.values(data.cart);
  if (!quantities.length || quantities.some(quantity =>
    typeof quantity !== "number" || !Number.isSafeInteger(quantity) || quantity < 1,
  )) {
    return error("Check the quantities in your cart.", 400);
  }

  const lines = getCartLines(data.cart as Cart);
  if (lines.length !== quantities.length) return error("An item in your cart is unavailable.", 400);

  const subtotal = lines.reduce((sum, item) => sum + item.lineTotalCents, 0);
  if (!Number.isSafeInteger(subtotal) || subtotal > 99_999_999) {
    return error("This order exceeds Stripe’s payment limit.", 400);
  }

  const shippingDetails = validateShippingDetails(data.shippingDetails);
  if (data.shippingDetails != null && !shippingDetails) return error("Enter a complete Canadian delivery address.", 400);

  return { origin, attempt: data.attempt, sessionId: data.sessionId, lines, subtotal, packing: getPackingMetadata(lines), shippingDetails };
}

export async function POST(request: Request) {
  const stripe = getStripeCheckout();
  if (!stripe || !getCheckoutPublishableKey()) return error("Checkout is unavailable.", 503);

  const cart = await readCartRequest(request);
  if (cart instanceof Response) return cart;
  const { lines, origin, attempt, packing } = cart;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ui_mode: "elements",
      customer_creation: "always",
      integration_identifier: integrationIdentifier,
      metadata: { checkout_source: integrationIdentifier, shipping_policy: shipping.policy, ...packing },
      adaptive_pricing: { enabled: false },
      automatic_tax: { enabled: false },
      allowed_payment_method_types: ["card"],
      payment_method_options: { card: { restrictions: { funding_types_blocked: ["debit", "prepaid"] } } },
      wallet_options: { link: { display: "never" } },
      line_items: lines.map(toStripeLine),
      shipping_address_collection: { allowed_countries: [shipping.countryCode] },
      permissions: { update_shipping_details: "server_only" },
      return_url: `${origin}/checkout/confirmation/?session_id={CHECKOUT_SESSION_ID}`,
    }, { idempotencyKey: `spice-karavan-${checkoutEnvironment}-${attempt}` });

    if (isStoreOrder(session) && session.ui_mode === "elements" && session.status === "open" && session.client_secret &&
        session.permissions?.update_shipping_details === "server_only" && session.metadata?.shipping_policy === shipping.policy &&
        hasPackingMetadata(session, packing)) {
      return Response.json({ id: session.id, clientSecret: session.client_secret }, {
        headers: { "Cache-Control": "no-store" },
      });
    }
  } catch (cause) {
    console.error("Stripe checkout session creation failed", cause instanceof Error ? cause.name : "UnknownError");
  }
  return error("Couldn’t start checkout. Please try again.", 502);
}

export async function PATCH(request: Request) {
  const stripe = getStripeCheckout();
  if (!stripe || !getCheckoutPublishableKey()) return error("Checkout is unavailable.", 503);

  const cart = await readCartRequest(request);
  if (cart instanceof Response) return cart;
  const { sessionId, attempt, lines, subtotal, packing, shippingDetails } = cart;
  const authorization = request.headers.get("authorization");
  if (!isCheckoutSessionId(sessionId) ||
      !authorization?.startsWith("Bearer ") || authorization.length > 512) {
    return error("Couldn’t verify this checkout.", 403);
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items", "payment_intent"] });
    const supplied = Buffer.from(authorization.slice(7));
    const expected = Buffer.from(session.client_secret ?? "");
    if (!isStoreOrder(session) || session.ui_mode !== "elements" || session.currency !== "cad" || !expected.length ||
        expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
      return error("Couldn’t verify this checkout.", 403);
    }

    if (session.permissions?.update_shipping_details !== "server_only" || session.metadata?.shipping_policy !== shipping.policy) {
      return error("Shipping has been updated. Reload checkout to start a new session.", 409);
    }

    const intent = session.payment_intent;
    if (session.status !== "open" || session.payment_status !== "unpaid" ||
        (intent && (typeof intent === "string" || intent.status !== "requires_payment_method"))) {
      return error("This checkout is no longer available for cart changes.", 409);
    }

    const existing = session.line_items?.has_more
      ? (await stripe.checkout.sessions.listLineItems(sessionId, { limit: 100 })).data
      : session.line_items?.data ?? [];
    const byCartLine = new Map(existing.map(item => [item.metadata?.cart_line, item]));
    const lineItems = lines.map(item => {
      const current = byCartLine.get(item.id);
      return current?.price?.unit_amount === item.priceCents && current.currency === "cad"
        ? { id: current.id, quantity: item.quantity }
        : toStripeLine(item);
    });

    const matchesCart = existing.length === lines.length && lines.every(item => {
      const current = byCartLine.get(item.id);
      return current?.quantity === item.quantity && current.price?.unit_amount === item.priceCents && current.currency === "cad";
    });

    const previousAddress = validateShippingDetails(session.collected_information?.shipping_details);
    const address = shippingDetails ?? previousAddress;
    const addressChanged = !sameShippingDetails(address, previousAddress);
    const hasDiscount = Boolean(session.discounts?.length || session.total_details?.amount_discount);
    const cents = address && (!matchesCart && hasDiscount
      ? getShippingCents(0, 0, address.address.state)
      : getShippingCents(subtotal, session.total_details?.amount_discount ?? 0, address.address.state));
    const rateChanged = cents !== null && !hasShippingRate(session, cents);
    const key = `spice-karavan-${checkoutEnvironment}-cart-${attempt}`;
    let updated = matchesCart && !addressChanged && !rateChanged && hasPackingMetadata(session, packing)
      ? session
      : await stripe.checkout.sessions.update(sessionId, {
        line_items: matchesCart ? undefined : lineItems,
        collected_information: addressChanged && address ? { shipping_details: address } : undefined,
        shipping_options: rateChanged && cents !== null ? shippingOptions(cents) : undefined,
        metadata: packing,
      }, { idempotencyKey: key });

    // Stripe determines the actual discount on the updated merchandise. Reprice if a cart edit changes eligibility.
    const finalCents = getSessionShippingCents(updated);
    if (finalCents !== null && !hasShippingRate(updated, finalCents)) {
      updated = await stripe.checkout.sessions.update(sessionId, {
        shipping_options: shippingOptions(finalCents),
      }, { idempotencyKey: `${key}-shipping` });
    }

    if (updated.status === "open" && updated.amount_subtotal === subtotal && hasPackingMetadata(updated, packing) &&
        sameShippingDetails(address, validateShippingDetails(updated.collected_information?.shipping_details)) &&
        (address ? finalCents !== null && finalCents === getSessionShippingCents(updated) && hasShippingRate(updated, finalCents)
          : updated.shipping_options.length === 0)) {
      return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    }
  } catch (cause) {
    console.error("Stripe checkout cart update failed", cause instanceof Error ? cause.name : "UnknownError");
  }
  return error("Couldn’t update your total. Please try again.", 502);
}
