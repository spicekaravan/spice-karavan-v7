"use client";

export function PrintRecipeButton({ className }: { className: string }) {
  return (
    <button className={className} onClick={() => window.print()}>
      Print recipe
    </button>
  );
}
