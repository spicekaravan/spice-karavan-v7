import type { Metadata, Viewport } from "next";
import { HomeRecipeSections } from "@/components/home-recipe-sections";
import { MarketHours } from "@/components/market-hours";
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
            <div className="hero-logo">
              <div className="hero-illustration">
                <picture className="block">
                  <source media="(prefers-reduced-motion: reduce)" srcSet="/image.svg" />
                  <img alt="Camel with an ornate red saddle against a golden sun" fetchPriority="high" src="/assets/hero-sunrise.svg" width={1536} height={689} />
                </picture>
                <img alt="" className="hero-breeze" decoding="async" src="/assets/hero-breeze.svg" width={730} height={305} />
              </div>
              <div className="eyebrow hero-welcome">Welcome to Spice Karavan</div>
              <div className="hero-wordmark">
                <img alt="Spice Karavan. Handcrafted, small batch, heritage spice blends." src="/assets/logo.png" width={1536} height={1024} />
              </div>
            </div>
            <div className="hero-copy">
              <h1>A journey in <em>every pinch.</em></h1>
              <p className="muted">Inspired by the rich traditions of spice routes and home kitchens, our handcrafted blends bring heritage flavour to everyday cooking.</p>
              <div className="buttons justify-center">
                <a className="btn" href="#blends">Discover our blends</a>
                <a className="btn alt" href="#recipes">Cook with us →</a>
              </div>
            </div>
          </div>
        </section>
        <HomeRecipeSections>
          <section className="section story" id="story">
            <div className="wrap">
              <div className="section-title">
                <div className="eyebrow">Our story</div>
                <h2>
                  A love for spices<br />
                  A belief in authenticity
                </h2>
              </div>
              <div className="story-copy">
                <p>Spice Karavan grew from a love for home cooking and an appreciation for how the right blend of spices can transform an everyday meal.</p>
                <p>We wanted to create something that stayed true to what spices should be full of flavour, thoughtfully blended and free from unnecessary ingredients. That's why we create our own custom spice blends.</p>
                <p>We also believe that good food is meant to be shared, and so is the knowledge behind it. Our recipes will always be free, giving everyone the opportunity to explore new flavours, experiment in the kitchen and create something of their own.</p>
                <p>For us, it's about keeping good food honest, simple and accessible.</p>
                <div className="story-spices story-spices-left" aria-hidden="true">
                  <img alt="" className="story-spice-cardamom" loading="lazy" src="/assets/story/cardamom.webp" width={340} height={215} />
                  <img alt="" className="story-spice-clove" loading="lazy" src="/assets/story/clove.webp" width={300} height={217} />
                  <img alt="" className="story-spice-open-cardamom" loading="lazy" src="/assets/story/open-cardamom.webp" width={340} height={219} />
                  <img alt="" className="story-spice-cumin" loading="lazy" src="/assets/story/cumin-seed.webp" width={116} height={63} />
                  <img alt="" className="story-spice-coriander" loading="lazy" src="/assets/story/coriander-seed.webp" width={92} height={87} />
                </div>
                <div className="story-spices story-spices-right" aria-hidden="true">
                  <img alt="" className="story-spice-anise" loading="lazy" src="/assets/story/star-anise.webp" width={470} height={450} />
                  <img alt="" className="story-spice-cinnamon" loading="lazy" src="/assets/story/cinnamon.webp" width={470} height={152} />
                  <img alt="" className="story-spice-cumin" loading="lazy" src="/assets/story/cumin-seed.webp" width={116} height={63} />
                  <img alt="" className="story-spice-coriander" loading="lazy" src="/assets/story/coriander-seed.webp" width={92} height={87} />
                  <img alt="" className="story-spice-coriander story-spice-coriander-small" loading="lazy" src="/assets/story/coriander-seed.webp" width={92} height={87} />
                </div>
              </div>
            </div>
          </section>
        </HomeRecipeSections>
        <section className="section where" id="where">
          <div className="wrap">
            <div className="eyebrow">Where to buy</div>
            <h2>Holiday Cheer Market at North Hill Centre</h2>
            <p className="market-date">
              <strong>When</strong>
              <time dateTime="2026-12-19">Saturday, December 19, 2026</time>
            </p>
            <MarketHours />
            <p className="market-venue">
              <strong>Where</strong>
              <span>1632 14 Avenue NW, Calgary, AB T2N 1M7</span>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
