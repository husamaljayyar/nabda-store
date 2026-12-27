import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("mobile interaction targets meet the 44 CSS pixel minimum", async () => {
  const css = await read("app/globals.css");
  const quantity = await read("components/cart/QtyStepper.jsx");
  const menu = await read("components/header/MobileMenu.jsx");
  const quickAdd = await read("components/cart/QuickAddButton.jsx");

  assert.match(css, /min-height: 44px/);
  assert.match(quantity, /size-11/);
  assert.match(menu, /size-11/);
  assert.match(menu, /min-h-11/);
  assert.match(quickAdd, /size-11/);
});

test("product imagery keeps its portrait crop across catalogue touchpoints", async () => {
  const homeCard = await read("components/home/HomeProductCard.jsx");
  const productCard = await read("components/ProductCard.jsx");
  const detail = await read("app/(store)/products/[slug]/page.jsx");
  const cart = await read("components/cart/CartView.jsx");
  const checkout = await read("components/checkout/CheckoutForm.jsx");
  const search = await read("components/header/SearchBox.jsx");
  const admin = await read("app/(admin)/admin/products/page.jsx");

  assert.match(homeCard, /aspect-\[4\/5\]/);
  assert.match(productCard, /aspect-\[4\/5\]/);
  assert.match(detail, /aspect-\[4\/5\]/);
  assert.match(cart, /aspect-\[4\/5\]/);
  assert.match(checkout, /aspect-\[4\/5\]/);
  assert.match(search, /aspect-\[4\/5\]/);
  assert.match(admin, /aspect-\[4\/5\]/);
});

test("narrow layouts keep wide admin data inside scroll containers", async () => {
  const table = await read("components/admin/Table.jsx");
  const customers = await read("app/(admin)/admin/customers/page.jsx");
  const audit = await read("app/(admin)/admin/role-audit/page.jsx");
  const orders = await read("app/(admin)/admin/orders/page.jsx");

  assert.match(table, /overflow-x-auto[\s\S]*min-w-\[720px\]/);
  assert.match(customers, /overflow-x-auto/);
  assert.match(audit, /overflow-x-auto/);
  assert.match(orders, /<Table/);
});
