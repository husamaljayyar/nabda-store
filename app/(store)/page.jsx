import { productTabs } from "@/data/site";
import { getProducts } from "@/server/queries/products";
import { linkHref, shopHref } from "@/lib/format";
import HomeProductCard from "@/components/home/HomeProductCard";
import Hero from "@/components/home/Hero";
import QuickLinks from "@/components/home/QuickLinks";
import ProductTabs from "@/components/home/ProductTabs";
import GiftBanner from "@/components/home/GiftBanner";
import ShopBy from "@/components/home/ShopBy";
import TrustStrip from "@/components/home/TrustStrip";
import JournalPreview from "@/components/home/JournalPreview";

// AR: اجلب الكتالوج مرة واحدة، ثم وزّعه على الأقسام لتقليل الاستعلامات وتجنّب تكرار المنتجات الجديدة.
// EN: Fetch the catalog once, then derive each homepage collection without repeated database queries.
export default async function HomePage() {
  const allProducts = await getProducts({ sort: "new" });

  const newArrivals = allProducts.slice(0, 4);
  const tabs = productTabs.tabs.map((tab) => {
    const matchingProducts = tab.params.kind
      ? allProducts.filter((product) => product.kind === tab.params.kind)
      : allProducts;

    return {
      id: tab.id,
      label: tab.label,
      cta: tab.cta,
      href: linkHref(tab.href),
      products: matchingProducts.slice(0, 4),
    };
  });

  return (
    <main id="main">
      <Hero />
      <QuickLinks />

      <ProductTabs title={productTabs.title} tabs={tabs} />
      <GiftBanner />

      <TrustStrip />
      <ShopBy />

      <JournalPreview />
    </main>
  );
}
