import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return (
    <div className="checkout-shell">
      <SiteHeader variant="checkout" />
      <main className="wrap checkout-page">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
