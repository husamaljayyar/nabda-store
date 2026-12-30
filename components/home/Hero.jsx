import Image from "next/image";
import Link from "next/link";
import { hero } from "@/data/site";
import { getProductBySlug } from "@/server/queries/products";
import { formatPrice, linkHref } from "@/lib/format";

export default async function Hero() {
  const featured = await getProductBySlug(hero.featuredSlug);

  // The mobile slot puts the animated watch between the heading and the actions.
  // Desktop keeps the original two-column composition and the same featured product.
  const desktopWatchFrame = "hero-watch-frame group relative mx-auto hidden aspect-[4/5] w-full max-w-[340px] overflow-hidden bg-ink md:block";
  const mobileWatchFrame = "hero-watch-frame order-3 group relative mx-auto block aspect-[4/5] w-[142px] overflow-hidden bg-ink sm:w-[156px] md:hidden";
  const watchArt = (
    <span className="hero-watch-frame__image absolute inset-0 block transition-transform duration-700 group-hover:scale-[1.025] motion-reduce:transition-none">
      <Image
        src="/animations/hero-watch.svg"
        alt="A detailed Nabda wristwatch with three moving hands"
        fill
        priority
        unoptimized
        sizes="(min-width: 1024px) 340px, (min-width: 640px) 156px, 142px"
        className="object-cover"
      />
    </span>
  );

  return (
    <section className="wrap grid gap-4 pt-4 lg:grid-cols-[2fr_1fr] lg:pt-6">
      <div className="overflow-hidden rounded-[1.1rem] border border-ink/10 bg-[radial-gradient(ellipse_at_76%_42%,_#46372a_0%,_#29251f_48%,_#1b1d18_100%)] text-paper shadow-[0_16px_42px_rgb(27_29_24/0.09)]">
        <div className="grid h-full items-center gap-4 p-5 sm:p-8 md:grid-cols-[1.05fr_0.95fr] md:gap-8 md:p-10">
          <div className="contents md:block">
            <p className="order-1 text-xs uppercase tracking-[0.18em] text-pulse-soft">{hero.label}</p>
            <h1 className="order-2 mt-3 max-w-md font-display text-[2.5rem] leading-[0.98] sm:text-6xl md:mt-4 md:text-5xl lg:text-6xl">{hero.title}</h1>

            {featured ? (
              <Link href={`/products/${featured.slug}`} aria-label={`${featured.name}, ${formatPrice(featured.price)}`} className={mobileWatchFrame}>
                {watchArt}
              </Link>
            ) : (
              <div className={mobileWatchFrame}>{watchArt}</div>
            )}

            <p className="order-4 mt-3 max-w-sm text-sm leading-[1.6] text-paper/75 md:mt-5 md:text-base">{hero.text}</p>
            <div className="order-5 mt-5 flex flex-col gap-2.5 min-[390px]:flex-row md:mt-7 md:gap-3">
              <Link href={linkHref(hero.primary)} className="btn btn-pulse w-full min-w-0 min-[390px]:w-auto">{hero.primary.label}</Link>
              <Link href={linkHref(hero.secondary)} className="btn w-full min-w-0 border border-paper/35 text-paper hover:border-pulse-soft min-[390px]:w-auto">{hero.secondary.label}</Link>
            </div>

            {featured && (
              <Link href={`/products/${featured.slug}`} className="order-6 mt-5 inline-flex items-center gap-3 border-t border-paper/20 pt-4 pe-4 transition-colors hover:text-pulse-soft md:mt-8">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-sand">
                  <Image src={featured.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-pulse-soft">Featured piece</span>
                  <span className="mt-0.5 block font-display text-xl leading-tight">{featured.name}</span>
                  <span className="mt-1 block text-xs text-paper/75">{formatPrice(featured.price)}</span>
                </span>
              </Link>
            )}
          </div>

          {featured ? (
            <Link href={`/products/${featured.slug}`} aria-label={`${featured.name}, ${formatPrice(featured.price)}`} className={desktopWatchFrame}>
              {watchArt}
            </Link>
          ) : (
            <div className={desktopWatchFrame}>{watchArt}</div>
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
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] motion-reduce:transition-none"
              />
            </span>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 z-[1] h-[82%] bg-gradient-to-t from-[#171915]/[0.90] via-[#171915]/[0.34] to-transparent" />
            <span className="absolute inset-x-0 bottom-0 z-10 block px-5 pb-5 pt-24 sm:px-6 sm:pb-6 sm:pt-28">
              <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e6a17f]">
                <span aria-hidden="true" className="h-px w-5 bg-[#e6a17f]" />
                {t.eyebrow ?? t.note}
              </span>
              <span className="mt-2 block font-display text-[1.95rem] leading-[1.02] tracking-tight sm:text-[2.35rem]">{t.title}</span>
              <span className="mt-2 block max-w-[19rem] text-xs leading-[1.6] text-paper/90">{t.description}</span>
              <span className="mt-4 inline-flex items-center gap-3 rounded-full border border-paper/55 bg-paper/10 px-4 py-2 text-[11px] font-semibold tracking-wide text-paper backdrop-blur-sm transition duration-200 group-hover:border-paper group-hover:bg-paper group-hover:text-ink">
                {t.action}
                <svg viewBox="0 0 24 24" className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
