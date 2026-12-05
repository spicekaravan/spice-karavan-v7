import { recipeLinkText, type RecipeListing } from "@/data/catalog";

export function RecipeGrid({ recipes, heading: Heading = "h3" }: {
  recipes: readonly RecipeListing[];
  heading?: "h2" | "h3" | "h4";
}) {
  return (
    <div className="recipe-grid">
      {recipes.map(recipe => (
        <article className="recipe-card" data-blend={recipe.blend} key={recipe.slug}>
          <span className="tag">{recipe.tag}</span>
          <Heading>{recipe.title}</Heading>
          <p className="muted">{recipe.description}</p>
          <a className="textlink" href={`/recipes/${recipe.slug}.html`}>{recipeLinkText}</a>
        </article>
      ))}
    </div>
  );
}
