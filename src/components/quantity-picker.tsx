export function QuantityPicker({ name, quantity, disabled = false, onChange }: {
  name: string;
  quantity: number;
  disabled?: boolean;
  onChange: (quantity: number) => void;
}) {
  return (
    <div className="shop-quantity" role="group" aria-label={`Quantity for ${name}`}>
      <button type="button" disabled={disabled || quantity <= 1} onClick={() => onChange(quantity - 1)} aria-label={`Decrease quantity for ${name}`}>
        −
      </button>
      <output aria-label={`Quantity for ${name}`}>{quantity}</output>
      <button type="button" disabled={disabled || quantity >= Number.MAX_SAFE_INTEGER} onClick={() => onChange(quantity + 1)} aria-label={`Increase quantity for ${name}`}>
        +
      </button>
    </div>
  );
}
