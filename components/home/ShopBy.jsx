import Image from "next/image";
import Link from "next/link";
import { shopBy } from "@/data/site";
import { getFacet } from "@/server/queries/products";
import { shopHref } from "@/lib/format";

const PANEL_STYLES = {
  PERFUME: {
    card: "bg-[#ead8c0] text-ink",
    eyebrow: "text-pulse",
    description: "text-ink/70",
    button: "bg-ink text-paper hover:bg-ink/85",
    facet: "text-ink/65 hover:text-ink",
    imagePosition: "object-[50%_48%]",
    overlay:
      "linear-gradient(90deg, #ead8c0 0%, #ead8c0 37%, rgba(234,216,192,.94) 49%, rgba(234,216,192,.66) 61%, rgba(234,216,192,.03) 84%)",
  },
  WATCH: {
    card: "bg-[#20251d] text-paper",
    eyebrow: "text-pulse-soft",
    description: "text-paper/75",
    button: "bg-paper text-ink hover:bg-white",
    facet: "text-paper/70 hover:text-paper",
    imagePosition: "object-[50%_50%]",
    overlay:
      "linear-gradient(90deg, #20251d 0%, #20251d 39%, rgba(32,37,29,.91) 52%, rgba(32,37,29,.62) 66%, rgba(32,37,29,.12) 100%)",
  },
};

// AR: بطاقتا اكتشاف عريضتان بصورة ممتدة ونص فوقها. روابط الفلاتر تبقى ديناميكية.
// EN: Two wide image-led discovery banners with overlaid copy. Facet links remain dynamic.
export default async function ShopBy() {
  const panels = await Promise.all(
    shopBy.map(async (panel) => ({
      ...panel,
      options: await getFacet(panel.kind, panel.facet),
    }))
  );

  return (
    <section
      className="wrap grid gap-5 py-12 lg:grid-cols-2"
      aria-label="Discover watches and fragrances"
    >
      {panels.map((panel) => {
        const isFragrance = panel.kind === "PERFUME";
        const styles = PANEL_STYLES[panel.kind];

        return (
          <article
            key={panel.title}
            className={`group relative isolate min-h-[320px] overflow-hidden rounded-[1.15rem] border border-line/70 shadow-[0_12px_30px_rgb(27_29_24/0.07)] sm:min-h-[300px] ${styles.card}`}
          >
            <div className="absolute inset-y-0 end-0 w-[72%] overflow-hidden sm:w-[68%]">
              <Image
                src={panel.image}
                alt={
                  isFragrance
                    ? "Two fragrance bottles displayed on a warm neutral pedestal"
                    : "Close-up of an exposed mechanical watch movement"
                }
                fill
                sizes="(min-width: 1024px) 34vw, 72vw"
                className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] ${styles.imagePosition}`}
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ background: styles.overlay }}
            />

            <div className="relative z-10 flex min-h-[320px] w-[76%] flex-col items-start p-6 sm:min-h-[300px] sm:w-[70%] sm:p-7 lg:p-8">
              <p
                className={`text-[9px] font-semibold uppercase tracking-[0.2em] ${styles.eyebrow}`}
              >
                {isFragrance
                  ? "Find a fragrance by family"
                  : "Find a watch by movement"}
              </p>

              <h2 className="mt-4 max-w-[17rem] font-display text-[2rem] leading-[1.04] tracking-tight sm:text-[2.2rem]">
                {panel.title}
              </h2>

              <p
                className={`mt-3 max-w-[18rem] text-xs leading-6 sm:text-[13px] ${styles.description}`}
              >
                {panel.text}
              </p>

              <Link
                href={shopHref({ kind: panel.kind })}
                className={`mt-5 inline-flex items-center gap-3 rounded-full px-4 py-2.5 text-[11px] font-semibold transition-colors duration-200 ${styles.button}`}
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

              {panel.options.length > 0 && (
                <ul
                  className="mt-auto flex flex-wrap gap-x-3 gap-y-1.5 pt-4"
                  aria-label={
                    isFragrance ? "Fragrance families" : "Watch movements"
                  }
                >
                  {panel.options.map((option) => (
                    <li key={option.value}>
                      <Link
                        href={shopHref({
                          kind: panel.kind,
                          [panel.facet]: option.value,
                        })}
                        className={`text-[10px] font-medium underline decoration-current/25 underline-offset-4 transition-colors ${styles.facet}`}
                      >
                        {option.value}
                        <span className="ms-1 opacity-60">{option.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
