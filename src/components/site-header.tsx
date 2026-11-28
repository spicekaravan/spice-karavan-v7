"use client";

import { useState } from "react";

export function SiteHeader({ variant }: { variant: "home" | "recipe" | "inspiration" }) {
  const [open, setOpen] = useState(false);
  const home = variant === "home" ? "index.html" : "../index.html";
  const inspiration = variant === "inspiration";

  return (
    <>
      <div className="announce">HANDCRAFTED · SMALL BATCH · HERITAGE SPICE BLENDS</div>
      <header className="wrap nav">
        <a className="brand" href={home}><b>SPICE</b> KARAVAN</a>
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
          <a href={home + "#recipes"}>Recipes</a>
          {inspiration ? (
            <a href="../connect/">Connect</a>
          ) : (
            <>
              <a href={home + "#story"}>Our Story</a>
              <a href={home + "#where"}>Where to Buy</a>
              {variant === "home" && <a href="/connect/">Connect</a>}
            </>
          )}
        </nav>
      </header>
    </>
  );
}
