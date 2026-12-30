import Image from "next/image";
import Link from "next/link";
import { formatPrice, kindLabel, specLine, tagLabel } from "@/lib/format";
import QuickAddButton from "@/components/cart/QuickAddButton";

// Homepage-only card: the general product card remains unchanged on shop and detail pages.
export default function HomeProductCard({ product }) {
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const surface = product.kind === "PERFUME" ? "bg-[#e9e1d5]" : "bg-[#e4e2dc]";

  return (
    <article className="home-product-card group/home-product min-w-0">
      <div className={"home-product-card__media relative isolate overflow-hidden rounded-[1rem] border border-ink/[0.045] " + surface + " shadow-[0_5px_18px_rgb(27_29_24/0.045)]"}>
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
            style={{
              objectPosition:
                product.slug === "velvet-saffron" ? "center 52%" :
                product.slug === "saffron-dusk" ? "center 52%" : "center",
            }}
            className="object-cover object-center transition-transform duration-700 ease-out group-hover/home-product:scale-[1.035] motion-reduce:transition-none"
          />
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

      <div className="home-product-card__details mt-3 grid min-w-0 gap-y-0.5">
        <p className="home-product-card__kind whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
          {kindLabel[product.kind]}
        </p>
        <Link
          href={"/products/" + product.slug}
          className="home-product-card__name block font-display text-[1.15rem] leading-tight tracking-[-0.01em] transition-colors hover:text-pulse focus-visible:text-pulse"
        >
          {product.name}
        </Link>
        <p className="home-product-card__description line-clamp-2 min-h-[2.3rem] text-[12px] leading-[1.45] text-muted">
          {product.description}
        </p>
        <p className="home-product-card__price text-[14px] font-semibold tabular-nums tracking-tight text-ink">
          {formatPrice(product.price)}
        </p>
        <p className="home-product-card__spec text-[14px] text-[#4b4b42]">{specLine(product)}</p>
        {isLowStock && (
          <p className="home-product-card__stock text-[14px] font-semibold tracking-normal text-pulse">
            Only {product.stock} left
          </p>
        )}
      </div>
    </article>
  );
}
