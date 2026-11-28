import type { Metadata, Viewport } from "next";
import { HomeRecipeSections } from "@/components/home-recipe-sections";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Spice Karavan | Heritage Spice Blends",
};

export const viewport: Viewport = {
  themeColor: "#FFFCF1",
};

export default function HomePage() {
  return (
    <>
      <SiteHeader variant="home" />
      <main>
        <section className="hero" id="home">
          <div className="wrap hero-grid">
            <div>
              <div className="eyebrow">Welcome to Spice Karavan</div>
              <h1>A journey in <em>every pinch.</em></h1>
              <p className="muted">Inspired by the rich traditions of spice routes and home kitchens, our handcrafted blends bring heritage flavour to everyday cooking — without the guesswork.</p>
              <div className="buttons">
                <a className="btn" href="#blends">Discover our blends</a>
                <a className="btn alt" href="#recipes">Cook with us →</a>
              </div>
            </div>
            <div>
              <img alt="Spice Karavan camel with ornate red saddle and golden sun" src="assets/logo.png" />
            </div>
          </div>
        </section>
        <div className="stripe">NO FILLERS &nbsp; · &nbsp; NO ADDED MSG &nbsp; · &nbsp; RECIPES ALWAYS FREE</div>
        <HomeRecipeSections>
          <section className="section holiday">
            <div className="wrap holiday-grid">
              <div>
                <div className="eyebrow">From our winter kitchen</div>
                <h2>A little warmth for winter.</h2>
                <p>Christmas dinners, warming soups, and roasted winter vegetables. Our spices belong in more than one kind of kitchen.</p>
                <a className="btn" href="#recipes">Explore winter recipes →</a>
              </div>
              <div className="holiday-panel">
                <div className="eyebrow">Seasonal favourites</div>
                <h3>Seasonal recipes to savour.</h3>
                <a href="recipes/holiday-butter-turkey.html">🦃 Holiday Butter Turkey →</a>
                <a href="recipes/curried-butternut-squash-soup.html">🥣 Curried Butternut Squash Soup →</a>
                <a href="recipes/tandoori-root-vegetables.html">🥕 Tandoori Winter Root Vegetables →</a>
                <p className="muted" style={{ fontSize: 12 }}>Complete starter recipes with adjustable measurements.</p>
              </div>
            </div>
          </section>
        </HomeRecipeSections>
        <section className="section story" id="story">
          <div className="wrap storygrid">
            <img alt="Spice Karavan heritage camel logo" loading="lazy" src="assets/logo.png" />
            <div>
              <div className="eyebrow">Our story</div>
              <h2>Rooted in heritage. Made for your table.</h2>
              <p>Spice Karavan celebrates flavour passed through generations and shared across kitchens. Our mission is simple: distinctive blends, straightforward instructions and room to experiment.</p>
              <p>Every blend connects you to practical, free recipes—because great flavour deserves great guidance.</p>
            </div>
          </div>
        </section>
        <section className="section where" id="where">
          <div className="wrap">
            <div className="eyebrow" style={{ color: "#e9b46d" }}>Where to buy</div>
            <h2>Find the Karavan.</h2>
            <p>We're preparing for our first farmers' markets in the Calgary region. Confirmed locations and dates will appear here when announced.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
