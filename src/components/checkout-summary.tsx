import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import type { getCartProducts } from "./cart-store";
import { DeliveryForm, PaymentForm } from "./checkout-flow";

type Props = {
  products: ReturnType<typeof getCartProducts>;
  total: string;
  completed: boolean;
  onComplete: () => void;
};

type CheckoutStage = "summary" | "delivery" | "payment";

export function CheckoutSummary({ products, total, completed, onComplete }: Props) {
  const [stage, setStage] = useState<CheckoutStage>("summary");
  const activeStage = completed ? "complete" : stage;
  const previousStage = useRef(activeStage);
  const cardRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const viewport = viewportRef.current;
    const slide = slideRef.current;
    if (!card || !viewport || !slide) return;

    const fitSlide = () => {
      viewport.style.height = `${slide.getBoundingClientRect().height}px`;
    };

    fitSlide();
    const observer = new ResizeObserver(fitSlide);
    observer.observe(slide);

    if (previousStage.current !== activeStage) {
      previousStage.current = activeStage;
      card.scrollTop = 0;
      if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start" });
      slide.querySelector("h2")?.focus({ preventScroll: true });
    }

    return () => observer.disconnect();
  }, [activeStage]);

  const slides = [
    {
      stage: "summary",
      title: "Order summary",
      content: (
        <>
          <ul className="checkout-summary-items" aria-label="Cart items">
            {products.map(product => (
              <li key={product.id}>
                <span>{product.name} <small>×{product.quantity}</small></span>
                <strong>{product.lineTotal}</strong>
              </li>
            ))}
          </ul>
          <div className="checkout-total">
            <span>Cart total</span>
            <strong>{total} <small>CAD</small></strong>
          </div>
          <button className="btn checkout-continue" type="button" onClick={() => setStage("delivery")}>
            Checkout
          </button>
        </>
      ),
    },
    {
      stage: "delivery",
      title: "Delivery details",
      back: { label: "Back to summary", stage: "summary" },
      content: !completed && <DeliveryForm onNext={() => setStage("payment")} />,
    },
    {
      stage: "payment",
      title: "Card details",
      back: { label: "Back to delivery", stage: "delivery" },
      content: !completed && <PaymentForm key={activeStage === "payment" ? "active" : "inactive"} total={total} onPay={onComplete} />,
    },
    {
      stage: "complete",
      title: "Demo order complete",
      content: <Link className="btn checkout-continue" href="/#blends">Continue shopping</Link>,
    },
  ] as const;
  const slideIndex = slides.findIndex(slide => slide.stage === activeStage);

  return (
    <section className="checkout-summary" ref={cardRef} aria-labelledby={`checkout-${activeStage}-title`}>
      <div className="checkout-step-viewport" ref={viewportRef}>
        <div className="checkout-step-track" style={{ transform: `translateX(-${slideIndex * 100}%)` }}>
          {slides.map(slide => {
            const isActive = slide.stage === activeStage;

            return (
              <div className="checkout-step" key={slide.stage} ref={isActive ? slideRef : undefined} inert={!isActive}>
                {"back" in slide && (
                  <button className="checkout-back" type="button" onClick={() => setStage(slide.back.stage)}>
                    ← {slide.back.label}
                  </button>
                )}
                <h2 id={`checkout-${slide.stage}-title`} tabIndex={-1}>{slide.title}</h2>
                {slide.content}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
