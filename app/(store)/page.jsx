import { productTabs, lowStock } from "@/data/site";
import { getProducts, getLowStock } from "@/server/queries/products";
import { linkHref } from "@/lib/format";
import ProductCard from "@/components/ProductCard";
import SectionHead from "@/components/SectionHead";
import Hero from "@/components/home/Hero";
import QuickLinks from "@/components/home/QuickLinks";
import ProductTabs from "@/components/home/ProductTabs";
import GiftBanner from "@/components/home/GiftBanner";
import ShopBy from "@/components/home/ShopBy";
import PulseIdea from "@/components/home/PulseIdea";
import Atelier from "@/components/home/Atelier";
import TrustStrip from "@/components/home/TrustStrip";
import JournalPreview from "@/components/home/JournalPreview";

// AR: لا نستخدم هنا أي API ديناميكي (cookies وsearchParams...)، فيبنيها Next مرة واحدة وقت البناء
//     وتُقدَّم كملف ثابت فوراً. عند ربط القاعدة نضيف export const revalidate = 3600 (ISR) لتتجدد كل ساعة.
// EN: No dynamic APIs here (cookies, searchParams...), so Next builds it once at build time and serves
//     it as a static file instantly. When the DB is connected we add export const revalidate = 3600 (ISR).

// AR: الصفحة تجمع الأقسام فقط؛ كل قسم مكوّن مستقل ومحتواه في data/site.js. ترتيبها ترتيب متجر: المنتجات أولاً، ثم قصة العلامة.
// EN: The page only assembles sections; each is its own component with copy in data/site.js. The order is a store's: products first, brand story after.
export default async function HomePage() {
  // AR: Promise.all يجلب كل المجموعات معاً بدل واحدة بعد الأخرى. EN: Promise.all fetches every group at once instead of one after another.
  const [tabLists, fewLeft] = await Promise.all([
    Promise.all(productTabs.tabs.map((t) => getProducts({ ...t.params, limit: 4 }))),
    getLowStock(4),
  ]);
  const tabs = productTabs.tabs.map((t, i) => ({ id: t.id, label: t.label, cta: t.cta, href: linkHref(t.href), products: tabLists[i] }));

  return (
    <main id="main">
      <Hero />
      <QuickLinks />
      <ProductTabs title={productTabs.title} tabs={tabs} />
      <GiftBanner />
      {fewLeft.length > 0 && (
        <section className="wrap py-12 text-ink">
          <SectionHead title={lowStock.title} text={lowStock.text} cta={lowStock.cta} />
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
            {fewLeft.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
      <TrustStrip />
      <ShopBy />
      <JournalPreview />
      <PulseIdea />
      <Atelier />
    </main>
  );
}
