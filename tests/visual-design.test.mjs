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
  assert.match(registry, /nabdaPairing: "\/images\/sections\/nabda-pairing\.webp"/);
  assert.match(homeCards, /group-hover\/home-product:scale-\[1\.035\]/);
  assert.match(homeCards, /quality=\{95\}/);
  assert.doesNotMatch(homeCards, /EDGE_CROP_SLUGS|scale-\[1\.08\]|scale-\[1\.11\]/);
  assert.ok(journal.includes('quality={article.slug === "how-a-fragrance-unfolds" ? 95 : 75}'));
  assert.match(journal, /group-hover:scale-\[1\.04\]/);
  assert.doesNotMatch(journal, /scale-\[1\.08\]|group-hover:scale-\[1\.11\]/);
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

test("homepage collections allocate two low-stock cards per category and four-card collections without duplicates", async () => {
  const home = await read("app/(store)/page.jsx");
  assert.match(home, /\["PERFUME", "WATCH"\]\.flatMap/);
  assert.match(home, /lowStockCandidates\s*\.filter/);
  assert.match(home, /slice\(0, 2\)/);
  assert.match(home, /md:grid-cols-4/);
  assert.match(home, /product\.kind === kind && !newArrivalSlugs\.has\(product\.slug\)/);
  assert.match(home, /!reservedHomepageSlugs\.has\(product\.slug\)/);
  assert.match(home, /const fragranceProducts = allProducts\.filter/);
  assert.match(home, /const watchProducts = allProducts\.filter/);
  assert.doesNotMatch(home, /slice\(0, 4\)\s*;\s*\n\s*const watchProducts/);
});

test("homepage catalog adds complete low-stock and collection inventories with Nabda artwork", async () => {
  const catalog = await read("data/products.js");
  const registry = await read("data/images.js");
  const migration = await read("prisma/migrations/20261228150000_add_two_demo_catalog_products/migration.sql");
  const artwork = await read("prisma/migrations/20261228170000_complete_homepage_catalog_and_nabda_artwork/migration.sql");
  const refresh = await read("prisma/migrations/20261229094500_replace_fragrance_card_photography/migration.sql");
  const queries = await read("server/queries/products.js");
  const brand = await read("components/product/ProductBottleBrand.jsx");
  const homeCards = await read("components/home/HomeProductCard.jsx");
  const productCard = await read("components/ProductCard.jsx");
  const detail = await read("app/(store)/products/[slug]/page.jsx");

  assert.match(catalog, /slug: "saffron-dusk".*kind: "PERFUME"/s);
  assert.match(catalog, /slug: "velvet-saffron".*kind: "PERFUME".*stock: 4/s);
  assert.match(catalog, /slug: "meridian-automatic".*kind: "WATCH"/s);
  assert.match(registry, /"saffron-dusk": "\/images\/products\/nabda-saffron-dusk\.webp"/);
  assert.match(registry, /"velvet-saffron": "\/images\/products\/nabda-velvet-saffron\.webp"/);
  assert.match(registry, /"horizon-auto": "\/images\/products\/horizon-auto\.webp"/);
  assert.match(registry, /"solstice-field": "\/images\/products\/solstice-field\.webp"/);
  assert.match(registry, /"meridian-automatic": "\/images\/products\/nabda-meridian-automatic\.avif"/);
  assert.match(migration, /ON CONFLICT \("slug"\) DO NOTHING/);
  assert.match(artwork, /UPDATE "Product"/);
  assert.match(artwork, /nabda-saffron-dusk\.svg/);
  assert.match(artwork, /'velvet-saffron'/);
  assert.match(artwork, /'meridian-automatic'/);

  assert.match(queries, /"saffron-dusk": images\.products\["saffron-dusk"\]/);
  assert.match(queries, /"velvet-saffron": images\.products\["velvet-saffron"\]/);
  assert.match(queries, /"horizon-auto": images\.products\["horizon-auto"\]/);
  assert.match(queries, /"solstice-field": images\.products\["solstice-field"\]/);
  assert.match(brand, /"saffron-dusk": "left-1\/2 top-\[53%\]"/);
  assert.doesNotMatch(brand, /"velvet-saffron"/);
  assert.match(brand, /NABDA/);
  assert.match(brand, /text-\[10px\]/);
  assert.match(brand, /bg-\[#eee5d6\]\/90/);
  assert.match(homeCards, /product\.slug === "velvet-saffron" \? "center 52%"/);
  assert.match(homeCards, /product\.slug === "saffron-dusk" \? "center 52%"/);
  assert.match(productCard, /product\.slug === "velvet-saffron" \? "center 52%"/);
  assert.match(productCard, /product\.slug === "saffron-dusk" \? "center 52%"/);
  assert.match(detail, /product\.slug === "velvet-saffron" \|\| product\.slug === "saffron-dusk" \? "center 52%"/);
  assert.match(refresh, /UPDATE "Product"/);
  assert.match(refresh, /30455878/);
  assert.match(refresh, /34077013/);
  assert.doesNotMatch(refresh, /"price"|"stock"|"Order"/);

  // Four consistent watch photographs must be local AVIF assets and selected
  // in database-backed production as well as demo mode.
  const watchPhotos = [
    ["meridian-automatic", "nabda-meridian-automatic.avif"],
    ["meridian-steel", "nabda-meridian-steel.avif"],
    ["tide-chronograph", "tide-chronograph.avif"],
    ["classic-dial", "classic-dial.avif"],
  ];
  for (const [slug, filename] of watchPhotos) {
    const asset = await readFile(new URL(`../public/images/products/${filename}`, import.meta.url));
    assert.ok(asset.length > 2500, `${filename} must contain a full optimized photo`);
    assert.equal(asset.toString("ascii", 4, 8), "ftyp", `${filename} must use an AVIF container`);
    assert.equal(asset.toString("ascii", 8, 12), "avif", `${filename} must be AVIF`);
    assert.ok(registry.includes(`"${slug}": "/images/products/${filename}"`), `${slug} must use its local photo`);
    assert.ok(queries.includes(`"${slug}": images.products["${slug}"]`), `${slug} must be overridden in every data mode`);
  }
  assert.ok(registry.includes('watches: "/images/products/tide-chronograph.avif"'));
  assert.ok(registry.includes('journalWatch: "/images/products/classic-dial.avif"'));
  assert.doesNotMatch(registry, /meridian-steel": "https:\/\/images\.pexels\.com/);
});



test("responsive storefront polish preserves full catalogue and improves mobile layouts", async () => {
  const home = await read("app/(store)/page.jsx");
  const hero = await read("components/home/Hero.jsx");
  const homeCard = await read("components/home/HomeProductCard.jsx");
  const productCard = await read("components/ProductCard.jsx");
  const quickLinks = await read("components/home/QuickLinks.jsx");
  const journal = await read("components/home/JournalPreview.jsx");
  const footer = await read("components/Footer.jsx");
  const quickAdd = await read("components/cart/QuickAddButton.jsx");
  const chat = await read("components/chat/ChatWidget.jsx");
  const css = await read("app/globals.css");

  assert.doesNotMatch(home, /GiftBanner/);
  assert.ok(home.includes("const fragranceProducts = allProducts.filter"));
  assert.ok(home.includes("const watchProducts = allProducts.filter"));
  assert.ok(hero.includes("mobileWatchFrame"));
  assert.ok(hero.includes("order-3"));
  assert.ok(hero.includes("min-[390px]:flex-row"));
  assert.doesNotMatch(homeCard + productCard, /ProductBottleBrand/);
  assert.ok(homeCard.includes("kindLabel[product.kind]"));
  assert.ok(homeCard.includes("formatPrice(product.price)"));
  assert.match(quickLinks, /overflow-x-auto/);
  assert.match(quickLinks, /whitespace-nowrap/);
  assert.match(journal, /snap-x snap-mandatory/);
  assert.match(footer, /<details/);
  assert.ok(footer.includes('column.title === "Nabda"'));
  assert.ok(footer.includes('item.label !== "Collections"'));
  assert.match(quickAdd, /size-11/);
  assert.match(quickAdd, /size-9/);
  assert.match(chat, /safe-area-inset-bottom/);
  assert.ok(!css.includes("--nabda-section-space"));
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test("homepage section spacing follows component rhythm and keeps the full page", async () => {
  const css = await read("app/globals.css");
  const hero = await read("components/home/Hero.jsx");
  const tabs = await read("components/home/ProductTabs.jsx");
  const collection = await read("components/home/CollectionSection.jsx");
  const pairing = await read("components/home/SignaturePairing.jsx");
  const services = await read("components/home/ServiceHighlights.jsx");
  const journal = await read("components/home/JournalPreview.jsx");
  const home = await read("app/(store)/page.jsx");

  // Homepage section components own their vertical spacing; global selectors must not compress them.
  assert.ok(!css.includes("#main > section"));
  assert.ok(!css.includes("#main.homepage-page > section"));
  assert.ok(!css.includes("--nabda-section-space"));
  assert.ok(!css.includes("padding-block: var(--nabda-section-space)"));

  assert.ok(hero.includes("pt-4 pb-5 sm:pb-6"));
  assert.ok(hero.includes("w-[168px]"));
  assert.ok(hero.includes("sm:w-[184px]"));
  assert.ok(tabs.includes("py-14 text-ink md:py-[4.5rem]"));
  assert.ok(collection.includes("py-14 md:py-[4.5rem]"));
  assert.ok(pairing.includes("py-16 md:py-20"));
  assert.ok(services.includes("py-16 md:py-[4.5rem]"));
  assert.ok(journal.includes("py-16 md:py-20"));

  // Keep every existing homepage section in its established order.
  const sections = ["<Hero />", "<QuickLinks />", "<ProductTabs", "<TrustStrip />", "<ShopBy />", "<CollectionSection", "<SignaturePairing />", "<ServiceHighlights />", "<JournalPreview />"];
  let previous = -1;
  for (const section of sections) {
    const current = home.indexOf(section, previous + 1);
    assert.ok(current > previous, `${section} should remain in the homepage sequence`);
    previous = current;
  }
});
