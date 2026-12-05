import type { ReactNode } from "react";
import { blends, recipeListings, type RecipeSlug } from "@/data/catalog";
import { BlendCollection } from "./blend-collection";
import { RecipeGrid } from "./recipe-grid";

const featuredRecipeSlugs = new Set<RecipeSlug>([
  "classic-butter-chicken",
  "tandoori-oven-chicken",
  "everyday-vegetable-curry",
]);
const winterRecipeSlugs = new Set<RecipeSlug>([
  "holiday-butter-turkey",
  "tandoori-root-vegetables",
  "curried-butternut-squash-soup",
]);

const featuredRecipes = recipeListings.filter(recipe => featuredRecipeSlugs.has(recipe.slug));
const winterRecipes = recipeListings.filter(recipe => winterRecipeSlugs.has(recipe.slug));
const goldenMilkRecipes = recipeListings.filter(recipe => recipe.blend === "heritage-golden-milk");

export function HomeRecipeSections({ children }: { children: ReactNode }) {
  return (
    <>
      <BlendCollection />
      {children}
      <section className="section" id="recipes">
        <div className="wrap">
          <div className="section-title">
            <div className="eyebrow">The Spice Karavan kitchen</div>
            <h2>Recipes, always free.</h2>
            <p className="muted">Comforting classics, seasonal favourites, and fresh ideas for cooking with our handcrafted spice blends.</p>
          </div>
          <div className="recipe-grid">
            {featuredRecipes.map(recipe => (
              <article className="featured-recipe" key={recipe.slug}>
                <a className="featured-recipe-link" href={`/recipes/${recipe.slug}.html`} aria-label={`View recipe for ${recipe.title}`}>
                  <div className="featured-recipe-photo">
                    <img
                      alt=""
                      decoding="async"
                      height={640}
                      loading="lazy"
                      src={`/assets/recipes/${recipe.slug}.webp`}
                      width={960}
                    />
                  </div>
                  <div className="featured-recipe-details">
                    <span className="tag">{blends.find(blend => blend.id === recipe.blend)?.name}</span>
                    <h3>{recipe.title}</h3>
                    <p className="muted">{recipe.description}</p>
                    <span className="textlink mt-auto">View recipe →</span>
                  </div>
                </a>
              </article>
            ))}
          </div>
          <section id="seasonal-recipes" className="seasonal-recipes" aria-labelledby="seasonal-recipes-title">
            <h3 id="seasonal-recipes-title">From our winter kitchen</h3>
            <ul role="list">
              {winterRecipes.map(recipe => (
                <li key={recipe.slug}>
                  <a href={`/recipes/${recipe.slug}.html`}>{recipe.title}</a>
                </li>
              ))}
            </ul>
          </section>
          <section id="golden-milk-recipes" className="golden-milk-recipes" aria-labelledby="golden-milk-recipes-title">
            <h3 id="golden-milk-recipes-title">Heritage Golden Milk</h3>
            <p className="muted">Hot &amp; Iced Latte Preparation</p>
            <RecipeGrid recipes={goldenMilkRecipes} heading="h4" />
          </section>
          <div className="mt-[24px] flex justify-center">
            <a className="btn alt" href="/recipes/">View all recipes</a>
          </div>
        </div>
      </section>
    </>
  );
}
