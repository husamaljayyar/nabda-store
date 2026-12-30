import Image from "next/image";
import Link from "next/link";
import HeroWatch from "@/components/home/HeroWatch";
import { hero } from "@/data/site";
import { linkHref } from "@/lib/format";

export default function Hero() {
  // Keep the mobile slot name used by the existing responsive regression test.
  const mobileWatchFrame = "hero-primary-grid__watch order-3";

  return (
    <section className="wrap grid gap-4 pt-4 lg:grid-cols-[2fr_1fr] lg:pt-6">
      <div className="overflow-hidden rounded-[1.1rem] border border-ink/10 bg-[radial-gradient(ellipse_at_76%_42%,_#46372a_0%,_#29251f_48%,_#1b1d18_100%)] text-paper shadow-[0_16px_42px_rgb(27_29_24/0.09)]">
        <div className="hero-primary-grid h-full items-center gap-4 p-5 sm:p-8 md:gap-8 md:p-10">
          <p className="hero-primary-grid__eyebrow text-xs uppercase tracking-[0.18em] text-pulse-soft">{hero.label}</p>
          <h1 className="hero-primary-grid__title max-w-md font-display text-[2.5rem] leading-[0.98] sm:text-6xl md:text-5xl lg:text-6xl">{hero.title}</h1>

          <HeroWatch className={mobileWatchFrame} />

          <p className="hero-primary-grid__copy max-w-sm text-sm leading-[1.6] text-paper/75 md:text-base">{hero.text}</p>

          <div className="hero-primary-grid__actions flex flex-col gap-2.5 min-[390px]:flex-row md:gap-3">
            <Link href={linkHref(hero.primary)} className="btn btn-pulse w-full min-w-0 min-[390px]:w-auto">{hero.primary.label}</Link>
            <Link href={linkHref(hero.secondary)} className="btn w-full min-w-0 border border-paper/35 text-paper hover:border-pulse-soft min-[390px]:w-auto">{hero.secondary.label}</Link>
          </div>

          <div className="hero-primary-grid__signature flex items-center gap-3 border-t border-paper/20 pt-4 pe-4">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-sand">
              <Image
                src="/images/hero-watch.webp"
                alt=""
                fill
                sizes="56px"
                style={{ objectPosition: "50% 50%" }}
                className="object-cover"
              />
            </span>
            <span>
              <span className="block text-[10px] uppercase tracking-[0.16em] text-pulse-soft">Our signature</span>
              <span className="mt-0.5 block font-display text-xl leading-tight">The Nabda pulse</span>
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2">
        {hero.tiles.map((t) => (
          <Link
            key={t.title}
            href={linkHref(t)}
            aria-label={t.title + ". " + t.description + ". " + t.action}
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
