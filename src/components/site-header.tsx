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
  const cartLabel = count > 0 ? `Cart (${count > 99 ? "99+" : count})` : "Cart";
  const cartAccessibleLabel = count > 99 ? `Cart (${count} items)` : undefined;
  const cartCurrent = variant === "checkout" ? "page" : undefined;
  const closeMenu = () => setOpen(false);

  return (
    <>
      <div className="announce">{checkoutShipping.announcement}</div>
      <header className="site-header">
        <div className="wrap nav">
          <a className="brand" href={home} onClick={closeMenu}>
            <img className="brand-logo" src="/assets/spice-karavan-camel.svg" width={750} height={591} alt="" />
            <img
              className="brand-wordmark"
              src="/assets/logov.svg"
              width={960}
              height={184}
              alt="Spice Karavan"
            />
          </a>
          <div className="mobile-nav-actions">
            <Link className="header-cart" href="/checkout/" aria-current={cartCurrent} aria-label={cartAccessibleLabel} onClick={closeMenu}>
              {cartLabel}
            </Link>
            <button
              aria-controls="main-navigation"
              aria-expanded={open}
              aria-label="Toggle navigation"
              className="mobile-menu"
              type="button"
              onClick={() => setOpen(current => !current)}
            >
              ☰
            </button>
          </div>
          <nav className={open ? "navlinks open" : "navlinks"} id="main-navigation">
            <a href={home + "#blends"} onClick={closeMenu}>Our Blends</a>
            <a href="/recipes/" aria-current={variant === "library" ? "page" : undefined} onClick={closeMenu}>Recipes</a>
            {inspiration ? (
              <a href="../connect/" onClick={closeMenu}>Contact</a>
            ) : (
              <>
                <a href={home + "#story"} onClick={closeMenu}>Our Story</a>
                <a href={home + "#where"} onClick={closeMenu}>Where to Buy</a>
                {(variant === "home" || variant === "library") && <a href="/connect/" onClick={closeMenu}>Contact</a>}
              </>
            )}
            <Link className="header-cart desktop-cart" href="/checkout/" aria-current={cartCurrent} aria-label={cartAccessibleLabel} onClick={closeMenu}>
              {cartLabel}
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
