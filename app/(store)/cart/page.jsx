import { getNewArrivals } from "@/server/queries/products";
import CartView from "@/components/cart/CartView";
import ProductCard from "@/components/ProductCard";

export const metadata = { title: "Cart" };

// AR: الصفحة على السيرفر تجلب اقتراحات المنتجات، وCartView (عميل) يقرأ السلة من المتصفح.
// EN: The server page fetches the suggestions; CartView (client) reads the cart from the browser.
export default async function CartPage() {
  const picks = await getNewArrivals(4);
  return (
    <main id="main" className="wrap py-12">
      <CartView />
      <h2 className="mt-16 font-display text-2xl">Just arrived</h2>
      <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
        {picks.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </main>
  );
}
