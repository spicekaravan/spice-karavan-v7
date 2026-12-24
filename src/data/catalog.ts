export const tangyChilliLimeName = "Tangy chilli lime";

const standardPouches = [
  { grams: 75, priceCents: 1000 },
  { grams: 100, priceCents: 1200 },
  { grams: 200, priceCents: 2200 },
] as const;

const smallPouches = [
  { grams: 50, priceCents: 1400 },
  { grams: 75, priceCents: 1900 },
] as const;

export const shopBlends = [
  {
    id: "butter",
    name: "Butter Chicken Masala",
    description: "Rich, aromatic flavour for a restaurant-style favourite.",
    image: "/assets/butter-pouch.webp",
    imageAlt: "Spice Karavan Butter Chicken Masala black resealable pouch front mockup",
    pouches: standardPouches,
  },
  {
    id: "tandoori",
    name: "Tandoori BBQ Masala",
    description: "Bold and versatile for grilling, roasting and marinades.",
    image: "/assets/tandoori-pouch.webp",
    imageAlt: "Spice Karavan Tandoori BBQ Masala black resealable pouch front mockup",
    pouches: standardPouches,
  },
  {
    id: "curry",
    name: "Curry Magic Masala",
    description: "Your all-purpose companion for curries and soups.",
    image: "/assets/curry-pouch.webp",
    imageAlt: "Spice Karavan Curry Magic Masala black resealable pouch front mockup",
    pouches: standardPouches,
  },
  {
    id: "chai",
    name: "Royal Chai Masala",
    description: "Warming, fragrant spices for traditional chai.",
    image: "/assets/chai-pouch.webp",
    imageAlt: "Spice Karavan Royal Chai Masala black resealable pouch front mockup",
    pouches: smallPouches,
  },
  {
    id: "chilli",
    name: tangyChilliLimeName,
    description: "A zesty finishing dust for fries, pakora, chicken and more.",
    image: "/assets/tangy-chilli-lime-pouch.webp",
    imageAlt: `Spice Karavan ${tangyChilliLimeName} black resealable pouch front mockup`,
    pouches: standardPouches,
  },
  {
    id: "heritage-golden-milk",
    name: "Heritage Golden Milk",
    description: "Tradtional Turmeric Milk spice blend for Hot & Cold Milk",
    image: "/assets/heritage-golden-milk-pouch.webp",
    imageAlt: "Spice Karavan Heritage Golden Milk black resealable pouch with golden-yellow turmeric blend visible through the window",
    pouches: smallPouches,
  },
  {
    id: "kashmiri-lal-mirch",
    name: "Authentic Kashmiri Lal Mirch",
    description: "Hand roasted & ground.",
    image: "/assets/kashmiri-lal-mirch-pouch.webp",
    imageAlt: "Spice Karavan Authentic Kashmiri Lal Mirch black resealable pouch with hand-roasted ground red chilli visible through the window",
    pouches: standardPouches,
  },
  {
    id: "delhi-garam-masala",
    name: "Delhi Garam Masala",
    description: "A warm, aromatic blend for curries and finishing dishes.",
    image: "/assets/delhi-garam-masala-pouch.webp",
    imageAlt: "Spice Karavan Delhi Garam Masala black resealable pouch front mockup",
    pouches: standardPouches,
  },
  {
    id: "goan-vindaloo-masala",
    name: "Goan Vindaloo Masala",
    description: "Bold, tangy heat for traditional Goan-style curries.",
    image: "/assets/goan-vindaloo-masala-pouch.webp",
    imageAlt: "Spice Karavan Goan Vindaloo Masala black resealable pouch front mockup",
    pouches: standardPouches,
  },
  {
    id: "bombay-mint-seasoning",
    name: "Bombay Mint Seasoning",
    description: "A savoury seasoning with a mellow mint finish.",
    image: "/assets/bombay-mint-seasoning-pouch.webp",
    imageAlt: "Spice Karavan Bombay Mint Seasoning pouch with sandy brown seasoning and muted green mint flecks",
    pouches: standardPouches,
  },
  {
    id: "ifc-indian-fried-chicken",
    name: "IFC - Indian Fried Chicken",
    description: "A savoury spice blend for Indian-style fried chicken.",
    image: "/assets/ifc-indian-fried-chicken-pouch.webp",
    imageAlt: "Spice Karavan IFC Indian Fried Chicken black resealable pouch front mockup",
    pouches: standardPouches,
  },
] as const;

export const blends = shopBlends;

export type BlendId = (typeof blends)[number]["id"];
export type ShopBlend = (typeof shopBlends)[number];
export type ShopBlendId = ShopBlend["id"];
export type PouchWeight = ShopBlend["pouches"][number]["grams"];

export type RecipeListing = {
  slug: string;
  blend: BlendId;
  tag: string;
  title: string;
  description: string;
};

export const recipeListings = [
  {
    slug: "classic-butter-chicken",
    blend: "butter",
    tag: "Signature · Butter Chicken Masala",
    title: "Spice Karavan Tandoori Butter Chicken",
    description: "Charred tandoori chicken in a smooth tomato and cream sauce.",
  },
  {
    slug: "butter-chicken-mac-cheese",
    blend: "butter",
    tag: "Creative · Butter Chicken Masala",
    title: "Butter Chicken Mac & Cheese",
    description: "A creamy pasta twist on a classic.",
  },
  {
    slug: "holiday-butter-turkey",
    blend: "butter",
    tag: "Holiday favourite · Butter Chicken Masala",
    title: "Holiday Butter Turkey",
    description: "A festive butter-masala turkey skillet.",
  },
  {
    slug: "tandoori-oven-chicken",
    blend: "tandoori",
    tag: "Oven friendly · Tandoori BBQ Masala",
    title: "Oven-Roasted Tandoori Chicken",
    description: "Tandoori flavour without a tandoor.",
  },
  {
    slug: "tandoori-root-vegetables",
    blend: "tandoori",
    tag: "Winter kitchen · Tandoori BBQ Masala",
    title: "Tandoori Winter Root Vegetables",
    description: "Caramelized carrots, potatoes and parsnips.",
  },
  {
    slug: "everyday-vegetable-curry",
    blend: "curry",
    tag: "Weeknight · Curry Magic Masala",
    title: "Everyday Vegetable Curry",
    description: "A versatile vegetable curry for everyday cooking.",
  },
  {
    slug: "curried-butternut-squash-soup",
    blend: "curry",
    tag: "Winter favourite · Curry Magic Masala",
    title: "Curried Butternut Squash Soup",
    description: "Velvety roasted squash soup with gentle warming spice.",
  },
  {
    slug: "royal-masala-chai",
    blend: "chai",
    tag: "Classic · Royal Chai Masala",
    title: "Royal Masala Chai",
    description: "A warming spiced cup made in one saucepan.",
  },
  {
    slug: "iced-royal-chai",
    blend: "chai",
    tag: "Creative · Royal Chai Masala",
    title: "Iced Royal Chai",
    description: "A cool, fragrant spiced tea.",
  },
  {
    slug: "chilli-lime-fries",
    blend: "chilli",
    tag: `Finishing spice · ${tangyChilliLimeName}`,
    title: "Chilli Lime Fries",
    description: "Crispy fries tossed in bright, tangy spice.",
  },
  {
    slug: "chilli-lime-pakora",
    blend: "chilli",
    tag: `Finishing spice · ${tangyChilliLimeName}`,
    title: "Chilli Lime Pakora",
    description: "Golden pakora with a zesty finishing dust.",
  },
  {
    slug: "chilli-lime-chicken",
    blend: "chilli",
    tag: `Finishing spice · ${tangyChilliLimeName}`,
    title: "Chilli Lime Chicken",
    description: "Juicy chicken finished with citrusy heat.",
  },
  {
    slug: "hot-golden-milk",
    blend: "heritage-golden-milk",
    tag: "Hot latte · Heritage Golden Milk",
    title: "Hot Golden Milk",
    description: "A gently simmered turmeric milk latte, frothed and served warm.",
  },
  {
    slug: "iced-golden-milk",
    blend: "heritage-golden-milk",
    tag: "Iced latte · Heritage Golden Milk",
    title: "Iced Golden Milk",
    description: "A chilled turmeric milk latte with a frothy finish, poured over ice.",
  },
] as const satisfies readonly RecipeListing[];

const recipeBlendIds = new Set<BlendId>(recipeListings.map(recipe => recipe.blend));
export const recipeBlends = blends.filter(product => recipeBlendIds.has(product.id));

export type RecipeSlug = (typeof recipeListings)[number]["slug"];

export const recipeLinkText = "View full recipe & measurements →";
