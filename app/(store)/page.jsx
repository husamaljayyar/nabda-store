import { lowStock } from "@/data/site";
import { getProducts } from "@/server/queries/products";
import { shopHref } from "@/lib/format";
import HomeProductCard from "@/components/home/HomeProductCard";
import SectionHead from "@/components/SectionHead";
import Hero from "@/components/home/Hero";
import QuickLinks from "@/components/home/QuickLinks";
import ShopBy from "@/components/home/ShopBy";
import TrustStrip from "@/components/home/TrustStrip";
import CollectionSection from "@/components/home/CollectionSection";
import SignaturePairing from "@/components/home/SignaturePairing";
import ServiceHighlights from "@/components/home/ServiceHighlights";
import JournalPreview from "@/components/home/JournalPreview";
import { partitionHomepageProducts } from "@/lib/homepage-products";

export default async function HomePage() {
  const allProducts = await getProducts({ sort: "new" });
  const { newArrivals, fewLeft, fragranceProducts, watchProducts } =
    partitionHomepageProducts(allProducts);

  return (
    <main id="main">
      <Hero />
      <QuickLinks />

      <section className="wrap py-14 text-ink md:py-[4.5rem]">
        <SectionHead
          title="Featured products"
          text="A focused selection from the latest Nabda collection."
          cta={{ label: "Shop newest first", href: shopHref({ sort: "new" }) }}
        />
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:mt-9 md:grid-cols-4 md:gap-x-6 md:gap-y-10">
          {newArrivals.map((product) => (
            <HomeProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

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
