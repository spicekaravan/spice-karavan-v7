// Run with a local dev server: node --env-file=.env.local tests/checkout-shipping-sandbox.cjs
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const Stripe = require("stripe");

const key = process.env.STRIPE_SANDBOX_KEY;
assert.match(key ?? "", /^(sk|rk)_test_/, "This test requires a Stripe sandbox key.");
const stripe = new Stripe(key, { timeout: 10_000, maxNetworkRetries: 1 });
const origin = "http://127.0.0.1:3000";
const headers = { origin, "content-type": "application/json" };
const smallCart = { "butter:75": 1 };
const address = (state, postal_code = "T2P 1J9") => ({
  name: "Shipping Test",
  address: { country: "CA", state, city: "Test City", line1: "123 Test Street", line2: "", postal_code },
});
let session;

async function start(cart) {
  const response = await fetch(`${origin}/api/checkout/session/`, {
    method: "POST", headers, body: JSON.stringify({ cart, attempt: randomUUID() }),
  });
  const data = await response.json();
  assert.equal(response.status, 200, data.error);
  assert.match(data.id, /^cs_test_/);
  session = data;
  const initial = await stripe.checkout.sessions.retrieve(data.id);
  assert.equal(initial.livemode, false);
  assert.equal(initial.permissions.update_shipping_details, "server_only");
  assert.equal(initial.shipping_options.length, 0);
  return initial;
}

async function update(cart, shippingDetails, expectedStatus = 204, fields = {}, secret = session.clientSecret) {
  const response = await fetch(`${origin}/api/checkout/session/`, {
    method: "PATCH", headers: { ...headers, authorization: `Bearer ${secret}` },
    body: JSON.stringify({ cart, shippingDetails, attempt: randomUUID(), sessionId: session.id, ...fields }),
  });
  const body = await response.text();
  assert.equal(response.status, expectedStatus, body);
  if (response.status === 204) return stripe.checkout.sessions.retrieve(session.id);
}

function checkRate(result, cents, subtotal, state) {
  assert.equal(result.amount_subtotal, subtotal);
  assert.equal(result.shipping_options.length, 1);
  assert.equal(result.shipping_options[0].shipping_amount, cents);
  assert.equal(result.collected_information.shipping_details.address.state, state);
  assert.equal(result.total_details.amount_shipping, cents);
  assert.equal(result.amount_total, subtotal + cents - result.total_details.amount_discount);
  console.log(`${state}: subtotal ${subtotal}¢, shipping ${cents}¢, total ${result.amount_total}¢`);
}

async function checkDiscounts() {
  let coupon;
  try {
    coupon = await stripe.coupons.create({ name: "Shipping boundary sandbox QA", amount_off: 1000, currency: "cad", duration: "once" });
    assert.equal(coupon.livemode, false);
    const discountSession = await stripe.checkout.sessions.create({
      mode: "payment", ui_mode: "elements", customer_creation: "always",
      integration_identifier: "spice-karavan-sandbox-qvxkgfmp",
      metadata: { checkout_source: "spice-karavan-sandbox-qvxkgfmp", shipping_policy: "canada_province_flat_rate_v1" },
      automatic_tax: { enabled: false }, allowed_payment_method_types: ["card"],
      shipping_address_collection: { allowed_countries: ["CA"] }, permissions: { update_shipping_details: "server_only" },
      discounts: [{ coupon: coupon.id }],
      line_items: [{ quantity: 10, metadata: { cart_line: "butter:75" },
        price_data: { currency: "cad", unit_amount: 1000, product_data: { name: "Butter Chicken Masala · 75 g" } } }],
      return_url: `${origin}/checkout/confirmation/?session_id={CHECKOUT_SESSION_ID}`,
    });
    assert.match(discountSession.id, /^cs_test_/);
    session = { id: discountSession.id, clientSecret: discountSession.client_secret };
    const details = address("ON", "M5V 1A1");
    for (const [quantity, cents] of [[10, 2000], [11, 0], [12, 0], [10, 2000]]) {
      const result = await update({ "butter:75": quantity }, details);
      assert.equal(result.total_details.amount_discount, 1000);
      checkRate(result, cents, quantity * 1000, "ON");
    }
  } finally {
    if (session) await stripe.checkout.sessions.expire(session.id).catch(() => {});
    if (coupon) await stripe.coupons.del(coupon.id).catch(() => {});
    session = undefined;
  }
}

async function main() {
  try {
    const initial = await start(smallCart);
    const unit = initial.amount_subtotal;
    checkRate(await update(smallCart, address("AB")), 1500, unit, "AB");
    for (const [province, postal] of Object.entries({
      BC: "V6B 1A1", MB: "R3C 0V8", NB: "E3B 1B5", NL: "A1C 1A1", NS: "B3J 1A1", NT: "X1A 1A1",
      NU: "X0A 0H0", ON: "M5V 1A1", PE: "C1A 1A1", QC: "H2X 1A1", SK: "S4P 1A1", YT: "Y1A 1A1",
    })) checkRate(await update(smallCart, address(province, postal)), 2000, unit, province);

    // The current catalog's 75 g Butter Chicken Masala is $10 CAD.
    assert.equal(unit, 1000);
    checkRate(await update({ "butter:75": 9 }, address("Alberta")), 1500, 9000, "AB");
    checkRate(await update({ "butter:75": 10 }, address("AB")), 0, 10000, "AB");
    checkRate(await update({ "butter:75": 10 }, address("ON", "M5V 1A1")), 0, 10000, "ON");
    checkRate(await update({ "butter:75": 11 }, null), 0, 11000, "ON");
    checkRate(await update({ "butter:75": 9 }, null), 2000, 9000, "ON");
    checkRate(await update(smallCart, address("AB")), 1500, unit, "AB");

    await update(smallCart, { ...address("AB"), address: { ...address("AB").address, country: "US" } }, 400);
    await update(smallCart, address("XX"), 400);
    await update(smallCart, address("AB", "invalid"), 400);
    await update(smallCart, address("AB"), 403, {}, "invalid-client-secret");
    checkRate(await update(smallCart, address("ON", "M5V 1A1"), 204, {
      shippingCents: 0, discountCents: unit, pickup: true,
    }), 2000, unit, "ON");
    await stripe.checkout.sessions.expire(session.id);
    session = undefined;
    await checkDiscounts();
    console.log("All sandbox shipping and checkout-update scenarios passed.");
  } finally {
    if (session) await stripe.checkout.sessions.expire(session.id).catch(() => {});
  }
}

main().catch(error => { console.error(`${error.name}: ${error.message}`); process.exitCode = 1; });
