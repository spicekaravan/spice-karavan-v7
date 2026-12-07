"use client";

import { useEffect } from "react";
import { clearPaidCheckoutCart } from "./cart-store";

export function CheckoutCartConfirmation({ sessionId }: { sessionId: string }) {
  useEffect(() => clearPaidCheckoutCart(sessionId), [sessionId]);
  return null;
}
