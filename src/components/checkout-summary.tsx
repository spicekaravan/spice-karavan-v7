import { useLayoutEffect, useRef, useState } from "react";
import type { getCartLines } from "@/data/cart";
import { formatPrice } from "./cart-store";
import { DeliveryForm } from "./checkout-flow";

type Props = {
  lines: ReturnType<typeof getCartLines>;
  subtotalCents: number;
};

type CheckoutStage = "summary" | "delivery";

export function CheckoutSummary({ lines, subtotalCents }: Props) {
  const [stage, setStage] = useState<CheckoutStage>("summary");
  const previousStage = useRef(stage);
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

    if (previousStage.current !== stage) {
      previousStage.current = stage;
      card.scrollTop = 0;
      if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start" });
      slide.querySelector("h2")?.focus({ preventScroll: true });
    }

    return () => observer.disconnect();
  }, [stage]);

  const slides = [
    {
      stage: "summary",
      title: "Order summary",
      content: (
        <>
          <ul className="checkout-summary-items" aria-label="Cart items">
            {lines.map(line => (
              <li key={line.id}>
                <span>{line.name} · {line.grams} g <small>×{line.quantity}</small></span>
                <strong>{formatPrice(line.lineTotalCents)}</strong>
              </li>
            ))}
          </ul>
          <div className="checkout-total">
            <span>Cart total</span>
            <strong>{formatPrice(subtotalCents)} <small>CAD</small></strong>
          </div>
          <p className="checkout-note">Online ordering is coming soon.</p>
          <button className="btn checkout-continue" type="button" onClick={() => setStage("delivery")}>
            Preview checkout
          </button>
        </>
      ),
    },
    {
      stage: "delivery",
      title: "Delivery details",
      back: { label: "Back to summary", stage: "summary" },
      content: <DeliveryForm />,
    },
  ] as const;
  const slideIndex = slides.findIndex(slide => slide.stage === stage);

  return (
    <section className="checkout-summary" ref={cardRef} aria-labelledby={`checkout-${stage}-title`}>
      <div className="checkout-step-viewport" ref={viewportRef}>
        <div className="checkout-step-track" style={{ transform: `translateX(-${slideIndex * 100}%)` }}>
          {slides.map(slide => {
            const isActive = slide.stage === stage;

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
