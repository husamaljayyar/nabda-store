import Image from "next/image";
import Link from "next/link";
import { shopBy } from "@/data/site";
import { getFacet } from "@/server/queries/products";
import { shopHref } from "@/lib/format";

const PANEL_STYLES = {
  PERFUME: {
    card: "bg-[#e8ddcd] text-ink",
    eyebrow: "text-pulse",
    description: "text-ink/70",
    button: "bg-ink text-paper hover:bg-ink/85",
    facet: "text-ink/70 hover:text-ink",
    imagePosition: "object-[58%_50%]",
  },
  WATCH: {
    card: "bg-[#20251d] text-paper",
    eyebrow: "text-pulse-soft",
    description: "text-paper/75",
    button: "bg-paper text-ink hover:bg-white",
    facet: "text-paper/75 hover:text-paper",
    imagePosition: "object-[50%_50%]",
  },
};

// Two split discovery panels; the Hero's full-image text treatment is not repeated here.
export default async function ShopBy() {
  const panels = await Promise.all(
    shopBy.map(async (panel) => ({
      ...panel,
      options: await getFacet(panel.kind, panel.facet),
    }))
  );

  return (
    <section className="wrap grid gap-5 py-12 md:grid-cols-2 md:py-14" aria-label="Discover watches and fragrances">
      {panels.map((panel) => {
        const isFragrance = panel.kind === "PERFUME";
        const styles = PANEL_STYLES[panel.kind];

        return (
          <article key={panel.title} className={"grid min-h-[330px] overflow-hidden rounded-[1.1rem] border border-line/70 shadow-[0_10px_28px_rgb(27_29_24/0.06)] sm:grid-cols-[1.08fr_.92fr] " + styles.card}>
            <div className="flex min-w-0 flex-col items-start p-6 sm:p-6 lg:p-7">
              <p className={"text-[9px] font-semibold uppercase tracking-[0.18em] " + styles.eyebrow}>
                {isFragrance ? "FRAGRANCE DISCOVERY" : "WATCH MOVEMENTS"}
              </p>
              <h2 className="mt-3 max-w-[19rem] font-display text-[1.85rem] leading-[1.08] tracking-tight sm:text-[2rem]">{panel.title}</h2>
              <p className={"mt-3 max-w-[22rem] text-[14px] leading-7 " + styles.description}>{panel.text}</p>
              <Link href={shopHref({ kind: panel.kind })} className={"mt-5 inline-flex items-center gap-3 rounded-full px-4 py-2.5 text-[12px] font-semibold transition-colors " + styles.button}>
                {isFragrance ? "Shop fragrances" : "Shop watches"}
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
              {panel.options.length > 0 && (
                <ul className="mt-auto flex flex-wrap gap-x-3 gap-y-1.5 pt-5" aria-label={isFragrance ? "Fragrance families" : "Watch movements"}>
                  {panel.options.map((option) => (
                    <li key={option.value}>
                      <Link href={shopHref({ kind: panel.kind, [panel.facet]: option.value })} className={"text-[11px] font-medium underline decoration-current/30 underline-offset-4 transition-colors " + styles.facet}>
                        {option.value}<span className="ms-1 opacity-65">{option.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="relative min-h-[220px] overflow-hidden sm:min-h-full">
              <Image
                src={panel.image}
                alt={isFragrance ? "Two perfume bottles on a warm neutral display" : "Close-up of an automatic watch movement with gears and a leather strap"}
                fill
                sizes="(min-width: 1280px) 24vw, (min-width: 768px) 23vw, 100vw"
                quality={90}
                style={isFragrance ? undefined : { filter: "sepia(0.28) saturate(0.88) contrast(1.02)" }}
                className={"object-cover " + styles.imagePosition}
              />
            </div>
          </article>
        );
      })}
    </section>
  );
}
