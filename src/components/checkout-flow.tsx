import { useState } from "react";
import {
  deliveryFields, emptyDeliveryAddress, getDeliveryRegions,
  isDeliveryFieldRequired, validateDeliveryAddress, type DeliveryField,
} from "@/data/delivery-address";

export function DeliveryForm() {
  const [address, setAddress] = useState(emptyDeliveryAddress);
  const [status, setStatus] = useState<"idle" | "invalid" | "valid">("idle");
  const { country } = address;
  const regions = getDeliveryRegions(country);
  const validation = validateDeliveryAddress(address);

  function updateField(name: DeliveryField, value: string) {
    setAddress(current => ({ ...current, [name]: value }));
    if (status === "valid") setStatus("idle");
  }

  return (
    <form autoComplete="off" method="post" noValidate onSubmit={event => {
      event.preventDefault();
      const firstInvalid = deliveryFields.find(({ name }) => validation.errors[name]);
      if (firstInvalid) {
        setStatus("invalid");
        const field = event.currentTarget.elements.namedItem(firstInvalid.name);
        if (field instanceof HTMLElement) requestAnimationFrame(() => field.focus());
        return;
      }
      setAddress(validation.address);
      setStatus("valid");
    }}>
      <p className="checkout-note">Use sample delivery details for this preview.</p>
      <div className="checkout-form-fields">
        {deliveryFields.map(({ name, label, maxLength }) => {
          const required = isDeliveryFieldRequired(name, country);
          const options = name === "region" ? regions : undefined;
          const error = status === "invalid" ? validation.errors[name] : undefined;
          const id = `delivery-${name}`;
          const errorId = `${id}-error`;
          const fieldProps = {
            id, name, required, value: address[name],
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? errorId : undefined,
            "aria-labelledby": `${id}-label`,
          };
          const fieldLabel = name === "region" ? "Province or territory"
            : name === "postalCode" ? "Postal code" : label;

          return (
            <div className={name === "streetAddress" || name === "unit" ? "col-span-full" : undefined} key={name}>
              <label htmlFor={id}>
                <span id={`${id}-label`}>{fieldLabel}</span>
                {options ? (
                  <select {...fieldProps} onChange={event => updateField(name, event.currentTarget.value)}>
                    <option value="" disabled>Select {fieldLabel.toLowerCase()}</option>
                    {options.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                  </select>
                ) : (
                  <input
                    {...fieldProps}
                    maxLength={maxLength}
                    readOnly={name === "country"}
                    value={name === "country" ? "Canada" : fieldProps.value}
                    onChange={event => updateField(name, event.currentTarget.value)}
                    placeholder={name === "postalCode" ? "A1A 1A1" : undefined}
                  />
                )}
              </label>
              {error && <p className="checkout-field-error" id={errorId}>{error}</p>}
            </div>
          );
        })}
      </div>
      <button className="btn checkout-continue" type="submit">Check delivery details</button>
      <p className="checkout-note" role="status">
        {status === "valid" ? "Delivery details checked. Online ordering is coming soon." : ""}
      </p>
    </form>
  );
}
