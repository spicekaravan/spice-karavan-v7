import { getOrderReceipt } from "@/lib/checkout-receipt";
import { createCheckoutReceiptPdf } from "@/lib/checkout-receipt-pdf";

export const runtime = "nodejs";

const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex",
};

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  const order = await getOrderReceipt(sessionId);
  if (order.status !== "paid") {
    return new Response("Receipt unavailable.", { status: 404, headers: privateHeaders });
  }

  if (order.receipt) {
    try {
      const pdf = await createCheckoutReceiptPdf(order.receipt);
      return new Response(Uint8Array.from(pdf), {
        headers: {
          ...privateHeaders,
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="spice-karavan-receipt-${order.receipt.reference}.pdf"`,
        },
      });
    } catch (cause) {
      console.error("Order receipt download failed", cause instanceof Error ? cause.name : "UnknownError");
    }
  }

  return new Response("Couldn’t prepare your receipt. Please try again.", { status: 502, headers: privateHeaders });
}
