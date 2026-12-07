import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutCartConfirmation } from "@/components/checkout-cart-confirmation";
import { getOrderReceipt } from "@/lib/checkout-receipt";
import { isLiveCheckout } from "@/lib/stripe-checkout";

const orderTitle = isLiveCheckout ? "Order" : "Test order";

export const metadata: Metadata = {
  title: `${orderTitle} | Spice Karavan`,
  referrer: "no-referrer",
};

export default async function ConfirmationPage({ searchParams }: PageProps<"/checkout/confirmation">) {
  const { session_id: sessionId } = await searchParams;
  const order = await getOrderReceipt(sessionId);

  if (order.status !== "paid") {
    return (
      <section className="checkout-status">
        <h1>{orderTitle} status</h1>
        <p>{order.status === "pending"
          ? "Your payment is pending. Refresh this page to check its status."
          : "We couldn’t verify the payment. Return to your cart to review your order."}</p>
        <Link className="textlink" href="/checkout/">Back to cart</Link>
      </section>
    );
  }

  const { receipt } = order;

  return (
    <section className="checkout-status checkout-receipt" aria-labelledby="checkout-confirmation-title">
      <CheckoutCartConfirmation sessionId={order.sessionId} />
      <header className="checkout-receipt-heading">
        <h1 id="checkout-confirmation-title">{orderTitle} confirmed</h1>
        <p>{isLiveCheckout ? "Your payment was successful." : "Stripe confirmed the sandbox payment."}</p>
      </header>

      {receipt ? (
        <>
          <dl className="checkout-receipt-meta">
            <div><dt>Order reference</dt><dd>{receipt.reference}</dd></div>
            <div><dt>Paid on</dt><dd>{receipt.date}</dd></div>
            {receipt.paymentMethod && <div><dt>Payment method</dt><dd>{receipt.paymentMethod}</dd></div>}
          </dl>

          <div className="checkout-receipt-details">
            <div>
              <table className="checkout-receipt-items" aria-label="Purchased items">
                <thead>
                  <tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Amount</th></tr>
                </thead>
                <tbody>
                  {receipt.items.map(item => (
                    <tr key={item.id}>
                      <th scope="row">{item.name}<small>{item.unitPrice} each</small></th>
                      <td>{item.quantity}</td>
                      <td>{item.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <dl className="checkout-receipt-charges">
                {receipt.charges.map(charge => (
                  <div key={charge.label}><dt>{charge.label}</dt><dd>{charge.amount}</dd></div>
                ))}
                <div className="checkout-receipt-total"><dt>Total paid</dt><dd>{receipt.total}</dd></div>
              </dl>
            </div>

            {receipt.delivery.length > 0 && (
              <div className="checkout-receipt-delivery">
                <h2>Ship to</h2>
                <address>{receipt.delivery.map((line, index) => <div key={index}>{line}</div>)}</address>
              </div>
            )}
          </div>
        </>
      ) : <p>Order details are temporarily unavailable. Refresh this page to try again.</p>}

      <div className="checkout-receipt-actions">
        {receipt && (
          <a className="btn" href={`/api/checkout/receipt/?session_id=${encodeURIComponent(order.sessionId)}`} download>
            Download order receipt
          </a>
        )}
        {receipt?.stripeReceiptUrl && (
          <a className="textlink" href={receipt.stripeReceiptUrl} target="_blank" rel="noreferrer">
            View Stripe receipt
          </a>
        )}
        <Link className="textlink" href="/#blends">Continue shopping</Link>
      </div>
    </section>
  );
}
