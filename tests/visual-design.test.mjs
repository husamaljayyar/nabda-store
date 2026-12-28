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


test("matched fragrance photos use AVIF sources without temporary edge crops", async () => {
  const homeCards = await read("components/home/HomeProductCard.jsx");
  const journal = await read("components/home/JournalPreview.jsx");
  const pairing = await read("components/home/SignaturePairing.jsx");
  const registry = await read("data/images.js");
  const css = await read("app/globals.css");

  const assets = [
    "nabda-oud-sunset",
    "nabda-amber-cedar",
    "nabda-white-musk",
    "nabda-night-jasmine",
    "nabda-cedar-studio",
    "nabda-citrus-veil",
  ];

  for (const asset of assets) {
    const image = await readFile(new URL(`../public/images/products/${asset}.avif`, import.meta.url));
    assert.ok(image.length > 6000, `${asset} should contain the full optimized image asset`);
    assert.equal(image.toString("ascii", 4, 12), "ftypavif", `${asset} should be an AVIF file`);
    assert.ok(registry.includes(`/images/products/${asset}.avif`), `${asset} should be registered`);
  }

  assert.match(registry, /journalFragrance: "\/images\/products\/nabda-amber-cedar\.avif"/);
  assert.match(registry, /"oud-sunset": "\/images\/products\/nabda-oud-sunset\.avif"/);
  assert.match(registry, /"tide-chronograph": "\/images\/products\/tide-chronograph\.webp"/);
  assert.match(homeCards, /group-hover\/home-product:scale-\[1\.035\]/);
  assert.match(homeCards, /quality=\{95\}/);
  assert.doesNotMatch(homeCards, /EDGE_CROP_SLUGS|scale-\[1\.08\]|scale-\[1\.11\]/);
  assert.ok(journal.includes('quality={article.slug === "how-a-fragrance-unfolds" ? 95 : 75}'));
  assert.match(journal, /group-hover:scale-\[1\.04\]/);
  assert.doesNotMatch(journal, /scale-\[1\.08\]|group-hover:scale-\[1\.11\]/);
  assert.match(pairing, /images\.products\["oud-sunset"\]/);
  assert.match(pairing, /images\.products\["heritage-automatic"\]/);
  assert.match(pairing, /quality=\{95\}/);
  assert.match(pairing, /sepia\(0\.34\) saturate\(0\.78\) brightness\(1\.04\) contrast\(1\.02\)/);
  assert.match(pairing, /01 \/ Fragrance/);
  assert.match(pairing, /02 \/ Timepiece/);
  assert.match(pairing, /scale-\[1\.04\]/);
  assert.match(pairing, /group-hover\/pairing:scale-\[1\.08\]/);
  assert.match(pairing, /ring-1 ring-inset/);
  assert.doesNotMatch(pairing, /nabdaPairing/);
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


test("homepage maintains a balanced structure without duplicate product grids", async () => {
  const home = await read("app/(store)/page.jsx");
  assert.match(home, /<Hero \/>/);
  assert.match(home, /<ProductTabs/);
  assert.match(home, /<GiftBanner \/>/);
  assert.match(home, /<TrustStrip \/>/);
  assert.match(home, /<ShopBy \/>/);
  assert.match(home, /<SignaturePairing \/>/);
  assert.match(home, /<ServiceHighlights \/>/);
  assert.match(home, /<JournalPreview \/>/);
  assert.match(
    home,
    /<ShopBy \/>[\s\S]*<SignaturePairing \/>[\s\S]*<ServiceHighlights \/>[\s\S]*<JournalPreview \/>/
  );
  assert.doesNotMatch(home, /getLowStock|Last few pieces|<CollectionSection/);
});

test("whole-dollar prices omit decimals while fractional prices retain cents", async () => {
  const format = await read("lib/format.js");
  assert.match(format, /minimumFractionDigits: Number\.isInteger\(value\) \? 0 : 2/);
  assert.match(format, /maximumFractionDigits: 2/);
});

test("homepage product cards show product type and family without repeating the Nabda brand", async () => {
  const card = await read("components/home/HomeProductCard.jsx");
  assert.match(card, /kindLabel\[product\.kind\].*product\.attributes\.(movement|family)/);
  assert.doesNotMatch(card, /Nabda <span/);
  assert.match(card, /filter: "sepia\(0\.12\) saturate\(0\.88\) contrast\(1\.03\)"/);
});
