const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const ts = require("typescript");

// Load the TypeScript shipping rules on the project's supported Node 20 runtime.
function loadSource(filename, resolveImport = require) {
  const source = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  new Function("require", "module", "exports", outputText)(resolveImport, module, module.exports);
  return module.exports;
}

const shipping = loadSource("src/data/checkout-shipping.ts");
const { checkoutShipping, getCanadianProvince, getDiscountedSubtotal, getShippingCents, validateShippingDetails } = shipping;
const { hasCorrectPaidShipping } = loadSource("src/lib/stripe-shipping.ts", (specifier) => {
  if (specifier === "server-only") return {};
  if (specifier === "@/data/checkout-shipping") return shipping;
  return require(specifier);
});

const otherProvinces = ["BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"];

test("every Canadian province and territory gets the correct flat rate at any positive subtotal", () => {
  assert.equal(getShippingCents(1, 0, "AB"), 1500);
  assert.equal(getShippingCents(9999, 0, "AB"), 1500);
  for (const province of otherProvinces) {
    assert.equal(getCanadianProvince(province), province);
    assert.equal(getShippingCents(1, 0, province), 2000);
    assert.equal(getShippingCents(9999, 0, province), 2000);
  }
  assert.equal(getCanadianProvince("Alberta"), "AB");
  assert.equal(getCanadianProvince("Ontario"), "ON");
  assert.equal(getCanadianProvince("XX"), null);
  assert.equal(getShippingCents(9999, 0, null), null);
});

test("free shipping uses the exact after-discount merchandise threshold", () => {
  for (const province of ["AB", ...otherProvinces]) {
    const flatRate = province === "AB" ? 1500 : 2000;
    assert.equal(getShippingCents(10000, 0, province), 0);
    assert.equal(getShippingCents(10001, 1, province), 0);
    assert.equal(getShippingCents(12000, 2000, province), 0);
    assert.equal(getShippingCents(12000, 2001, province), flatRate);
    assert.equal(getShippingCents(10000, 1, province), flatRate);
    assert.equal(getShippingCents(9500, 0, province), flatRate);
  }
  assert.equal(getShippingCents(10000, 0, null), 0);
  assert.equal(getDiscountedSubtotal(500, 1000), 0);
});

const address = (state, country = "CA", postal_code = "t2p1j9") => ({
  name: "Shipping Test", address: { state, country, postal_code, city: "Test City", line1: "123 Test Street", line2: "" },
});

test("delivery validation excludes non-Canadian and incomplete or invalid addresses", () => {
  const valid = validateShippingDetails(address("Alberta"));
  assert.equal(valid.address.state, "AB");
  assert.equal(valid.address.postal_code, "T2P 1J9");
  assert.equal(validateShippingDetails(address("AB", "US")), null);
  assert.equal(validateShippingDetails(address("XX")), null);
  assert.equal(validateShippingDetails(address("AB", "CA", "invalid")), null);
  assert.equal(validateShippingDetails({ ...address("AB"), name: "" }), null);
  assert.equal(validateShippingDetails(null), null);
});

test("paid order verification flags a rate or province mismatch and preserves historical receipts", () => {
  const order = (state, subtotal, discount, fee) => ({
    metadata: { shipping_policy: checkoutShipping.policy },
    permissions: { update_shipping_details: "server_only" },
    collected_information: { shipping_details: address(state) },
    amount_subtotal: subtotal,
    total_details: { amount_shipping: fee, amount_discount: discount, amount_tax: 0 },
    shipping_cost: { amount_subtotal: fee },
    shipping_options: [{ shipping_amount: fee }],
  });
  assert.equal(hasCorrectPaidShipping(order("AB", 9999, 0, 1500)), true);
  assert.equal(hasCorrectPaidShipping(order("BC", 9999, 0, 2000)), true);
  assert.equal(hasCorrectPaidShipping(order("ON", 12000, 2000, 0)), true);
  assert.equal(hasCorrectPaidShipping(order("ON", 12000, 2001, 0)), false);
  assert.equal(hasCorrectPaidShipping(order("ON", 9999, 0, 1500)), false);
  assert.equal(hasCorrectPaidShipping(order("XX", 9999, 0, 2000)), false);
  assert.equal(hasCorrectPaidShipping({ ...order("ON", 9999, 0, 0), metadata: {} }), true);
});

test("existing small mailer and multi-pouch packing estimates are retained", () => {
  assert.equal(shipping.getPackingMetadata([{ grams: 100, quantity: 1 }]).estimated_parcel_g, "150");
  assert.equal(shipping.getPackingMetadata([{ grams: 75, quantity: 2 }]).packing, "Weigh and measure sealed parcel");
});
