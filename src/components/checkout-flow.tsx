import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CheckoutElementsProvider, ContactDetailsElement, PaymentElement,
  ShippingAddressElement, useCheckoutElements,
} from "@stripe/react-stripe-js/checkout";
import type { Stripe, StripeCheckoutElementsOptions, StripeCheckoutPaymentElementOptions, StripeCheckoutSession } from "@stripe/stripe-js";
import { getCartLines, type Cart } from "@/data/cart";
import {
  checkoutShipping as shipping, getCanadianProvince, getDiscountedSubtotal, getShippingCents, sameShippingDetails,
  validateShippingDetails, type CanadianProvince, type ShippingDetails,
} from "@/data/checkout-shipping";
import { formatPrice, pendingCheckoutKey } from "./cart-store";

export type CheckoutSession = {
  id: string;
  clientSecret: string;
  snapshot: string;
  stripe: Stripe;
};

export type CheckoutStep = "summary" | "delivery" | "payment";
export type CheckoutDelivery = { province: CanadianProvince | null; details: ShippingDetails | null };
export type CheckoutReadiness = { id: string; error?: string };
export type CheckoutCartUpdate = { id: string; snapshot: string } & (
  { status: "pending" | "updating" | "synced" } | { status: "error"; message: string }
);

type Props = {
  session: CheckoutSession;
  step: CheckoutStep;
  setStep: (step: CheckoutStep) => void;
  subtotalCents: number;
  cartSnapshot: string;
  checkoutSnapshot: string;
  delivery: CheckoutDelivery;
  onDeliveryChange: (delivery: CheckoutDelivery) => void;
  discountCents: number;
  onDiscountChange: (discount: { cartSnapshot: string; cents: number }) => void;
  cartUpdating: boolean;
  shouldUpdateCart: boolean;
  cartUpdateError?: string;
  onCartUpdate: (update: CheckoutCartUpdate) => void;
  onRetryCartUpdate: () => void;
  isBusy: boolean;
  setBusy: (busy: boolean) => void;
  onReadiness: (readiness: CheckoutReadiness) => void;
};

const stripeAppearance: StripeCheckoutElementsOptions = {
  fonts: [{ cssSrc: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" }],
  appearance: {
    theme: "night",
    labels: "above",
    inputs: "condensed",
    disableAnimations: false,
    variables: {
      colorPrimary: "#f1cfb4",
      colorBackground: "#573025",
      colorText: "#fff8ed",
      colorTextSecondary: "#f1cfb4",
      colorTextPlaceholder: "#9e7d6b",
      colorDanger: "#ffc4ad",
      fontFamily: '"DM Sans", system-ui, sans-serif',
      fontSizeBase: "16px",
      borderRadius: "12px",
      labelColorText: "#d9bca9",
      labelSpacing: "12px",
      inputFocusColorBorder: "var(--inputColorBorder)",
      inputFocusBoxShadow: "var(--inputBoxShadow)",
    },
  },
};

const cardPaymentOptions: StripeCheckoutPaymentElementOptions = {
  layout: "tabs",
  wallets: { applePay: "never", googlePay: "never", link: "never" },
  fields: { billingDetails: { address: { country: "never" } } },
};

export function CheckoutCartUpdateError({ error, onRetry }: {
  error?: string;
  onRetry: () => void;
}) {
  if (!error) return null;
  return (
    <div>
      <p className="checkout-field-error" role="alert">{error}</p>
      <button className="checkout-back" type="button" onClick={onRetry}>Retry checkout update</button>
    </div>
  );
}

export function EmbeddedCheckout(props: Props) {
  const { stripe, clientSecret } = props.session;
  const initialAddress = useRef(props.delivery.details);
  return (
    <CheckoutElementsProvider stripe={stripe} options={{
      clientSecret,
      elementsOptions: stripeAppearance,
      defaultValues: { billingAddress: { address: { country: shipping.countryCode } }, shippingAddress: initialAddress.current ?? undefined },
    }}>
      <CheckoutForm {...props} />
    </CheckoutElementsProvider>
  );
}

function shippingMatches(checkout: StripeCheckoutSession, details: ShippingDetails | null) {
  const address = validateShippingDetails(checkout.shippingAddress);
  if (!address || (details && !sameShippingDetails(details, address))) return false;
  const cents = getShippingCents(checkout.total.subtotal.minorUnitsAmount,
    Math.abs(checkout.total.discount.minorUnitsAmount), address.address.state);
  return cents !== null && checkout.currency.toLowerCase() === "cad" && checkout.minorUnitsAmountDivisor === 100 &&
    checkout.shippingOptions.length === 1 && checkout.shippingOptions[0].minorUnitsAmount === cents &&
    checkout.shipping?.shippingOption.id === checkout.shippingOptions[0].id && checkout.shipping.shippingOption.minorUnitsAmount === cents &&
    checkout.total.shippingRate.minorUnitsAmount === cents;
}

function CheckoutForm({
  session, step, setStep, subtotalCents, cartSnapshot, checkoutSnapshot, delivery, onDeliveryChange,
  discountCents, onDiscountChange, cartUpdating, shouldUpdateCart, cartUpdateError,
  onCartUpdate, onRetryCartUpdate, isBusy, setBusy, onReadiness,
}: Props) {
  const checkoutState = useCheckoutElements();
  const checkout = checkoutState.type === "success" ? checkoutState.checkout : undefined;
  const sessionOpen = checkout?.status.type === "open";
  const runServerUpdate = checkout?.runServerUpdate;
  const updateShippingOption = checkout?.updateShippingOption;
  const [emailReady, setEmailReady] = useState(false);
  const [addressReady, setAddressReady] = useState(false);
  const [emailComplete, setEmailComplete] = useState(false);
  const [addressError, setAddressError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const confirming = useRef(false);
  const mounted = useRef(false);
  const testCheckout = session.id.startsWith("cs_test_");
  const confirmationUrl = `/checkout/confirmation/?session_id=${encodeURIComponent(session.id)}`;

  let loadError = fieldError;
  if (checkoutState.type === "error") loadError = "Couldn’t load checkout fields. Please try again.";
  if (checkout?.status.type === "expired") loadError = "This checkout expired. Start a new one from your order summary.";
  const deliveryReady = sessionOpen && emailReady && addressReady;

  useEffect(() => {
    if (loadError || deliveryReady) onReadiness({ id: session.id, error: loadError || undefined });
  }, [deliveryReady, loadError, onReadiness, session.id]);

  useEffect(() => {
    mounted.current = true;
    function restoreCheckout(event: PageTransitionEvent) {
      if (event.persisted && confirming.current) {
        confirming.current = false;
        setBusy(false);
      }
    }

    window.addEventListener("pageshow", restoreCheckout);
    return () => {
      mounted.current = false;
      window.removeEventListener("pageshow", restoreCheckout);
    };
  }, [setBusy]);

  useEffect(() => {
    if (!sessionOpen || !runServerUpdate || !shouldUpdateCart || isBusy || cartSnapshot === "{}") return;

    const scheduled = window.setTimeout(async () => {
      const update = { id: session.id, snapshot: checkoutSnapshot };
      onCartUpdate({ ...update, status: "updating" });
      setPaymentError("");
      let message = "Couldn’t update your total. Please try again.";
      let request: Promise<void> | undefined;

      async function updateSessionCart() {
        const response = await fetch("/api/checkout/session/", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.clientSecret}` },
          body: JSON.stringify({ ...JSON.parse(checkoutSnapshot), sessionId: session.id, attempt: crypto.randomUUID() }),
          signal: AbortSignal.timeout(25_000),
        });
        if (!response.ok) {
          const data = await response.json().catch(() => null);
          if (typeof data?.error === "string") message = data.error;
          throw new Error(message);
        }
      }

      try {
        const result = await runServerUpdate(() => request ??= updateSessionCart());
        await request;
        if (!request || result.type !== "success") throw new Error(message);

        const expectedLines = getCartLines(JSON.parse(cartSnapshot) as Cart);
        let updated = result.session;
        const { lineItems } = updated;
        const matchesCart = lineItems.length === expectedLines.length && expectedLines.every(line => (
          lineItems.some(item => item.name === `${line.name} · ${line.grams} g` &&
            item.quantity === line.quantity && item.unitAmount.minorUnitsAmount === line.priceCents)
        ));
        if (!matchesCart) throw new Error(message);

        if (updated.shippingAddress) {
          if (updated.shippingOptions.length === 1 && !updated.shipping && updateShippingOption) {
            const selected = await updateShippingOption(updated.shippingOptions[0].id);
            if (selected.type !== "success") throw new Error(message);
            updated = selected.session;
          }
          if (!shippingMatches(updated, delivery.details)) throw new Error(message);
        } else if (delivery.details) {
          throw new Error(message);
        }

        if (mounted.current) onDiscountChange({ cartSnapshot, cents: Math.abs(updated.total.discount.minorUnitsAmount) });

        if (mounted.current) onCartUpdate({ ...update, status: "synced" });
      } catch {
        // Stripe can stop waiting before our request finishes. Let it settle before sending another update.
        await request?.catch(() => {});
        if (mounted.current) onCartUpdate({ ...update, status: "error", message });
      }
    }, 180);

    return () => window.clearTimeout(scheduled);
  }, [cartSnapshot, checkoutSnapshot, delivery.details, isBusy, onCartUpdate, onDiscountChange,
    runServerUpdate, updateShippingOption, session, sessionOpen, shouldUpdateCart]);

  const stripeSubtotal = checkout?.total.subtotal.minorUnitsAmount;
  const stripeDiscount = checkout?.total.discount.minorUnitsAmount;
  useEffect(() => {
    if (stripeSubtotal === subtotalCents && stripeDiscount !== undefined && !cartUpdating && !cartUpdateError) {
      onDiscountChange({ cartSnapshot, cents: Math.abs(stripeDiscount) });
    }
  }, [stripeSubtotal, subtotalCents, stripeDiscount, cartUpdating, cartUpdateError, cartSnapshot, onDiscountChange]);

  const shippingCents = getShippingCents(subtotalCents, discountCents, delivery.province);
  const syncedShipping = !!(checkout && delivery.details && !cartUpdating && !cartUpdateError &&
    stripeSubtotal === subtotalCents && shippingMatches(checkout, delivery.details));
  const totalLabel = syncedShipping && checkout ? checkout.total.total.amount
    : formatPrice(getDiscountedSubtotal(subtotalCents, discountCents) + (shippingCents ?? 0));
  const canContinue = sessionOpen && emailComplete && syncedShipping && !loadError && !isBusy;
  const canPay = canContinue && checkout?.canConfirm;

  function continueToPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canContinue) setStep("payment");
  }

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checkout || confirming.current || step !== "payment" || !canPay) return;
    confirming.current = true;
    setBusy(true);
    setPaymentError("");

    try {
      window.sessionStorage.setItem(pendingCheckoutKey(session.id), JSON.stringify({ id: session.id, cart: cartSnapshot }));
    } catch {
      // Payment can proceed when browser storage is unavailable.
    }

    try {
      const result = await checkout.confirm({
        redirect: "if_required",
        billingAddress: {
          ...checkout.billingAddress,
          address: { ...checkout.billingAddress?.address, country: shipping.countryCode },
        },
      });
      if (result.type === "success") {
        window.location.replace(confirmationUrl);
        return;
      }
      setPaymentError(result.error.message);
    } catch {
      setPaymentError("Couldn’t confirm payment. Please try again.");
    }
    confirming.current = false;
    setBusy(false);
  }

  const orderLink = checkout?.status.type === "complete" && (
    <a className="btn checkout-continue" href={confirmationUrl}>{testCheckout ? "View test order" : "View order"}</a>
  );
  const payLabel = testCheckout ? "Pay in sandbox" : "Pay now";
  const cartUpdateFailure = sessionOpen && !loadError && <CheckoutCartUpdateError
    error={cartUpdateError}
    onRetry={onRetryCartUpdate}
  />;

  return (
    <>
      <div className="checkout-step" data-checkout-step="delivery" inert={step !== "delivery"}>
        <button className="checkout-back" disabled={isBusy} type="button" onClick={() => setStep("summary")}>← Back to summary</button>
        <h2 id="checkout-delivery-title" tabIndex={-1}>Delivery details</h2>
        {sessionOpen && (
          <form onSubmit={continueToPayment}>
            <div className="checkout-stripe-fields">
              <ContactDetailsElement
                onReady={() => setEmailReady(true)}
                onChange={({ complete }) => setEmailComplete(complete)}
                onLoadError={() => setFieldError("Couldn’t load contact details. Retry checkout from the order summary.")}
              />
              {step !== "payment" && <div role="group" aria-label="Shipping address">
                <ShippingAddressElement
                  onReady={() => setAddressReady(true)}
                  onChange={({ complete, value }) => {
                    const details = complete ? validateShippingDetails(value) : null;
                    onDeliveryChange({ province: value.address.country === shipping.countryCode
                      ? getCanadianProvince(value.address.state) : null, details });
                    setAddressError(complete && !details ? "Enter a complete Canadian delivery address." : "");
                  }}
                  onLoadError={() => setFieldError("Couldn’t load the shipping address. Retry checkout from the order summary.")}
                />
                {addressError && <p className="checkout-field-error" role="alert">{addressError}</p>}
              </div>}
            </div>
            <div aria-live="polite" className="checkout-delivery-totals">
              <dl className="checkout-summary-charges">
                {(shippingCents !== null || discountCents > 0) && <div><dt>Subtotal</dt><dd>{formatPrice(subtotalCents)}</dd></div>}
                {discountCents > 0 && <div><dt>Discount</dt><dd>−{formatPrice(discountCents)}</dd></div>}
                <div><dt>Shipping</dt><dd>{shippingCents === null ? "Enter your province" : shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</dd></div>
              </dl>
              <div className="checkout-total"><span>{shippingCents !== null ? "Total" : discountCents > 0 ? "Subtotal after discounts" : "Subtotal"}</span><strong>{totalLabel}</strong></div>
            </div>
            <button className="btn checkout-continue" disabled={!canContinue} type="submit">
              {cartUpdating && delivery.details ? "Updating shipping…" : "Continue to payment"}
            </button>
          </form>
        )}
        {step === "delivery" && cartUpdateFailure}
        {step === "delivery" && loadError && <p className="checkout-field-error" role="alert">{loadError}</p>}
        {orderLink}
      </div>
      <div className="checkout-step" data-checkout-step="payment" inert={step !== "payment"}>
        <button className="checkout-back" disabled={isBusy} type="button" onClick={() => setStep("delivery")}>
          ← Back to delivery
        </button>
        <h2 id="checkout-payment-title" tabIndex={-1}>Payment</h2>
        {sessionOpen && (
          <form aria-busy={isBusy || cartUpdating} onSubmit={pay}>
            <div className="checkout-stripe-fields" inert={isBusy}>
              <PaymentElement
                options={cardPaymentOptions}
                onLoadError={() => setFieldError("Couldn’t load payment fields. Retry checkout from the order summary.")}
              />
            </div>
            <dl className="checkout-summary-charges">
              <div><dt>Subtotal</dt><dd>{formatPrice(subtotalCents)}</dd></div>
              {discountCents > 0 && <div><dt>Discount</dt><dd>−{formatPrice(discountCents)}</dd></div>}
              <div><dt>Shipping</dt><dd>{shippingCents === null ? "Pending" : shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</dd></div>
            </dl>
            <div className="checkout-total">
              <span>Total</span>
              <strong>{totalLabel}</strong>
            </div>
            {step === "payment" && cartUpdateFailure}
            <button className="btn checkout-continue" disabled={!canPay} type="submit">
              {isBusy ? "Confirming payment…" : cartUpdating ? "Updating total…" : payLabel}
            </button>
          </form>
        )}
        {step === "payment" && (loadError || paymentError) && (
          <p className="checkout-field-error" role="alert">{loadError || paymentError}</p>
        )}
        {orderLink}
      </div>
    </>
  );
}
