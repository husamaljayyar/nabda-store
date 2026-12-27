import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("account action remains icon-only and accessible", async () => {
  const header = await read("components/Header.jsx");
  assert.match(header, /aria-label="Open your Nabda account"/);
  assert.match(header, /<span className="sr-only">Sign in or view your account<\/span>/);
  assert.doesNotMatch(header, /<span className="hidden text-sm lg:inline">Account<\/span>/);
});

test("product cards include a separate quick-add action", async () => {
  const card = await read("components/ProductCard.jsx");
  assert.match(card, /QuickAddButton/);
  assert.match(card, /<article/);
});

test("checkout exposes separate COD and card options and disables repeat submission while pending", async () => {
  const checkout = await read("components/checkout/CheckoutForm.jsx");
  assert.match(checkout, /value="CASH_ON_DELIVERY"/);
  assert.match(checkout, /value="CARD"/);
  assert.match(checkout, /disabled=\{isPending\}/);
  assert.match(checkout, /Continue to \$\{paymentMode/);
});

test("portfolio image sync is guarded and dry-run by default", async () => {
  const script = await read("scripts/sync-portfolio-visual-assets.mjs");
  assert.match(script, /NODE_ENV === "production"/);
  assert.match(script, /DEMO_MODE !== "true"/);
  assert.match(script, /process\.argv\.includes\("--apply"\)/);
  assert.match(script, /No prices, stock or order records were changed/);
});

test("Hero uses a photographic product image and keeps a useful fallback", async () => {
  const hero = await read("components/home/Hero.jsx");
  const images = await read("data/images.js");
  assert.match(hero, /featured\?\.image/);
  assert.match(hero, /images\.products\["monolith-38"\]/);
  assert.match(hero, /<Image[\s\S]*?preload/);
  assert.doesNotMatch(hero, /\/animations\/hero-watch\.svg/);
  assert.match(images, /"monolith-38": "\/images\/products\/monolith-38\.webp"/);
});


test("gift banner restores the original cropped editorial image treatment", async () => {
  const banner = await read("components/home/GiftBanner.jsx");
  assert.match(banner, /object-cover object-center/);
  assert.match(banner, /group-hover:scale-\[1\.025\]/);
  assert.match(banner, /bg-gradient-to-r from-\[#1b1d18\]\/10/);
  assert.doesNotMatch(banner, /object-contain/);
});

test("search stays a standard search field without an AI-like keyboard badge", async () => {
  const search = await read("components/header/SearchBox.jsx");
  assert.match(search, /role=\"search\"/);
  assert.doesNotMatch(search, /Ctrl K|isSearchShortcut|useEffect/);
});

test("form fields use restrained hover and focus states", async () => {
  const css = await read("app/globals.css");
  assert.match(css, /@utility field/);
  assert.match(css, /&:hover:not\(:disabled\):not\(:focus\)/);
  assert.match(css, /box-shadow: 0 0 0 3px rgb\(181 80 47 \/ 0\.085\)/);
  assert.match(css, /@utility field-dark/);
});

test("homepage product sections partition the catalogue without duplicate cards", async () => {
  const { products } = await import("../data/products.js");
  const { partitionHomepageProducts } = await import("../lib/homepage-products.js");
  const sorted = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id - b.id);
  const groups = partitionHomepageProducts(sorted);
  const displayed = [
    ...groups.newArrivals,
    ...groups.fewLeft,
    ...groups.fragranceProducts,
    ...groups.watchProducts,
  ];
  const slugs = displayed.map((product) => product.slug);

  assert.equal(new Set(slugs).size, slugs.length);
  assert.deepEqual(new Set(slugs), new Set(products.map((product) => product.slug)));
  assert.equal(groups.newArrivals.length, 4);
  assert.equal(groups.fewLeft.length, 2);
  assert.equal(groups.fragranceProducts.every((product) => product.kind === "PERFUME"), true);
  assert.equal(groups.watchProducts.every((product) => product.kind === "WATCH"), true);
});

test("homepage removes the middle Gifts under $250 banner", async () => {
  const homepage = await read("app/(store)/page.jsx");
  assert.doesNotMatch(homepage, /GiftBanner/);
  assert.doesNotMatch(homepage, /<ProductTabs/);
});


test("product detail wires the zoomable gallery, product facts and mobile purchase bar", async () => {
  const page = await read("app/(store)/products/[slug]/page.jsx");
  const gallery = await read("components/product/ProductGallery.jsx");
  const addToCart = await read("components/cart/AddToCart.jsx");

  assert.match(page, /<ProductGallery/);
  assert.match(page, /Specifications/);
  assert.match(page, /Delivery/);
  assert.match(page, /Returns/);
  assert.match(page, /atelier\.points\[2\]\.text/);
  assert.match(page, /fixed inset-x-0 bottom-0/);
  assert.match(page, /<AddToCart/);
  assert.match(gallery, /<dialog/);
  assert.match(gallery, /showModal\(\)/);
  assert.match(gallery, /aspect-\[4\/5\]/);
  assert.match(addToCart, /className = "mt-8"/);
  assert.match(addToCart, /className=\{className\}/);
  assert.match(addToCart, /add\(item\.slug, qty\)/);
});
