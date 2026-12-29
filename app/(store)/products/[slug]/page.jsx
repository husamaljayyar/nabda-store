import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProducts, getProductBySlug, getProductSlugs } from "@/server/queries/products";
import { formatPrice, kindLabel, shopHref, specLine } from "@/lib/format";
import { trust } from "@/data/site";
import { siteUrl } from "@/lib/site";
import ProductCard from "@/components/ProductCard";
import AddToCart from "@/components/cart/AddToCart";
import ProductBottleBrand from "@/components/product/ProductBottleBrand";

// AR: تُنفَّذ وقت البناء وتعيد قائمة الروابط التي يجب توليدها مسبقاً (صفحة لكل منتج).
// EN: Runs at build time and returns the list of paths to pre-generate (one page per product).
export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

// AR: تبني عنوان الصفحة ووصفها من بيانات المنتج نفسه (SEO). params هنا Promise في Next 15.
// EN: Builds the page title/description from the product itself (SEO). params is a Promise in Next 15.
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product ? { title: product.name, description: product.description } : {};
}

// AR: دالة عادية تحوّل خصائص المنتج (JSON) إلى صفوف عرض بحسب نوعه.
// EN: Plain helper turning the product's JSON attributes into display rows by kind.
function specRows(p) {
  const a = p.attributes;
  if (p.kind === "PERFUME") {
    return [["Size", a.size], ["Family", a.family], ["Top notes", a.notes.top.join(", ")],
      ["Heart", a.notes.heart.join(", ")], ["Base", a.notes.base.join(", ")]];
  }
  return [["Case diameter", `${a.caseMm} mm`], ["Strap", a.strap], ["Movement", a.movement], ["Water resistance", a.waterResistance]];
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  // AR: notFound() توقف التنفيذ وتعرض صفحة 404 الخاصة بـ Next.
  // EN: notFound() stops execution and renders Next's 404 page.
  if (!product) notFound();

  const related = (await getProducts({ kind: product.kind })).filter((p) => p.id !== product.id).slice(0, 4);
  const group = product.kind === "WATCH" ? "Watches" : "Fragrances";

  // AR: بيانات منظمة (JSON-LD) ليفهم Google المنتج وسعره وتوفّره. نستبدل "<" حتى لا يُغلق النص وسم السكربت.
  // EN: Structured data (JSON-LD) so Google understands the product, its price and availability. We escape "<" so the text can't close the script tag.
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description,
    brand: { "@type": "Brand", name: product.brand }, image: new URL(product.image, siteUrl).href,
    offers: { "@type": "Offer", price: Number(product.price).toFixed(2), priceCurrency: "USD", url: `${siteUrl}/products/${product.slug}`,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };

  return (
    <main id="main" className="wrap py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="transition hover:text-ink">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={shopHref({ kind: product.kind })} className="transition hover:text-ink">{group}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
        <div className="grain relative aspect-[3/4] overflow-hidden rounded-md bg-sand">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            style={{ objectPosition: product.slug === "velvet-saffron" || product.slug === "saffron-dusk" ? "center 52%" : "center" }}
            className="object-cover"
          />
          <ProductBottleBrand slug={product.slug} />
        </div>

        <div className="md:pt-4">
          <p className="text-sm text-pulse">{kindLabel[product.kind]} by {product.brand}</p>
          <h1 className="mt-2 font-display text-5xl tracking-tight md:text-6xl">{product.name}</h1>
          <p className="mt-4 text-2xl">{formatPrice(product.price)}</p>
          <p className="mt-4 max-w-md leading-8 text-muted">{product.description}</p>

          <dl className="mt-8 divide-y divide-line border-y border-line text-sm">
            {specRows(product).map(([label, value]) => (
              <div key={label} className="flex justify-between py-3">
                <dt className="text-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <p className={`mt-6 text-sm ${product.stock > 0 && product.stock <= 5 ? "font-medium text-pulse" : "text-muted"}`}>
            {product.stock === 0 ? "Currently unavailable" : product.stock <= 5 ? `Only ${product.stock} left` : `In stock (${product.stock})`}
          </p>

          {/* AR: نسخة صغيرة قابلة للتحويل إلى JSON من المنتج للعميل. EN: A small JSON-safe copy of the product for the client. */}
          <AddToCart item={{ slug: product.slug, name: product.name, price: product.price, image: product.image, spec: specLine(product), stock: product.stock }} />

          <ul className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-6 text-sm">
            {trust.slice(0, 2).map((t) => (
              <li key={t.title}><p className="font-medium">{t.title}</p><p className="mt-0.5 text-muted">{t.text}</p></li>
            ))}
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-line pt-12">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">More {group.toLowerCase()}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </main>
  );
}
