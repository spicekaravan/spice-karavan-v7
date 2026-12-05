"use client";

import { useState } from "react";
import { recipeBlends, recipeLinkText, recipeListings, type BlendId } from "@/data/catalog";
import { RecipeGrid } from "./recipe-grid";

type BlendFilter = BlendId | "all";

export function RecipeLibrary({ initialBlend }: { initialBlend: BlendFilter }) {
  const [search, setSearch] = useState("");
  const [blend, setBlend] = useState(initialBlend);
  const query = search.trim().toLocaleLowerCase();
  const recipes = recipeListings.filter(recipe =>
    (blend === "all" || recipe.blend === blend) &&
    [recipe.tag, recipe.title, recipe.description, recipeLinkText].join(" ")
      .toLocaleLowerCase()
      .includes(query)
  );

  return (
    <>
      <div className="filters">
        <input
          aria-label="Search recipes"
          placeholder="Search recipes…"
          type="search"
          value={search}
          onChange={event => setSearch(event.currentTarget.value)}
        />
        <select
          aria-label="Filter by blend"
          value={blend}
          onChange={event => setBlend(event.currentTarget.value as BlendFilter)}
        >
          <option value="all">All blends</option>
          {recipeBlends.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select>
      </div>
      <RecipeGrid recipes={recipes} heading="h2" />
      <p className="muted" role="status" hidden={recipes.length > 0}>
        No recipes match this selection. Try another blend or clear your search.
      </p>
    </>
  );
}
