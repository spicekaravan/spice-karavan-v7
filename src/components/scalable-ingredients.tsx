"use client";

import { useState } from "react";
import type { ScalableRecipe } from "@/data/recipes";
import { PrintRecipeButton } from "./print-recipe-button";

type RecipeUnits = "metric" | "kitchen";

function formatNumber(amount: number) {
  return (Math.round(amount * 10) / 10).toLocaleString("en-CA", { maximumFractionDigits: 1 });
}

function formatAmount(amount: number, unit: "g" | "ml", units: RecipeUnits) {
  if (units === "metric" || unit === "g") {
    return formatNumber(amount) + " " + unit;
  }
  if (amount >= 15) {
    return formatNumber(amount / 15) + " tbsp (~" + formatNumber(amount) + " ml)";
  }
  return formatNumber(amount / 5) + " tsp (~" + formatNumber(amount) + " ml)";
}

type Props = Pick<ScalableRecipe, "baseQuantity" | "quantityName" | "ingredients">;

export function ScalableIngredients({ baseQuantity, quantityName, ingredients }: Props) {
  const [quantity, setQuantity] = useState(baseQuantity);
  const [units, setUnits] = useState<RecipeUnits>("metric");
  const scaled = quantity / baseQuantity;
  const factor = Number.isFinite(scaled) && scaled > 0 ? scaled : 1;

  return (
    <>
      <div className="controls">
        <label>
          {"Quantity of " + quantityName}
          <input
            id="quantity"
            type="number"
            min="1"
            max="10000"
            step="any"
            defaultValue={baseQuantity}
            onInput={event => setQuantity(Number(event.currentTarget.value))}
          />
        </label>
        <label>
          Measurement style
          <select
            id="units"
            value={units}
            onChange={event => setUnits(event.currentTarget.value === "kitchen" ? "kitchen" : "metric")}
          >
            <option value="metric">Grams &amp; millilitres</option>
            <option value="kitchen">Kitchen measures (approx.)</option>
          </select>
        </label>
        <PrintRecipeButton className="btn printbutton" />
      </div>
      <p className="muted" style={{ fontSize: 12 }}>
        {`Base recipe: ${baseQuantity} g ${quantityName}. All ingredients scale proportionally; cooking time may change with batch size.`}
      </p>
      <h2>Ingredients</h2>
      <ul id="ingredients" className="ingredient-list">
        {ingredients.map(([amount, unit, label]) => (
          <li key={label}>
            <strong>{formatAmount(amount * factor, unit, units)}</strong>
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
