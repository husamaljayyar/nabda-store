import Image from "next/image";
import Link from "next/link";
import { formatPrice, kindLabel, specLine, tagLabel } from "@/lib/format";
import QuickAddButton from "@/components/cart/QuickAddButton";
import ProductBottleBrand from "@/components/product/ProductBottleBrand";

const EDGE_CROP_SLUGS = new Set([
  "citrus-veil",
  "white-musk",
  "oud-sunset",
  "amber-cedar",
  "night-jasmine",
]);

// Homepage-only card: the general product card remains unchanged on shop and detail pages.
export default function HomeProductCard({ product }) {
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const surface = product.kind === "PERFUME" ? "bg-[#e9e1d5]" : "bg-[#e4e2dc]";
  const imagePosition = product.slug === "citrus-veil" ? "center 54%" : "center";
  const needsEdgeCrop = EDGE_CROP_SLUGS.has(product.slug);
  const imageScale = needsEdgeCrop
    ? "scale-[1.08] group-hover/home-product:scale-[1.11]"
    : "group-hover/home-product:scale-[1.035]";

  return (
    <article className="group/home-product min-w-0">
      <div className={"relative isolate overflow-hidden rounded-[1rem] border border-ink/[0.045] " + surface + " shadow-[0_5px_18px_rgb(27_29_24/0.045)]"}>
        <Link
          href={"/products/" + product.slug}
          aria-label={product.name + ", " + formatPrice(product.price) + ". View product details."}
          className="relative block aspect-[4/5] overflow-hidden focus-visible:outline-offset-[-4px]"
        >
          <Image
            src={product.image}
            alt={product.name + " product photograph"}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 24vw, 50vw"
            quality={95}
            style={{ objectPosition: imagePosition }}
            className={"object-cover transition-transform duration-700 ease-out motion-reduce:transition-none " + imageScale}
          />
          <ProductBottleBrand slug={product.slug} />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1b1d18]/[0.12] to-transparent" />
          {product.tag && (
            <span className="absolute start-3 top-3 rounded-full border border-white/60 bg-paper/95 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.13em] text-ink shadow-sm">
              {tagLabel[product.tag] ?? product.tag}
            </span>
          )}
        </Link>
        <div className="absolute bottom-3 end-3 z-10">
          <QuickAddButton item={product} />
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            Nabda <span className="mx-1 text-line">·</span> {kindLabel[product.kind]}
          </p>
          <Link
            href={"/products/" + product.slug}
            className="mt-1 block font-display text-[1.15rem] leading-tight tracking-[-0.01em] transition-colors hover:text-pulse focus-visible:text-pulse"
          >
            {product.name}
          </Link>
        </div>
        <p className="pt-3 text-[14px] font-semibold tabular-nums tracking-tight text-ink">
          {formatPrice(product.price)}
        </p>
        <p className="col-span-2 text-[12px] leading-6 text-muted">
          {specLine(product)}
        </p>
        {isLowStock && (
          <p className="col-span-2 mt-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-pulse">
            Only {product.stock} left
          </p>
        )}
      </div>
    </article>
  );
}
