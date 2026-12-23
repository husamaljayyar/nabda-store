import Image from "next/image";
import Link from "next/link";
import { hero } from "@/data/site";
import { getProductBySlug } from "@/server/queries/products";
import { formatPrice, linkHref } from "@/lib/format";

export default async function Hero() {
  const featured = await getProductBySlug(hero.featuredSlug);

  // AR: صورة الساعة المتحركة (SVG بعقارب تدور). unoptimized لأن SVG لا يحتاج تحسين Next ولئلا تُفقد حركته.
  // EN: The animated watch (SVG with turning hands). unoptimized because an SVG needs no Next optimization and to keep its motion.
  const watchFrameClass = "hero-watch-frame group relative mx-auto block aspect-[4/5] w-full max-w-[340px] overflow-hidden bg-ink";
  const watchArt = (
    <span className="hero-watch-frame__image absolute inset-0 block transition-transform duration-700 group-hover:scale-[1.025]">
      <Image
        src="/animations/hero-watch.svg"
        alt="A detailed Nabda wristwatch with three moving hands"
        fill
        priority
        unoptimized
        sizes="(min-width: 1024px) 340px, 80vw"
        className="object-cover"
      />
    </span>
  );

  return (
    <section className="wrap grid gap-4 pt-4 lg:grid-cols-[2fr_1fr] lg:pt-6">
      <div className="overflow-hidden rounded-[1.1rem] border border-ink/10 bg-[radial-gradient(ellipse_at_76%_42%,_#46372a_0%,_#29251f_48%,_#1b1d18_100%)] text-paper shadow-[0_16px_42px_rgb(27_29_24/0.09)]">
        <div className="grid h-full items-center gap-8 p-6 sm:p-8 md:grid-cols-[1.05fr_0.95fr] md:p-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-pulse-soft">{hero.label}</p>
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
                  <span className="mt-1 block text-xs text-paper/60">{formatPrice(featured.price)}</span>
                </span>
              </Link>
            )}
          </div>

          {/* AR: الساعة المتحركة زخرفة ثابتة من public/ ولا تحتاج القاعدة، فتظهر دائماً. المنتج المميّز يضيف الرابط فقط.
              نكتب الصورة مرة واحدة في watchArt ثم نلفّها بـ Link إن وُجد المنتج أو بـ div إن لم يوجد (شرط ثلاثي ? :).
              EN: The animated watch is a static decoration from public/ and needs no database, so it always renders.
              The featured product only adds the link. We write the image once in watchArt, then wrap it in a Link if the
              product exists or a div if not (ternary operator ? :). */}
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
            className="group relative isolate flex min-h-56 overflow-hidden rounded-[1.1rem] border border-line/70 bg-ink text-paper shadow-[0_12px_32px_rgb(27_29_24/0.09)] lg:min-h-0"
          >
            <span className="absolute inset-0">
              <Image
                src={t.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                style={{ objectPosition: t.imagePosition }}
                className="object-cover transition duration-700 group-hover:scale-[1.035]"
              />
            </span>
            <span className="absolute inset-x-0 bottom-0 z-10 block bg-gradient-to-t from-ink/95 via-ink/70 to-transparent px-5 pb-5 pt-24 sm:px-6 sm:pb-6">
              <span className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-pulse-soft">
                <span aria-hidden="true" className="h-px w-5 bg-pulse-soft" />
                {t.eyebrow ?? t.note}
              </span>
              <span className="mt-2 block font-display text-[1.8rem] leading-[1.02] tracking-tight sm:text-[2.15rem]">{t.title}</span>
              {t.description && (
                <span className="mt-2 block max-w-[18rem] text-[11px] leading-5 text-paper/80 sm:text-xs">
                  {t.description}
                </span>
              )}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
