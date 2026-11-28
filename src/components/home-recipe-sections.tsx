"use client";

import { useState, type ReactNode } from "react";
import { blends, recipeLinkText, recipeListings, type BlendId } from "@/data/catalog";

type BlendFilter = BlendId | "all";

export function HomeRecipeSections({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState("");
  const [blend, setBlend] = useState<BlendFilter>("all");
  const query = search.trim().toLocaleLowerCase();
  const cards = recipeListings.map(recipe => ({
    recipe,
    visible:
      (blend === "all" || recipe.blend === blend) &&
      (recipe.tag + recipe.title + recipe.description + recipeLinkText)
        .toLocaleLowerCase()
        .includes(query),
  }));

  return (
    <>
      <section className="section" id="blends">
        <div className="wrap">
          <div className="section-title">
            <div className="eyebrow">Our collection</div>
            <h2>Our signature spice blends.</h2>
            <p className="muted">Five thoughtfully crafted blends for everyday cooking, grilling, chai and flavour-packed finishing.</p>
          </div>
          <div className="grid4 grid5">
            {blends.map(product => (
              <article className="product" key={product.id}>
                <div className="photo">
                  <img alt={product.imageAlt} decoding="async" loading="lazy" src={product.image} />
                </div>
                <div className="product-body">
                  <h3>{product.name}</h3>
                  <p className="muted">{product.description}</p>
                  <a
                    className="textlink"
                    data-select-blend={product.id}
                    href="#recipes"
                    onClick={() => {
                      setBlend(product.id);
                      setSearch("");
                    }}
                  >
                    Explore recipes →
                  </a>
                </div>
              </article>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 12 }}>Packaging images are design mockups of our planned resealable pouches; final labels and weights may vary.</p>
        </div>
      </section>
      {children}
      <section className="section" id="recipes">
        <div className="wrap">
          <div className="section-title">
            <div className="eyebrow">The Spice Karavan kitchen</div>
            <h2>Recipes, always free.</h2>
            <p className="muted">Choose a dish to open its own recipe page, adjust the quantity, switch between grams and kitchen measures, or print.</p>
          </div>
          <div className="filters">
            <input
              aria-label="Search recipes"
              id="search"
              placeholder="Search recipes…"
              type="search"
              value={search}
              onChange={event => setSearch(event.currentTarget.value)}
            />
            <select
              aria-label="Filter by blend"
              id="blend"
              value={blend}
              onChange={event => setBlend(event.currentTarget.value as BlendFilter)}
            >
              <option value="all">All blends</option>
              {blends.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}
            </select>
          </div>
          <div className="recipe-grid">
            {cards.map(({ recipe, visible }) => (
              <article className="recipe-card" data-blend={recipe.blend} hidden={!visible} key={recipe.slug}>
                <span className="tag">{recipe.tag}</span>
                <h3>{recipe.title}</h3>
                <p className="muted">{recipe.description}</p>
                <a className="textlink" href={"recipes/" + recipe.slug + ".html"}>{recipeLinkText}</a>
              </article>
            ))}
          </div>
          <p className="muted" hidden={cards.some(card => card.visible)} id="recipe-empty">
            No recipes match this selection. Try another blend or clear your search.
          </p>
        </div>
      </section>
    </>
  );
}
