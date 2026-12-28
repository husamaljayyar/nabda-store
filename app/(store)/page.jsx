import { productTabs } from "@/data/site";
import { getProducts } from "@/server/queries/products";
import { linkHref } from "@/lib/format";
import Hero from "@/components/home/Hero";
import QuickLinks from "@/components/home/QuickLinks";
import ProductTabs from "@/components/home/ProductTabs";
import GiftBanner from "@/components/home/GiftBanner";
import ShopBy from "@/components/home/ShopBy";
import TrustStrip from "@/components/home/TrustStrip";
import SignaturePairing from "@/components/home/SignaturePairing";
import ServiceHighlights from "@/components/home/ServiceHighlights";
import JournalPreview from "@/components/home/JournalPreview";

// AR: اجلب الكتالوج مرة واحدة، واعرض مجموعة مميزة واحدة دون تكرار شبكات المنتجات.
// EN: Fetch the catalog once and show one featured product grid without repeating collection grids.
export default async function HomePage() {
  const allProducts = await getProducts({ sort: "new" });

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
      <SignaturePairing />
      <ServiceHighlights />
      <JournalPreview />
    </main>
  );
}
