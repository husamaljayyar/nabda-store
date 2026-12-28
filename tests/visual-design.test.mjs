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

test("animated Hero component and clock SVG remain untouched", async () => {
  const hero = await read("components/home/Hero.jsx");
  const svg = await read("public/animations/hero-watch.svg");
  assert.match(hero, /hero-watch\.svg/);
  assert.match(svg, /animation/i);
  assert.match(svg, /prefers-reduced-motion/);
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


test("marked photography crops soft side edges without a blur filter", async () => {
  const homeCards = await read("components/home/HomeProductCard.jsx");
  const journal = await read("components/home/JournalPreview.jsx");
  const pairing = await read("components/home/SignaturePairing.jsx");
  const css = await read("app/globals.css");

  assert.match(homeCards, /EDGE_CROP_SLUGS/);
  assert.match(homeCards, /scale-\[1\.08\]/);
  assert.match(homeCards, /group-hover\/home-product:scale-\[1\.11\]/);
  assert.match(homeCards, /quality=\{95\}/);
  assert.ok(journal.includes('quality={article.slug === "how-a-fragrance-unfolds" ? 95 : 75}'));
  assert.match(journal, /scale-\[1\.08\]/);
  assert.match(journal, /group-hover:scale-\[1\.11\]/);
  assert.match(pairing, /quality=\{95\}/);
  assert.match(pairing, /scale-\[1\.06\]/);
  assert.match(pairing, /group-hover\/pairing:scale-\[1\.09\]/);
  assert.match(pairing, /ring-1 ring-inset/);
  assert.doesNotMatch(css + homeCards + journal + pairing, /photo-clear|filter:\s*blur/);
});


test("database deployment uses the correct direct URL and prepares empty Preview catalogs safely", async () => {
  const packageJson = JSON.parse(await read("package.json"));
  const prismaConfig = await read("prisma.config.mjs");
  const deployScript = await read("scripts/deploy-database.mjs");

  assert.equal(packageJson.scripts.build, "npm run test:visual-polish && node scripts/deploy-database.mjs && next build");
  assert.equal(packageJson.scripts["test:visual-polish"], "node scripts/test-visual-polish.mjs");
  assert.match(
    prismaConfig,
    /process\.env\.DIRECT_URL \|\| process\.env\.PRISMA_DATABASE_URL \|\| process\.env\.DATABASE_URL/
  );
  assert.match(prismaConfig, /PRISMA_MIGRATIONS_PATH/);
  assert.match(deployScript, /VERCEL_ENV === "preview"/);
  assert.match(deployScript, /firstCatalogMigration/);
  assert.match(deployScript, /db:seed/);
  assert.ok(deployScript.includes('["migrate", "resolve", "--rolled-back", databaseClientMigration]'));
});

test("Prisma client can use the Vercel pooled database URL when DATABASE_URL is not set", async () => {
  const client = await read("server/prisma-client.js");
  assert.match(client, /process\.env\.DATABASE_URL \|\| process\.env\.DATABASE_URL_POOLED/);
});
