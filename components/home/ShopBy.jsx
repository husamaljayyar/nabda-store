import Image from "next/image";
import Link from "next/link";
import { shopBy } from "@/data/site";
import { getFacet } from "@/server/queries/products";
import { shopHref } from "@/lib/format";

const panelStyles = {
  PERFUME: {
    card: "bg-[#ead8c0] text-ink",
    eyebrow: "text-pulse",
    description: "text-ink/70",
    button: "bg-ink text-paper hover:bg-ink/85",
    facet: "border-ink/15 bg-paper/55 text-ink/80 hover:border-ink/35 hover:bg-paper/85",
    count: "text-ink/50",
    imagePosition: "object-[70%_50%]",
  },
  WATCH: {
    card: "bg-[#20241b] text-paper",
    eyebrow: "text-pulse-soft",
    description: "text-paper/75",
    button: "bg-paper text-ink hover:bg-white",
    facet: "border-paper/25 bg-ink/25 text-paper/85 hover:border-paper/55 hover:bg-ink/55",
    count: "text-paper/55",
    imagePosition: "object-[50%_50%]",
  },
};

// AR: بطاقتا اكتشاف بصورتين محليتين موجودتين بالمشروع. تبقى روابط الفلاتر والأعداد ديناميكية.
// EN: Two discovery banners using existing local project photography; facet links and counts remain dynamic.
export default async function ShopBy() {
  const panels = await Promise.all(
    shopBy.map(async (panel) => ({
      ...panel,
      options: await getFacet(panel.kind, panel.facet),
    }))
  );

  return (
    <section
      className="wrap grid gap-5 py-12 md:grid-cols-2"
      aria-label="Discover watches and fragrances"
    >
      {panels.map((panel) => {
        const styles = panelStyles[panel.kind];
        const isFragrance = panel.kind === "PERFUME";

        return (
          <article
            key={panel.title}
            className={`grid min-h-[360px] overflow-hidden rounded-[1.1rem] border border-line/70 shadow-[0_12px_30px_rgb(27_29_24/0.07)] sm:min-h-[330px] sm:grid-cols-[1.05fr_.95fr] ${styles.card}`}
          >
            <div className="flex min-w-0 flex-col items-start p-6 sm:p-7 lg:p-8">
              <div>
                <p className={`text-[9px] font-semibold uppercase tracking-[0.2em] ${styles.eyebrow}`}>
                  {isFragrance ? "Find a fragrance by family" : "Find a watch by movement"}
                </p>
                <h2 className="mt-4 max-w-[17rem] font-display text-[2rem] leading-[1.04] tracking-tight sm:text-[2.15rem] lg:text-[2.35rem]">
                  {panel.title}
                </h2>
                <p className={`mt-4 max-w-[18rem] text-xs leading-6 sm:text-[13px] ${styles.description}`}>
                  {panel.text}
                </p>
                <Link
                  href={shopHref({ kind: panel.kind })}
                  className={`mt-6 inline-flex items-center gap-3 rounded-full px-4 py-2.5 text-[11px] font-semibold transition-colors duration-200 ${styles.button}`}
                >
                  {isFragrance ? "Shop fragrances" : "Shop watches"}
                  <svg
                    viewBox="0 0 24 24"
                    className="size-3.5"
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
                <ul className="mt-auto flex flex-wrap gap-2 pt-6" aria-label={isFragrance ? "Fragrance families" : "Watch movements"}>
                  {panel.options.map((option) => (
                    <li key={option.value}>
                      <Link
                        href={shopHref({ kind: panel.kind, [panel.facet]: option.value })}
                        className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-[10px] font-medium transition-colors duration-200 ${styles.facet}`}
                      >
                        <span>{option.value}</span>
                        <span className={styles.count}>{option.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="relative min-h-[230px] overflow-hidden sm:min-h-full">
              <Image
                src={panel.image}
                alt={isFragrance
                  ? "Perfume bottle arranged on warm sand"
                  : "Watchmaker inspecting a mechanical watch movement with precision tweezers"}
                fill
                sizes="(min-width: 768px) 24vw, 100vw"
                className={`object-cover ${styles.imagePosition}`}
              />
            </div>
          </article>
        );
      })}
    </section>
  );
}
