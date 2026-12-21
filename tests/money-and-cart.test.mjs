import test from "node:test";
import assert from "node:assert/strict";
import { cartTotals } from "../lib/cart.js";
import { formatPrice } from "../lib/format.js";
import { PRODUCT_PRICE_RANGES, isProductPriceInRange } from "../lib/product-pricing.js";
import { products } from "../data/products.js";
import { normalizePaymentMethod } from "../lib/payment-method.js";

// AR: اختبارات صغيرة تمنع رجوع خطأ تخزين/عرض الأسعار بالسنت بدلاً من الدولار.
// EN: Focused regression tests prevent prices from silently reverting to cents instead of USD.
test("formatPrice formats a USD amount with exactly two decimals", () => {
  assert.equal(formatPrice(185), "$185.00");
  assert.equal(formatPrice(12.5), "$12.50");
});

test("cart totals use USD values and apply flat shipping below the free threshold", () => {
  const totals = cartTotals([{ price: 185, qty: 1 }]);
  assert.deepEqual(totals, {
    count: 1,
    subtotal: 185,
    shipping: 12,
    total: 197,
    free: false,
    remaining: 65,
  });
});

test("cart totals unlock free shipping at 250 USD", () => {
  const totals = cartTotals([{ price: 125, qty: 2 }]);
  assert.equal(totals.subtotal, 250);
  assert.equal(totals.shipping, 0);
  assert.equal(totals.total, 250);
  assert.equal(totals.free, true);
  assert.equal(totals.remaining, 0);
});

test("cart totals avoid fractional-cent drift", () => {
  const totals = cartTotals([
    { price: 19.99, qty: 3 },
    { price: 0.1, qty: 1 },
  ]);
  assert.equal(totals.subtotal, 60.07);
  assert.equal(totals.total, 72.07);
});


test("portfolio catalog contains plausible category-specific USD prices", () => {
  for (const product of products) {
    assert.equal(isProductPriceInRange(product.kind, product.price), true, `${product.slug} price is outside its category range`);
  }
  assert.equal(PRODUCT_PRICE_RANGES.PERFUME.min, 15);
  assert.equal(PRODUCT_PRICE_RANGES.WATCH.min, 50);
});

test("product price guardrails reject cents-as-dollars and implausible values", () => {
  assert.equal(isProductPriceInRange("PERFUME", 7900), false);
  assert.equal(isProductPriceInRange("WATCH", 39900), false);
  assert.equal(isProductPriceInRange("PERFUME", 79), true);
  assert.equal(isProductPriceInRange("WATCH", 399), true);
});


test("checkout accepts cash on delivery and Authorize.Net card payments only", () => {
  assert.equal(normalizePaymentMethod(undefined), null);
  assert.equal(normalizePaymentMethod(null), null);
  assert.equal(normalizePaymentMethod(""), null);
  assert.equal(normalizePaymentMethod("CARD"), "CARD");
  assert.equal(normalizePaymentMethod("CASH_ON_DELIVERY"), "CASH_ON_DELIVERY");
  assert.equal(normalizePaymentMethod("WIRE_TRANSFER"), null);
});

