import { productTabs, lowStock } from "@/data/site";
import { getProducts, getLowStock } from "@/server/queries/products";
import { linkHref } from "@/lib/format";
import HomeProductCard from "@/components/home/HomeProductCard";
import SectionHead from "@/components/SectionHead";
import Hero from "@/components/home/Hero";
import QuickLinks from "@/components/home/QuickLinks";
import ProductTabs from "@/components/home/ProductTabs";
import GiftBanner from "@/components/home/GiftBanner";
import ShopBy from "@/components/home/ShopBy";
import TrustStrip from "@/components/home/TrustStrip";
import CollectionSection from "@/components/home/CollectionSection";
import SignaturePairing from "@/components/home/SignaturePairing";
import ServiceHighlights from "@/components/home/ServiceHighlights";
import JournalPreview from "@/components/home/JournalPreview";

// AR: وزّع الكتالوج على أقسام الصفحة الرئيسية دون تكرار، مع حصة متوازنة لكل نوع.
// EN: Allocate the catalog across homepage sections without duplicates, keeping each product category balanced.
export default async function HomePage() {
  const [allProducts, lowStockCandidates] = await Promise.all([
    getProducts({ sort: "new" }),
    getLowStock(20),
  ]);

  // Keep two newest products from each category in Featured products.
  const newArrivals = ["PERFUME", "WATCH"].flatMap((kind) =>
    allProducts.filter((product) => product.kind === kind).slice(0, 2),
  );
  const newArrivalSlugs = new Set(newArrivals.map((product) => product.slug));

  // Last few pieces gets one genuinely low-stock product from each category.
  // This avoids consuming almost the entire watch collection with low-stock watches.
  const fewLeft = ["PERFUME", "WATCH"]
    .map((kind) =>
      lowStockCandidates.find(
        (product) =>
          product.kind === kind && !newArrivalSlugs.has(product.slug),
      ),
    )
    .filter(Boolean);
  const lowStockSlugs = new Set(fewLeft.map((product) => product.slug));
  const reservedHomepageSlugs = new Set([...newArrivalSlugs, ...lowStockSlugs]);

  // Tabs only rotate the products reserved for the Featured section.
  // Category tabs therefore never repeat products shown in the collections below.
  const tabs = productTabs.tabs.map((tab) => {
    const matchingProducts = tab.params.kind
      ? newArrivals.filter((product) => product.kind === tab.params.kind)
      : newArrivals;

    return {
      id: tab.id,
      label: tab.label,
      cta: tab.cta,
      href: linkHref(tab.href),
      products: matchingProducts.slice(0, 4),
    };
  });

  const fragranceProducts = allProducts.filter(
    (product) =>
      product.kind === "PERFUME" &&
      !reservedHomepageSlugs.has(product.slug),
  );
  const watchProducts = allProducts.filter(
    (product) =>
      product.kind === "WATCH" &&
      !reservedHomepageSlugs.has(product.slug),
  );

  return (
    <main id="main" className="homepage-page">
      <Hero />
      <QuickLinks />

      <ProductTabs title={productTabs.title} tabs={tabs} />
      <GiftBanner />

      {fewLeft.length > 0 && (
        <section className="wrap py-12 text-ink">
          <SectionHead title={lowStock.title} text={lowStock.text} cta={lowStock.cta} />
          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-2">
            {fewLeft.map((product) => (
              <HomeProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <TrustStrip />
      <ShopBy />

      <CollectionSection
        id="fragrances"
        kind="PERFUME"
        eyebrow="THE FRAGRANCE COLLECTION"
        title="Find your next signature scent."
        description="Explore the fragrance wardrobe, from warm woods and amber to clean musk and soft florals."
        products={fragranceProducts}
      />

      <CollectionSection
        id="watches"
        kind="WATCH"
        eyebrow="THE TIMEPIECE COLLECTION"
        title="Timepieces for every rhythm."
        description="A considered edit of everyday watches, refined dress pieces and automatic movements."
        products={watchProducts}
      />

      <SignaturePairing />
      <ServiceHighlights />
      <JournalPreview />
    </main>
  );
}
