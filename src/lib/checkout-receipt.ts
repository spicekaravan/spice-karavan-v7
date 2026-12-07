import "server-only";
import type Stripe from "stripe";
import { getStripeCheckout, isCheckoutSessionId, isStoreOrder } from "./stripe-checkout";

export type CheckoutReceipt = {
  testOrder: boolean;
  reference: string;
  date: string;
  currency: string;
  items: { id: string; name: string; quantity: number; unitPrice: string; amount: string }[];
  charges: { label: string; amount: string }[];
  total: string;
  delivery: string[];
  paymentMethod?: string;
  stripeReceiptUrl?: string;
};

type OrderStatus =
  | { status: "unavailable" | "pending" }
  | { status: "paid"; sessionId: string; receipt?: CheckoutReceipt };

const receiptDate = new Intl.DateTimeFormat("en-CA", {
  dateStyle: "long",
  timeZone: "America/Edmonton",
});

const regionNames = new Intl.DisplayNames("en-CA", { type: "region" });
const cardBrands: Record<string, string> = {
  amex: "American Express",
  diners: "Diners Club",
  discover: "Discover",
  jcb: "JCB",
  mastercard: "Mastercard",
  unionpay: "UnionPay",
  visa: "Visa",
};

function stripeReceiptLink(value: string | null | undefined) {
  if (!value || !URL.canParse(value)) return;
  const url = new URL(value);
  if ((url.origin === "https://pay.stripe.com" || url.origin === "https://stripe.com") &&
      !url.username && !url.password && url.pathname.startsWith("/receipts/")) {
    return url.href;
  }
}

function toReceipt(session: Stripe.Checkout.Session, items: Stripe.LineItem[], charge?: Stripe.Charge): CheckoutReceipt {
  const currency = (session.currency ?? "cad").toUpperCase();
  const money = new Intl.NumberFormat("en-CA", { style: "currency", currency, trailingZeroDisplay: "stripIfInteger" });
  const divisor = 10 ** (money.resolvedOptions().maximumFractionDigits ?? 2);
  const price = (amount: number) => money.format(amount / divisor);
  const charges = [{ label: "Subtotal", amount: price(session.amount_subtotal ?? 0) }];
  const discount = session.total_details?.amount_discount ?? 0;
  if (discount) charges.push({ label: "Discount", amount: price(-discount) });
  charges.push(
    { label: "Shipping", amount: price(session.total_details?.amount_shipping ?? 0) },
    { label: "Tax", amount: price(session.total_details?.amount_tax ?? 0) },
  );

  const shipping = session.collected_information?.shipping_details;
  const address = shipping?.address;
  const locality = [address?.city, address?.state, address?.postal_code].filter(Boolean).join(" ");
  const country = address?.country && regionNames.of(address.country);
  const delivery = [shipping?.name, address?.line1, address?.line2, locality, country]
    .filter((line): line is string => Boolean(line));
  const card = charge?.payment_method_details?.card;

  return {
    testOrder: !session.livemode,
    reference: session.id.slice(-10).toUpperCase(),
    date: receiptDate.format(new Date((charge?.created ?? session.created) * 1000)),
    currency,
    items: items.map(item => {
      const quantity = item.quantity ?? 1;
      return {
        id: item.id,
        name: item.description ?? "Item",
        quantity,
        unitPrice: price(item.price?.unit_amount ?? item.amount_subtotal / quantity),
        amount: price(item.amount_subtotal),
      };
    }),
    charges,
    total: price(session.amount_total ?? 0),
    delivery,
    paymentMethod: card?.last4 ? `${cardBrands[card.brand ?? ""] ?? "Card"} ending in ${card.last4}` : undefined,
    stripeReceiptUrl: stripeReceiptLink(charge?.receipt_url),
  };
}

export async function getOrderReceipt(sessionId: unknown): Promise<OrderStatus> {
  const stripe = getStripeCheckout();
  if (!stripe || !isCheckoutSessionId(sessionId)) {
    return { status: "unavailable" };
  }

  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items"] });
  } catch (cause) {
    console.error("Stripe payment verification failed", cause instanceof Error ? cause.name : "UnknownError");
    return { status: "unavailable" };
  }

  if (!isStoreOrder(session) || session.status !== "complete") return { status: "unavailable" };
  if (session.payment_status !== "paid") return { status: "pending" };

  const [items, intent] = await Promise.allSettled([
    session.line_items && !session.line_items.has_more ? session.line_items.data
      : stripe.checkout.sessions.listLineItems(session.id, { limit: 100 }).autoPagingToArray({ limit: 100 }),
    typeof session.payment_intent === "string"
      ? stripe.paymentIntents.retrieve(session.payment_intent, { expand: ["latest_charge"] })
      : session.payment_intent,
  ]);
  if (items.status === "rejected") {
    console.error("Stripe order items unavailable", items.reason instanceof Error ? items.reason.name : "UnknownError");
    return { status: "paid", sessionId: session.id };
  }

  const charge = intent.status === "fulfilled" ? intent.value?.latest_charge : undefined;
  return {
    status: "paid",
    sessionId: session.id,
    receipt: toReceipt(session, items.value, charge && typeof charge !== "string" ? charge : undefined),
  };
}
