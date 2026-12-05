import type { Metadata } from "next";
import { RecipeLibrary } from "@/components/recipe-library";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { recipeBlends } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Recipes | Spice Karavan",
  description: "Browse free Spice Karavan recipes by spice blend or search for a dish.",
};

type Props = { searchParams: Promise<{ blend?: string | string[] }> };

export default async function RecipesPage({ searchParams }: Props) {
  const { blend } = await searchParams;
  const initialBlend = recipeBlends.find(product => product.id === blend)?.id ?? "all";

  return (
    <>
      <SiteHeader variant="library" />
      <main className="section">
        <div className="wrap">
          <div className="section-title">
            <div className="eyebrow">The Spice Karavan kitchen</div>
            <h1 className="my-[12px] text-[clamp(33px,4vw,53px)]">Recipes, always free.</h1>
            <p className="muted">Search for a dish or filter by spice blend.</p>
          </div>
          <RecipeLibrary key={initialBlend} initialBlend={initialBlend} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
