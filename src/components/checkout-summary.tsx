import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { loadStripe } from "@stripe/stripe-js/pure";
import type { Cart, getCartLines } from "@/data/cart";
import { checkoutShipping, getDiscountedSubtotal, getShippingCents, sameShippingDetails } from "@/data/checkout-shipping";
import { formatPrice } from "./cart-store";
import {
  CheckoutCartUpdateError, EmbeddedCheckout, type CheckoutCartUpdate,
  type CheckoutReadiness, type CheckoutSession, type CheckoutStep, type CheckoutDelivery,
} from "./checkout-flow";

type Props = {
  cart: Cart;
  lines: ReturnType<typeof getCartLines>;
  subtotalCents: number;
  discountCents: number;
  onDiscountChange: (discount: { cartSnapshot: string; cents: number }) => void;
  sandboxEnabled: boolean;
  publishableKey?: string;
  isBusy: boolean;
  setBusy: (busy: boolean) => void;
};

type CheckoutResponse = { id?: string; clientSecret?: string; error?: string };
type Preparation = { cartSnapshot: string; retry: number } & ({ session: CheckoutSession } | { error: string });

const steps = { summary: 0, delivery: 1, payment: 2 };
const preparationError = "Couldn’t prepare checkout. Please try again.";

export function CheckoutSummary({ cart, lines, subtotalCents, discountCents, onDiscountChange, sandboxEnabled, publishableKey, isBusy, setBusy }: Props) {
  const [step, setStep] = useState<CheckoutStep>("summary");
  const [preparation, setPreparation] = useState<Preparation>();
  const [readiness, setReadiness] = useState<CheckoutReadiness>();
  const [cartUpdate, setCartUpdate] = useState<CheckoutCartUpdate>();
  const [delivery, setDelivery] = useState<CheckoutDelivery>({ province: null, details: null });
  const updateDelivery = useCallback((next: CheckoutDelivery) => {
    setDelivery(previous => previous.province === next.province && sameShippingDetails(previous.details, next.details)
      ? previous : next);
  }, []);
  const [retry, setRetry] = useState(0);
  const lastAttempt = useRef<{ cartSnapshot: string; id: string } | null>(null);
  const previousStep = useRef(step);
  const viewportRef = useRef<HTMLDivElement>(null);
  const cartSnapshot = JSON.stringify(cart);
  const checkoutSnapshot = JSON.stringify({ cart, shippingDetails: delivery.details });
  const currentPreparation = preparation?.retry === retry ? preparation : undefined;
  const session = currentPreparation && "session" in currentPreparation ? currentPreparation.session : undefined;
  const currentReadiness = readiness && readiness.id === session?.id ? readiness : undefined;
  const preparationFailure = currentPreparation?.cartSnapshot === cartSnapshot && "error" in currentPreparation
    ? currentPreparation.error : undefined;
  const error = preparationFailure ?? currentReadiness?.error;
  const needsPreparation = step === "summary" && Boolean(publishableKey) && lines.length > 0 && !session && !preparationFailure;

  const currentCartUpdate = cartUpdate?.id === session?.id ? cartUpdate : undefined;
  const appliedCart = currentCartUpdate
    ? currentCartUpdate.status === "synced" ? currentCartUpdate.snapshot : undefined
    : session?.snapshot;
  const cartUpdateError = currentCartUpdate?.status === "error" && currentCartUpdate.snapshot === checkoutSnapshot
    ? currentCartUpdate.message : undefined;
  const cartUpdating = Boolean(session && appliedCart !== checkoutSnapshot && !cartUpdateError);

  function retryCartUpdate() {
    if (session) setCartUpdate({ id: session.id, snapshot: checkoutSnapshot, status: "pending" });
  }

  useEffect(() => {
    if (!publishableKey || !needsPreparation) return;
    const controller = new AbortController();
    const preparationKey = { cartSnapshot, retry };
    const deadline = window.setTimeout(() => {
      controller.abort();
      setPreparation({ ...preparationKey, error: preparationError });
    }, 20_000);

    // Let rapid quantity edits settle before opening a session for the new cart.
    const delay = window.setTimeout(async () => {
      try {
        if (lastAttempt.current?.cartSnapshot !== cartSnapshot) {
          lastAttempt.current = { cartSnapshot, id: crypto.randomUUID() };
        }
        const [stripe, response] = await Promise.all([
          loadStripe(publishableKey),
          fetch("/api/checkout/session/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cart: JSON.parse(cartSnapshot), attempt: lastAttempt.current.id }),
            signal: controller.signal,
          }),
        ]);
        const result: CheckoutResponse = await response.json();
        if (controller.signal.aborted) return;

        if (!response.ok || !result.clientSecret || !result.id || !stripe) {
          setPreparation({ ...preparationKey, error: result.error ?? preparationError });
          return;
        }

        lastAttempt.current = null;
        setPreparation({
          ...preparationKey,
          session: { id: result.id, clientSecret: result.clientSecret, stripe,
            snapshot: JSON.stringify({ cart: JSON.parse(cartSnapshot), shippingDetails: null }) },
        });
      } catch {
        if (!controller.signal.aborted) setPreparation({ ...preparationKey, error: preparationError });
      } finally {
        window.clearTimeout(deadline);
      }
    }, 225);

    return () => {
      controller.abort();
      window.clearTimeout(delay);
      window.clearTimeout(deadline);
    };
  }, [cartSnapshot, needsPreparation, publishableKey, retry]);

  useEffect(() => {
    if (!session || currentReadiness) return;
    const timeout = window.setTimeout(() => setReadiness({ id: session.id, error: preparationError }), 20_000);
    return () => window.clearTimeout(timeout);
  }, [session, currentReadiness]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const slide = viewport?.querySelector<HTMLElement>(`[data-checkout-step="${step}"]`);
    if (!viewport || !slide) return;

    const fitSlide = () => {
      viewport.style.height = `${slide.getBoundingClientRect().height}px`;
    };
    fitSlide();
    const observer = new ResizeObserver(fitSlide);
    observer.observe(slide);

    if (previousStep.current !== step) {
      previousStep.current = step;
      const heading = slide.querySelector("h2");
      heading?.focus({ preventScroll: true });
      if (heading && heading.getBoundingClientRect().top < 0) heading.scrollIntoView({ block: "start" });
    }
    return () => observer.disconnect();
  }, [step]);

  const preparing = Boolean(publishableKey && !error && !currentReadiness);
  const taxCents = 0;
  const shippingCents = getShippingCents(subtotalCents, discountCents, delivery.province);
  const discountedCents = getDiscountedSubtotal(subtotalCents, discountCents);
  const totalCents = shippingCents === null ? null : discountedCents + shippingCents + taxCents;
  const startLabel = sandboxEnabled ? "Start test checkout" : "Start checkout";
  return (
    <section className={`checkout-summary${step === "summary" ? "" : " checkout-summary-active"}`} aria-labelledby={`checkout-${step}-title`}>
      <div className="checkout-step-viewport" ref={viewportRef}>
        <div className="checkout-step-track" style={{ transform: `translateX(-${steps[step] * 100}%)` }}>
          <div className="checkout-step" data-checkout-step="summary" inert={step !== "summary"}>
            <h2 id="checkout-summary-title" tabIndex={-1}>Order summary</h2>
            <ul className="checkout-summary-items" aria-label="Cart items">
              {lines.map(line => (
                <li key={line.id}>
                  <span>{line.name} · {line.grams} g <small>×{line.quantity}</small></span>
                  <strong>{formatPrice(line.lineTotalCents)}</strong>
                </li>
              ))}
            </ul>
            <dl className="checkout-summary-charges">
              <div><dt>Subtotal</dt><dd>{formatPrice(subtotalCents)}</dd></div>
              {discountCents > 0 && <div><dt>Discount</dt><dd>−{formatPrice(discountCents)}</dd></div>}
              <div>
                <dt>Shipping</dt>
                <dd>{shippingCents === null ? "Calculated at delivery" : shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</dd>
              </div>
              <div>
                <dt>Tax</dt>
                <dd>{formatPrice(taxCents)}</dd>
              </div>
            </dl>
            <div className="checkout-total">
              <span>{totalCents === null ? "Total before shipping" : "Total"}</span>
              <strong>{formatPrice(totalCents ?? discountedCents)}</strong>
            </div>
            <p className="checkout-test-note">{formatPrice(checkoutShipping.albertaCents)} in Alberta · {formatPrice(checkoutShipping.canadaCents)} in the rest of Canada · Free shipping on orders of {formatPrice(checkoutShipping.freeThresholdCents)} or more after discounts. No minimum order.</p>
            {step === "summary" && !error && <CheckoutCartUpdateError
              error={cartUpdateError}
              onRetry={retryCartUpdate}
            />}
            {publishableKey ? (
              <button
                className="btn checkout-continue" type="button" disabled={isBusy || preparing}
                onClick={() => error ? setRetry(value => value + 1) : setStep("delivery")}
              >
                {error ? "Retry checkout" : preparing ? "Preparing checkout…" : startLabel}
              </button>
            ) : (
              <p className="checkout-test-note">
                {sandboxEnabled ? "Test checkout needs the Stripe sandbox publishable key." : "Online ordering is coming soon."}
              </p>
            )}
            {step === "summary" && error && <p className="checkout-field-error" role="alert">{error}</p>}
          </div>
          {session && (
            <EmbeddedCheckout
              key={session.id}
              session={session}
              step={step}
              setStep={setStep}
              subtotalCents={subtotalCents}
              cartSnapshot={cartSnapshot}
              checkoutSnapshot={checkoutSnapshot}
              delivery={delivery}
              onDeliveryChange={updateDelivery}
              discountCents={discountCents}
              onDiscountChange={onDiscountChange}
              cartUpdating={cartUpdating}
              shouldUpdateCart={cartUpdating && currentCartUpdate?.status !== "updating"}
              cartUpdateError={cartUpdateError}
              onCartUpdate={setCartUpdate}
              onRetryCartUpdate={retryCartUpdate}
              isBusy={isBusy}
              setBusy={setBusy}
              onReadiness={setReadiness}
            />
          )}
        </div>
      </div>
    </section>
  );
}
