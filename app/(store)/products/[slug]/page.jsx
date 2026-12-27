import { notFound } from "next/navigation";
import Link from "next/link";
import { getProducts, getProductBySlug, getProductSlugs } from "@/server/queries/products";
import { formatPrice, kindLabel, shopHref, specLine } from "@/lib/format";
import { shipping, atelier } from "@/data/site";
import { siteUrl } from "@/lib/site";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/product/ProductGallery";
import AddToCart from "@/components/cart/AddToCart";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const image = new URL(product.image, siteUrl).href;
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description: product.description,
      images: [{ url: image, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description,
      images: [image],
    },
  };
}

function specRows(product) {
  const attributes = product.attributes;
  if (product.kind === "PERFUME") {
    return [
      ["Size", attributes.size],
      ["Family", attributes.family],
      ["Top notes", attributes.notes.top.join(", ")],
      ["Heart", attributes.notes.heart.join(", ")],
      ["Base", attributes.notes.base.join(", ")],
    ];
  }

  return [
    ["Case diameter", `${attributes.caseMm} mm`],
    ["Strap", attributes.strap],
    ["Movement", attributes.movement],
    ["Water resistance", attributes.waterResistance],
  ];
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (await getProducts({ kind: product.kind }))
    .filter((item) => item.id !== product.id)
    .slice(0, 4);
  const group = product.kind === "WATCH" ? "Watches" : "Fragrances";
  const imageUrl = new URL(product.image, siteUrl).href;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${siteUrl}/products/${product.slug}#product`,
    name: product.name,
    description: product.description,
    sku: product.slug,
    category: group,
    brand: { "@type": "Brand", name: product.brand },
    image: [imageUrl],
    offers: {
      "@type": "Offer",
      price: Number(product.price).toFixed(2),
      priceCurrency: "USD",
      url: `${siteUrl}/products/${product.slug}`,
      availability: product.stock > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <main id="main" className="wrap py-10 pb-32 md:pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="transition hover:text-ink">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={shopHref({ kind: product.kind })} className="transition hover:text-ink">{group}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="mt-6 grid min-w-0 gap-8 md:grid-cols-2 lg:gap-14">
        <ProductGallery
          src={product.image}
          alt={`${product.name} by ${product.brand}, product photograph`}
          name={product.name}
        />

        <div className="min-w-0 md:pt-4">
          <p className="text-sm font-medium text-pulse">{kindLabel[product.kind]} by {product.brand}</p>
          <h1 className="mt-2 font-display text-5xl leading-[1.02] tracking-tight md:text-6xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-medium tabular-nums">{formatPrice(product.price)}</p>
          <p className="mt-4 max-w-md text-[15px] leading-8 text-muted">{product.description}</p>

          <h2 className="mt-8 font-display text-2xl">Specifications</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line text-sm">
            {specRows(product).map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
                <dt className="text-muted">{label}</dt>
                <dd className="max-w-[65%] text-end font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <p className={`mt-5 text-sm ${product.stock > 0 && product.stock <= 5 ? "font-semibold text-pulse" : "text-muted"}`}>
            {product.stock === 0
              ? "Currently unavailable"
              : product.stock <= 5
                ? `Only ${product.stock} left`
                : "In stock"}
          </p>

          <div className="mt-7 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
            <section className="rounded-xl border border-line/80 bg-white/35 p-4">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink">Delivery</h2>
              <p className="mt-2 text-[14px] font-medium">Complimentary over {formatPrice(shipping.freeOver)}</p>
              <p className="mt-1 text-[13px] leading-6 text-muted">
                {formatPrice(shipping.flat)} standard shipping below the free-shipping threshold.
              </p>
              <Link href="/help/shipping-returns" className="mt-2 inline-flex min-h-11 items-center text-[12px] font-semibold text-pulse underline underline-offset-4">
                Shipping details
              </Link>
            </section>

            <section className="rounded-xl border border-line/80 bg-white/35 p-4">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink">Returns</h2>
              <p className="mt-2 text-[14px] font-medium">30-day returns</p>
              <p className="mt-1 text-[13px] leading-6 text-muted">
                Review the return conditions and eligibility before placing your order.
              </p>
              <Link href="/help/shipping-returns" className="mt-2 inline-flex min-h-11 items-center text-[12px] font-semibold text-pulse underline underline-offset-4">
                Returns policy
              </Link>
            </section>

            {product.kind === "WATCH" && (
              <section className="rounded-xl border border-line/80 bg-white/35 p-4 sm:col-span-2">
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink">Warranty & care</h2>
                <p className="mt-2 text-[13px] leading-6 text-muted">{atelier.points[2].text}</p>
                <Link href="/help/product-care" className="mt-2 inline-flex min-h-11 items-center text-[12px] font-semibold text-pulse underline underline-offset-4">
                  Product care guide
                </Link>
              </section>
            )}
          </div>

          <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper/95 px-4 py-3 shadow-[0_-10px_30px_rgb(27_29_24/0.10)] backdrop-blur-md md:static md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
            <div className="mx-auto max-w-3xl">
              <AddToCart
                className="mt-0 md:mt-8"
                item={{
                  slug: product.slug,
                  name: product.name,
                  price: product.price,
                  image: product.image,
                  spec: specLine(product),
                  stock: product.stock,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-line pt-10 md:mt-20 md:pt-12">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">More {group.toLowerCase()}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      )}
    </main>
  );
}
