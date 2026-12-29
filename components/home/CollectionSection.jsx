import Link from "next/link";
import HomeProductCard from "@/components/home/HomeProductCard";
import { shopHref } from "@/lib/format";

export default function CollectionSection({
  id,
  kind,
  eyebrow,
  title,
  description,
  products,
}) {
  if (!products?.length) return null;

  const isFragrance = kind === "PERFUME";
  const gridColumns = products.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";

  return (
    <section id={id} className={"home-collection-band " + (isFragrance ? "home-collection-band--fragrance" : "home-collection-band--watch")}><div className="wrap py-14 md:py-[4.5rem]">
      <div className="home-section-heading flex flex-col gap-4 border-b border-line/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="home-section-eyebrow text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">
            {eyebrow}
          </p>
          <h2 className="home-section-title mt-2 font-display text-3xl leading-tight tracking-tight sm:text-4xl md:text-[2.65rem]">
            {title}
          </h2>
          <p className="mt-3 max-w-xl text-[14px] leading-7 text-muted">
            {description}
          </p>
        </div>

        <Link
          href={shopHref({ kind })}
          className="inline-flex shrink-0 items-center gap-2 text-[12px] font-semibold tracking-wide text-ink/75 underline decoration-line underline-offset-[5px] transition hover:text-pulse hover:decoration-pulse"
        >
          {isFragrance ? "Explore all fragrances" : "Explore all watches"}
          <svg
            viewBox="0 0 24 24"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
      </div>

      <div className={"mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:mt-9 " + gridColumns + " md:gap-x-6 md:gap-y-10"}>
        {products.map((product) => (
          <HomeProductCard key={product.id} product={product} />
        ))}
      </div>
      </div>
    </section>
  );
}
