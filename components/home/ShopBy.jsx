import Image from "next/image";
import Link from "next/link";
import { shopBy } from "@/data/site";
import { getFacet } from "@/server/queries/products";
import { shopHref } from "@/lib/format";

// AR: بطاقتا اكتشاف بصورتين عريضتين؛ تبقى روابط العائلات والحركات ديناميكية من بيانات المنتجات.
// EN: Two editorial image-led discovery cards; family and movement links remain dynamic product facets.
export default async function ShopBy() {
  const panels = await Promise.all(
    shopBy.map(async (panel) => ({
      ...panel,
      options: await getFacet(panel.kind, panel.facet),
    }))
  );

  return (
    <section className="wrap grid gap-5 py-12 md:grid-cols-2" aria-label="Discover by type">
      {panels.map((panel) => {
        const isFragrance = panel.kind === "PERFUME";
        const imageAlt = isFragrance
          ? "Amber perfume bottle on warm sand"
          : "Watchmaker adjusting a mechanical watch movement with precision tweezers";

        return (
          <article
            key={panel.title}
            className={`group relative isolate min-h-[420px] overflow-hidden rounded-[1.15rem] border shadow-[0_14px_34px_rgb(27_29_24/0.08)] sm:min-h-[390px] ${
              isFragrance
                ? "border-[#d9c6aa] bg-[#e8d4b8] text-ink"
                : "border-[#343a2d] bg-[#20241b] text-paper"
            }`}
          >
            <Image
              src={panel.image}
              alt={imageAlt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] ${
                isFragrance ? "object-[78%_52%]" : "object-[70%_50%]"
              }`}
            />

            <div
              aria-hidden="true"
              className={`absolute inset-0 ${
                isFragrance
                  ? "bg-gradient-to-r from-[#ead8c0] via-[#ead8c0]/95 via-38% to-[#ead8c0]/5"
                  : "bg-gradient-to-r from-[#20241b] via-[#20241b]/95 via-42% to-[#20241b]/5"
              }`}
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${
                isFragrance
                  ? "bg-gradient-to-t from-[#6b4b31]/15 via-transparent to-white/10"
                  : "bg-gradient-to-t from-black/25 via-transparent to-black/10"
              }`}
            />

            <div className="relative z-10 flex min-h-[420px] flex-col items-start p-6 sm:min-h-[390px] sm:p-8">
              <div className="max-w-[78%] sm:max-w-[62%]">
                <p
                  className={`text-[9px] font-semibold uppercase tracking-[0.2em] ${
                    isFragrance ? "text-pulse" : "text-pulse-soft"
                  }`}
                >
                  {isFragrance ? "Find your scent" : "Inside the movement"}
                </p>
                <h2 className="mt-4 max-w-[17rem] font-display text-[2rem] leading-[1.04] tracking-tight sm:text-[2.45rem]">
                  {panel.title}
                </h2>
                <p
                  className={`mt-4 max-w-[18rem] text-xs leading-6 sm:text-[13px] ${
                    isFragrance ? "text-ink/70" : "text-paper/75"
                  }`}
                >
                  {panel.text}
                </p>
                <Link
                  href={shopHref({ kind: panel.kind })}
                  className={`mt-6 inline-flex items-center gap-3 rounded-full px-4 py-2.5 text-[11px] font-semibold transition duration-200 ${
                    isFragrance
                      ? "bg-ink text-paper hover:bg-ink/85"
                      : "bg-paper text-ink hover:bg-white"
                  }`}
                >
                  {isFragrance ? "Shop fragrances" : "Shop watches"}
                  <svg
                    viewBox="0 0 24 24"
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </Link>
              </div>

              {panel.options.length > 0 && (
                <div className="mt-auto flex max-w-[88%] flex-wrap gap-2 pt-6">
                  {panel.options.map((option) => (
                    <Link
                      key={option.value}
                      href={shopHref({ kind: panel.kind, [panel.facet]: option.value })}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-medium backdrop-blur-sm transition-colors duration-200 ${
                        isFragrance
                          ? "border-ink/15 bg-paper/55 text-ink/80 hover:border-ink/35 hover:bg-paper/85"
                          : "border-paper/25 bg-ink/25 text-paper/85 hover:border-paper/55 hover:bg-ink/55"
                      }`}
                    >
                      <span>{option.value}</span>
                      <span className={isFragrance ? "text-ink/50" : "text-paper/55"}>
                        {option.count}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
