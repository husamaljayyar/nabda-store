import Link from "next/link";
import { getNewArrivals } from "@/server/queries/products";
import ProductCard from "@/components/ProductCard";
import StoreShell from "@/components/StoreShell";

export const metadata = { title: "Page not found" };

// AR: StoreShell هنا لأن 404 الجذر لا يمرّ عبر (store)/layout. صفحة 404 بهوية الموقع: تشرح ما حدث وتعطي المستخدم طريقاً للمتابعة بدل صفحة فارغة.
// EN: A branded 404: explains what happened and gives the visitor a way forward instead of a dead end.
export default async function NotFound() {
  const picks = await getNewArrivals(4);
  return (
    <StoreShell>
    <main id="main" className="wrap py-20">
      <img src="/animations/flatline.svg" alt="" width="260" height="35" className="h-9 w-64" />
      <h1 className="mt-6 font-display text-5xl tracking-tight">This page has flatlined.</h1>
      <p className="mt-3 max-w-md text-muted">The link may be old or mistyped. Search from the top of the page, or start with what just arrived.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn btn-dark">Back to home</Link>
        <Link href="/shop" className="btn btn-line">Shop all</Link>
      </div>
      <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
        {picks.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </main>
    </StoreShell>
  );
}
