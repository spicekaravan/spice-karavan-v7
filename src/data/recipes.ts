import { tangyChilliLimeName, type RecipeSlug } from "./catalog";

type Ingredient = readonly [amount: number, unit: "g" | "ml", label: string];

export type ScalableRecipe = {
  kind: "scalable";
  eyebrow: string;
  description: string;
  baseQuantity: number;
  quantityName: string;
  ingredients: readonly Ingredient[];
  steps: readonly string[];
};

export type InspirationRecipe = {
  kind: "inspiration";
  description: string;
  ingredients: readonly string[];
  method: string;
};

export const recipeDetails: Record<RecipeSlug, ScalableRecipe | InspirationRecipe> = {
  "classic-butter-chicken": {
    kind: "scalable",
    eyebrow: "Signature · Butter Masala",
    description: "Tender chicken in a creamy tomato sauce.",
    baseQuantity: 500,
    quantityName: "chicken",
    ingredients: [
      [500, "g", "boneless chicken, cubed"],
      [250, "g", "tomato passata"],
      [100, "ml", "cooking cream"],
      [60, "g", "onion, finely chopped"],
      [20, "g", "butter"],
      [15, "g", "Butter Chicken Masala"],
      [10, "g", "ginger-garlic paste"],
      [40, "ml", "water"],
    ],
    steps: [
      "Melt butter in a skillet over medium heat and soften the onion for 5 minutes.",
      "Add ginger-garlic paste and cook for 1 minute. Stir in the masala for 20 seconds.",
      "Add passata and water; simmer 8 minutes.",
      "Add chicken and simmer gently until cooked through (74°C / 165°F at the centre), about 12–16 minutes depending on size.",
      "Stir in cream, warm through for 2 minutes, and taste for salt. Serve with rice.",
    ],
  },
  "butter-chicken-mac-cheese": {
    kind: "scalable",
    eyebrow: "Creative · Butter Masala",
    description: "A creamy pasta twist on a classic.",
    baseQuantity: 250,
    quantityName: "dry pasta",
    ingredients: [
      [250, "g", "dry macaroni"],
      [180, "ml", "milk"],
      [120, "g", "grated cheddar"],
      [20, "g", "butter"],
      [18, "g", "all-purpose flour"],
      [35, "g", "tomato paste"],
      [8, "g", "Butter Chicken Masala"],
    ],
    steps: [
      "Boil pasta in salted water according to package instructions; drain.",
      "Melt butter over medium heat, whisk in flour, and cook 1 minute.",
      "Slowly whisk in milk and simmer until slightly thickened.",
      "Stir in tomato paste and masala; cook 1 minute. Remove from heat and melt in cheese.",
      "Fold through pasta, loosen with a splash of water if needed, and serve hot.",
    ],
  },
  "holiday-butter-turkey": {
    kind: "scalable",
    eyebrow: "Holiday favourite · Butter Masala",
    description: "A festive butter-masala turkey skillet.",
    baseQuantity: 500,
    quantityName: "turkey",
    ingredients: [
      [500, "g", "boneless turkey breast, diced"],
      [260, "g", "tomato passata"],
      [90, "ml", "cream"],
      [70, "g", "onion, chopped"],
      [18, "g", "butter"],
      [16, "g", "Butter Chicken Masala"],
      [10, "g", "ginger-garlic paste"],
      [70, "ml", "water"],
    ],
    steps: [
      "Soften onion in butter over medium heat for 5 minutes.",
      "Add ginger-garlic paste and masala; stir 30 seconds.",
      "Pour in passata and water and simmer 8 minutes.",
      "Add turkey pieces; gently simmer until the thickest pieces reach 74°C / 165°F, roughly 12–18 minutes.",
      "Stir in cream, heat through, and serve with roasted potatoes or rice.",
    ],
  },
  "tandoori-oven-chicken": {
    kind: "scalable",
    eyebrow: "Oven friendly · Tandoori BBQ Masala",
    description: "Tandoori flavour without a tandoor.",
    baseQuantity: 500,
    quantityName: "chicken",
    ingredients: [
      [500, "g", "boneless chicken thighs"],
      [120, "g", "plain yogurt"],
      [20, "ml", "lemon juice"],
      [18, "g", "Tandoori BBQ Masala"],
      [10, "ml", "neutral oil"],
      [8, "g", "ginger-garlic paste"],
    ],
    steps: [
      "Preheat oven to 220°C / 425°F.",
      "Combine yogurt, lemon, masala, oil, and ginger-garlic paste. Coat chicken; refrigerate 30 minutes or up to 12 hours.",
      "Arrange on a lined tray in one layer.",
      "Roast 20–28 minutes until chicken reaches 74°C / 165°F internally.",
      "Rest 5 minutes; finish with lemon and serve.",
    ],
  },
  "tandoori-root-vegetables": {
    kind: "scalable",
    eyebrow: "Winter kitchen · Tandoori BBQ Masala",
    description: "Caramelized carrots, potatoes and parsnips.",
    baseQuantity: 600,
    quantityName: "vegetables",
    ingredients: [
      [250, "g", "potatoes, cubed"],
      [200, "g", "carrots, chopped"],
      [150, "g", "parsnips, chopped"],
      [25, "ml", "olive oil"],
      [13, "g", "Tandoori BBQ Masala"],
      [15, "ml", "lemon juice"],
    ],
    steps: [
      "Heat oven to 220°C / 425°F.",
      "Cut vegetables into similar 2–3 cm pieces.",
      "Toss with oil and masala on a lined tray.",
      "Roast 30–40 minutes, turning once, until browned and tender.",
      "Finish with lemon; taste and adjust salt.",
    ],
  },
  "everyday-vegetable-curry": {
    kind: "scalable",
    eyebrow: "Weeknight · Curry Masala",
    description: "A versatile vegetable curry for everyday cooking.",
    baseQuantity: 500,
    quantityName: "mixed vegetables",
    ingredients: [
      [500, "g", "mixed cauliflower, potatoes and peas"],
      [200, "g", "chopped tomatoes"],
      [100, "g", "onion, chopped"],
      [15, "ml", "oil"],
      [15, "g", "Curry Magic Masala"],
      [10, "g", "ginger-garlic paste"],
      [220, "ml", "water"],
    ],
    steps: [
      "Warm oil and soften onion for 5–7 minutes.",
      "Add ginger-garlic paste and masala; stir 30 seconds.",
      "Add tomatoes and cook 5 minutes until slightly reduced.",
      "Add vegetables and water, cover and simmer 18–25 minutes until tender.",
      "Uncover to thicken, taste for salt, and serve with rice.",
    ],
  },
  "curried-butternut-squash-soup": {
    kind: "scalable",
    eyebrow: "Winter favourite · Curry Masala",
    description: "Velvety roasted squash soup with gentle warming spice.",
    baseQuantity: 700,
    quantityName: "squash",
    ingredients: [
      [700, "g", "peeled butternut squash, cubed"],
      [120, "g", "onion, chopped"],
      [600, "ml", "vegetable stock"],
      [15, "ml", "olive oil"],
      [12, "g", "Curry Magic Masala"],
      [80, "ml", "coconut milk"],
      [8, "g", "garlic, minced"],
    ],
    steps: [
      "Heat oven to 210°C / 410°F. Toss squash with half the oil and roast 25–35 minutes until tender.",
      "In a pot, soften onion in remaining oil for 5 minutes; add garlic and curry masala for 30 seconds.",
      "Add roasted squash and stock. Simmer 10 minutes.",
      "Blend carefully until completely smooth (allow hot soup to cool slightly and vent blender lid).",
      "Stir in coconut milk, warm through, and taste for salt.",
    ],
  },
  "royal-masala-chai": {
    kind: "scalable",
    eyebrow: "Classic · Chai Masala",
    description: "A warming spiced cup made in one saucepan.",
    baseQuantity: 500,
    quantityName: "finished chai",
    ingredients: [
      [300, "ml", "water"],
      [250, "ml", "milk or oat milk"],
      [8, "g", "black tea leaves"],
      [3, "g", "Royal Chai Masala"],
      [12, "g", "sugar, optional"],
    ],
    steps: [
      "Bring water and chai masala to a gentle simmer for 2 minutes.",
      "Add tea leaves and simmer 2 minutes.",
      "Add milk and warm gently for 2–3 minutes; avoid boiling over.",
      "Strain into cups and sweeten to taste.",
    ],
  },
  "iced-royal-chai": {
    kind: "scalable",
    eyebrow: "Creative · Chai Masala",
    description: "A cool, fragrant spiced tea.",
    baseQuantity: 500,
    quantityName: "finished chai",
    ingredients: [
      [300, "ml", "water"],
      [200, "ml", "milk or oat milk"],
      [8, "g", "black tea leaves"],
      [3, "g", "Royal Chai Masala"],
      [12, "g", "sugar, optional"],
      [120, "g", "ice cubes"],
    ],
    steps: [
      "Simmer water and chai masala for 2 minutes.",
      "Add black tea, steep 4 minutes, then strain.",
      "Stir in sugar while warm and chill the tea completely.",
      "Fill glasses with ice, pour in chilled tea, and top with cold milk.",
    ],
  },
  "chilli-lime-fries": {
    kind: "inspiration",
    description: "Quick, flavourful ideas for our zesty finishing masala.",
    ingredients: [
      "500 g frozen or fresh fries",
      `1–2 tsp ${tangyChilliLimeName} (adjust to taste)`,
      "Salt, if needed",
    ],
    method: "Cook fries until crisp following your preferred method. While hot, toss with the masala. Taste and adjust. Serve immediately.",
  },
  "chilli-lime-pakora": {
    kind: "inspiration",
    description: "Quick, flavourful ideas for our zesty finishing masala.",
    ingredients: [
      "400 g freshly cooked pakora",
      `1–2 tsp ${tangyChilliLimeName} (adjust to taste)`,
      "Salt, if needed",
    ],
    method: "Prepare and cook your favourite pakora. Sprinkle the masala over the hot pakora and toss lightly. Serve with chutney.",
  },
  "chilli-lime-chicken": {
    kind: "inspiration",
    description: "Quick, flavourful ideas for our zesty finishing masala.",
    ingredients: [
      "500 g boneless chicken",
      `2 tsp ${tangyChilliLimeName} (adjust to taste)`,
      "Salt, if needed",
    ],
    method: `Cook chicken thoroughly to a safe internal temperature of 74°C (165°F). Sprinkle with ${tangyChilliLimeName} after cooking, toss and serve with fresh lime.`,
  },
};
