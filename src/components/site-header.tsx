"use client";

import { useState } from "react";
import Link from "next/link";
import { checkoutShipping } from "@/data/checkout-shipping";
import { useCart } from "./cart-store";

export function SiteHeader({ variant }: { variant: "home" | "library" | "recipe" | "inspiration" | "checkout" }) {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const home = variant === "home" ? "index.html" : "../index.html";
  const inspiration = variant === "inspiration";

  return (
    <>
      <div className="announce">{checkoutShipping.announcement}</div>
      <header className="wrap nav">
        <a className="brand" href={home}>
          <img className="brand-logo" src="/assets/spice-karavan-camel.svg" width={750} height={591} alt="" />
          <img
            className="brand-wordmark"
            src="/assets/logov.svg"
            width={960}
            height={184}
            alt="Spice Karavan"
          />
        </a>
        {!inspiration && (
          <button
            aria-controls="main-navigation"
            aria-expanded={open}
            aria-label="Toggle navigation"
            className="mobile-menu"
            onClick={() => setOpen(current => !current)}
          >
            ☰
          </button>
        )}
        <nav
          className={open ? "navlinks open" : "navlinks"}
          id={inspiration ? undefined : "main-navigation"}
          style={inspiration ? { display: "flex" } : undefined}
        >
          <a href={home + "#blends"}>Our Blends</a>
          <a href="/recipes/" aria-current={variant === "library" ? "page" : undefined}>Recipes</a>
          {inspiration ? (
            <a href="../connect/">Contact</a>
          ) : (
            <>
              <a href={home + "#story"}>Our Story</a>
              <a href={home + "#where"}>Where to Buy</a>
              {(variant === "home" || variant === "library") && <a href="/connect/">Contact</a>}
            </>
          )}
          <Link href="/checkout/" aria-current={variant === "checkout" ? "page" : undefined}>
            {count > 0 ? `Cart (${count})` : "Cart"}
          </Link>
        </nav>
      </header>
    </>
  );
}
