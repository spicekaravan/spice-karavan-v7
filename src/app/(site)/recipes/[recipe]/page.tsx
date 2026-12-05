import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintRecipeButton } from "@/components/print-recipe-button";
import { ScalableIngredients } from "@/components/scalable-ingredients";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { recipeListings, tangyChilliLimeName } from "@/data/catalog";
import { recipeDetails } from "@/data/recipes";
import "./inspiration.css";

const allRecipesHref = "/recipes/";

type Props = { params: Promise<{ recipe: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return recipeListings.map(({ slug }) => ({ recipe: slug + ".html" }));
}

async function getRecipe(params: Props["params"]) {
  const { recipe } = await params;
  const listing = recipeListings.find(({ slug }) => slug + ".html" === recipe);
  if (!listing) notFound();

  return listing;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title } = await getRecipe(params);
  return { title: title + " | Spice Karavan" };
}

export default async function RecipePage({ params }: Props) {
  const { slug, title } = await getRecipe(params);
  const recipe = recipeDetails[slug];

  if (recipe.kind === "inspiration") {
    return (
      <>
        <SiteHeader variant="inspiration" />
        <main className="recipe-detail">
          <p className="eyebrow">{tangyChilliLimeName} · Recipe inspiration</p>
          <h1>{title}</h1>
          <p>{recipe.description}</p>
          <h2>Ingredients</h2>
          <ul>
            {recipe.ingredients.map(ingredient => <li key={ingredient}>{ingredient}</li>)}
          </ul>
          <h2>Method</h2>
          <p>{recipe.method}</p>
          <p className="note"><strong>Test-kitchen note:</strong> Suggested seasoning quantities are starting points, not a finalized product recipe. Adjust to the salt and heat level of your finished blend.</p>
          <div className="buttons">
            <a className="btn" href={allRecipesHref}>← All recipes</a>
            <PrintRecipeButton className="btn alt" />
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader variant="recipe" />
      <main className="recipe-page">
        <a className="back" href={allRecipesHref}>← All recipes</a>
        <div className="eyebrow" style={{ marginTop: 30 }}>{recipe.eyebrow}</div>
        <h1>{title}</h1>
        <p className="muted">
          {recipe.descriptionLead && <><strong>{recipe.descriptionLead}</strong>{" "}</>}
          {recipe.description}
        </p>
        <div className="recipe-panel">
          {recipe.kind === "fixed" ? (
            <>
              <PrintRecipeButton className="btn printbutton" />
              <h2 id="ingredients">Ingredients</h2>
              <table className="ingredient-table" aria-labelledby="ingredients">
                <thead>
                  <tr>
                    <th scope="col">Ingredient</th>
                    <th scope="col">Weight</th>
                  </tr>
                </thead>
                <tbody>
                  {recipe.ingredients.map(([label, weight]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>{weight}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Total</th>
                    <td>{recipe.totalWeight}</td>
                  </tr>
                </tfoot>
              </table>
            </>
          ) : (
            <ScalableIngredients
              baseQuantity={recipe.baseQuantity}
              quantityName={recipe.quantityName}
              ingredients={recipe.ingredients}
            />
          )}
          <h2>Method</h2>
          <ol className="steps">
            {recipe.steps.map(step => {
              const [before, emphasis, after] = typeof step === "string" ? [step] : step;
              return <li key={before}>{before}{emphasis && <strong>{emphasis}</strong>}{after}</li>;
            })}
          </ol>
          <a className="back" href={allRecipesHref}>← Back to all recipes</a>
        </div>
      </main>
      <SiteFooter recipe />
    </>
  );
}
