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

// AR: اجلب الكتالوج مرة واحدة، ثم وزّعه على الأقسام لتقليل الاستعلامات وتجنّب تكرار المنتجات الجديدة.
// EN: Fetch the catalog once, then derive each homepage collection without repeated database queries.
export default async function HomePage() {
  const [allProducts, lowStockCandidates] = await Promise.all([
    getProducts({ sort: "new" }),
    getLowStock(20),
  ]);

  const newArrivals = allProducts.slice(0, 4);
  const newArrivalSlugs = new Set(newArrivals.map((product) => product.slug));
  const fewLeft = lowStockCandidates
    .filter((product) => !newArrivalSlugs.has(product.slug))
    .slice(0, 3);
  const lowStockSlugs = new Set(fewLeft.map((product) => product.slug));
  const reservedHomepageSlugs = new Set([...newArrivalSlugs, ...lowStockSlugs]);

  const tabs = productTabs.tabs.map((tab) => {
    const matchingProducts = tab.params.kind
      ? allProducts.filter((product) => product.kind === tab.params.kind)
      : allProducts;

    return {
      id: tab.id,
      label: tab.label,
      cta: tab.cta,
      href: linkHref(tab.href),
      products: matchingProducts
        .filter((product) => !lowStockSlugs.has(product.slug))
        .slice(0, 4),
    };
  });

  const fragranceProducts = allProducts
    .filter(
      (product) =>
        product.kind === "PERFUME" &&
        !reservedHomepageSlugs.has(product.slug),
    )
    .slice(0, 4);
  const watchProducts = allProducts
    .filter(
      (product) =>
        product.kind === "WATCH" &&
        !reservedHomepageSlugs.has(product.slug),
    )
    .slice(0, 4);

  return (
    <main id="main" className="homepage-page">
      <Hero />
      <QuickLinks />

      <ProductTabs title={productTabs.title} tabs={tabs} />
      <GiftBanner />

      {fewLeft.length > 0 && (
        <section className="wrap py-12 text-ink">
          <SectionHead title={lowStock.title} text={lowStock.text} cta={lowStock.cta} />
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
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
