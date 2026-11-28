const deliveryFields = [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["streetAddress", "Street address"],
  ["unit", "Apartment or unit (optional)"],
  ["city", "City"],
  ["region", "Province or state"],
  ["postalCode", "Postal or ZIP code"],
  ["country", "Country"],
] as const;

export function DeliveryForm({ onNext }: { onNext: () => void }) {
  return (
    <form autoComplete="off" onSubmit={event => {
      event.preventDefault();
      onNext();
    }}>
      <div className="checkout-form-fields">
        {deliveryFields.map(([name, label]) => {
          const optional = name === "unit";

          return (
            <label className={name === "streetAddress" || optional ? "col-span-full" : undefined} key={name}>
              {label}
              <input
                name={name}
                defaultValue={name === "country" ? "Canada" : undefined}
                maxLength={120}
                pattern={optional ? undefined : ".*\\S.*"}
                required={!optional}
              />
            </label>
          );
        })}
      </div>
      <button className="btn checkout-continue" type="submit">Continue to payment</button>
    </form>
  );
}

export function PaymentForm({ total, onPay }: { total: string; onPay: () => void }) {
  return (
    <form autoComplete="off" onSubmit={event => {
      event.preventDefault();
      onPay();
    }}>
      <div className="checkout-form-fields">
        <label className="col-span-full">
          Card number
          <input
            inputMode="numeric"
            maxLength={19}
            name="cardNumber"
            pattern="4242 ?4242 ?4242 ?4242"
            placeholder="4242 4242 4242 4242"
            title="Enter 4242 4242 4242 4242 for this demo"
            required
          />
        </label>
        <label>
          Expiry date
          <input inputMode="numeric" maxLength={5} name="expiry" pattern="(0[1-9]|1[0-2])/?[0-9]{2}" placeholder="MM/YY" required />
        </label>
        <label>
          Security code
          <input inputMode="numeric" maxLength={3} name="cvv" pattern="[0-9]{3}" placeholder="123" required />
        </label>
      </div>
      <button className="btn checkout-continue" type="submit">Pay {total} CAD (demo)</button>
    </form>
  );
}
