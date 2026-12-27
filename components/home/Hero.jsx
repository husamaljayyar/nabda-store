import Image from "next/image";
import Link from "next/link";
import { hero } from "@/data/site";
import { images } from "@/data/images";
import { getProductBySlug } from "@/server/queries/products";
import { formatPrice, linkHref } from "@/lib/format";

export default async function Hero() {
  const featured = await getProductBySlug(hero.featuredSlug);

  const heroWatchImage = featured?.image ?? images.products["monolith-38"];
  const watchFrameClass = "group relative mx-auto block aspect-[4/5] w-full max-w-[340px] overflow-hidden rounded-[1.15rem] border border-paper/10 bg-[#e9e1d5] shadow-[0_18px_44px_rgb(0_0_0/0.22)]";
  const watchArt = (
    <Image
      src={heroWatchImage}
      alt={featured ? `${featured.name} wristwatch in a warm studio photograph` : "Nabda Monolith 38 wristwatch in a warm studio photograph"}
      fill
      preload
      sizes="(min-width: 1024px) 340px, 80vw"
      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
    />
  );

  return (
    <section className="wrap grid gap-4 pt-4 lg:grid-cols-[2fr_1fr] lg:pt-6">
      <div className="overflow-hidden rounded-[1.1rem] border border-ink/10 bg-[radial-gradient(ellipse_at_76%_42%,_#46372a_0%,_#29251f_48%,_#1b1d18_100%)] text-paper shadow-[0_16px_42px_rgb(27_29_24/0.09)]">
        <div className="grid h-full items-center gap-8 p-6 sm:p-8 md:grid-cols-[1.05fr_0.95fr] md:p-10">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-pulse-soft">{hero.label}</p>
            <h1 className="mt-4 max-w-md font-display text-5xl leading-[0.98] sm:text-6xl">{hero.title}</h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-paper/70 md:text-base">{hero.text}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={linkHref(hero.primary)} className="btn btn-pulse">{hero.primary.label}</Link>
              <Link href={linkHref(hero.secondary)} className="btn border border-paper/30 text-paper hover:border-pulse-soft">{hero.secondary.label}</Link>
            </div>
            {featured && (
              <Link href={`/products/${featured.slug}`} className="mt-8 inline-flex items-center gap-3 border-t border-paper/15 pt-4 pe-4 transition hover:text-pulse-soft">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-sand">
                  <Image src={featured.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-pulse-soft">Featured piece</span>
                  <span className="mt-0.5 block font-display text-xl leading-tight">{featured.name}</span>
                  <span className="mt-1 block text-xs text-paper/80">{formatPrice(featured.price)}</span>
                </span>
              </Link>
            )}
          </div>

          {/* The real product photograph is linked to the same featured product shown beside the hero copy. */}
          {featured ? (
            <Link
              href={`/products/${featured.slug}`}
              aria-label={`${featured.name}, ${formatPrice(featured.price)}`}
              className={watchFrameClass}
            >
              {watchArt}
            </Link>
          ) : (
            <div className={watchFrameClass}>{watchArt}</div>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2">
        {hero.tiles.map((t) => (
          <Link
            key={t.title}
            href={linkHref(t)}
            aria-label={`${t.title}. ${t.description}. ${t.action}`}
            className="group relative isolate flex min-h-56 overflow-hidden rounded-[1.1rem] border border-line/70 bg-ink text-paper shadow-[0_12px_32px_rgb(27_29_24/0.09)] lg:min-h-0"
          >
            <span className="absolute inset-0">
              <Image
                src={t.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                style={{ objectPosition: t.imagePosition }}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
              />
            </span>
            <span aria-hidden="true" className="absolute inset-0 z-[1] bg-gradient-to-t from-[#171915]/95 via-[#171915]/42 to-[#171915]/5" />
            <span className="absolute inset-x-0 bottom-0 z-10 block px-5 pb-5 pt-24 sm:px-6 sm:pb-6 sm:pt-28">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e6a17f]">
                <span aria-hidden="true" className="h-px w-5 bg-[#e6a17f]" />
                {t.eyebrow ?? t.note}
              </span>
              <span className="mt-2 block font-display text-[1.95rem] leading-[1.02] tracking-tight sm:text-[2.35rem]">{t.title}</span>
              <span className="mt-2 block max-w-[19rem] text-[13px] leading-6 text-paper/90">
                {t.description}
              </span>
              <span className="mt-4 inline-flex items-center gap-3 rounded-full border border-paper/45 bg-paper/10 px-4 py-2 text-[12px] font-semibold tracking-wide text-paper backdrop-blur-sm transition duration-200 group-hover:border-paper group-hover:bg-paper group-hover:text-ink">
                {t.action}
                <svg viewBox="0 0 24 24" className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
