import Image from "next/image";
import Link from "next/link";
import ProductBottleBrand from "@/components/product/ProductBottleBrand";
import { formatPrice, kindLabel, shopHref } from "@/lib/format";

function PairingItem({ product }) {
  const isFragrance = product.kind === "PERFUME";

  return (
    <article className="min-w-0">
      <Link
        href={"/products/" + product.slug}
        className="group block"
        aria-label={"Discover " + product.name}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white/5">
          <Image
            src={product.image}
            alt={product.name + " product photograph"}
            fill
            sizes="(min-width: 1024px) 18vw, 42vw"
            quality={86}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.035] motion-reduce:transition-none"
          />
          {isFragrance && <ProductBottleBrand slug={product.slug} />}
        </div>

        <div className="mt-3">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-paper/50">
            {kindLabel[product.kind]}
          </p>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-lg leading-tight text-paper transition-colors group-hover:text-pulse-soft">
              {product.name}
            </h3>
            <span className="text-xs font-medium tabular-nums text-paper/75">
              {formatPrice(product.price)}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default function SignaturePairing({ fragrance, watch }) {
  if (!fragrance || !watch) return null;

  return (
    <section className="relative isolate overflow-hidden bg-ink text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 38rem 26rem at 82% 38%, rgb(206 169 103 / 0.13), transparent 72%)",
        }}
      />

      <div className="wrap relative grid gap-9 py-16 md:py-20 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
        <div className="max-w-xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse-soft">
            THE NABDA PAIRING
          </p>
          <h2 className="mt-3 font-display text-4xl leading-[1.04] tracking-tight sm:text-5xl">
            One signature.
            <span className="block text-paper/65">Two expressions.</span>
          </h2>
          <p className="mt-5 max-w-md text-[13px] leading-7 text-paper/65">
            A timepiece marks the moment. A fragrance makes it memorable.
            Explore the two sides of an everyday signature, chosen separately
            and made to feel entirely your own.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={shopHref({ kind: "PERFUME" })}
              className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-[11px] font-semibold text-ink transition-colors hover:bg-white"
            >
              Explore fragrances <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={shopHref({ kind: "WATCH" })}
              className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-3 text-[11px] font-semibold text-paper transition-colors hover:border-paper/60"
            >
              Explore watches <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5">
          <PairingItem product={fragrance} />
          <PairingItem product={watch} />
        </div>
      </div>
    </section>
  );
}
