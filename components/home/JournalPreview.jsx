import Image from "next/image";
import Link from "next/link";
import { articles } from "@/data/journal";

export default function JournalPreview() {
  return (
    <section className="home-journal-section"><div className="wrap py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line/80 pb-6">
        <div>
          <p className="home-section-eyebrow text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">THE NABDA JOURNAL</p>
          <h2 className="home-section-title mt-2 font-display text-4xl leading-tight tracking-tight md:text-[2.8rem]">The details make the difference.</h2>
          <p className="mt-3 max-w-xl text-[14px] leading-[1.6] text-muted">
            Explore considered guides to watch proportions, fragrance notes and the small rituals that help the pieces you love go further.
          </p>
        </div>
        <Link href="/journal" className="mb-1 text-[12px] font-medium underline decoration-line underline-offset-4 transition hover:text-pulse">
          Explore the journal
        </Link>
      </div>
      <div className="-mx-6 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-6 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
        {articles.map((article) => (
          <article key={article.slug} className="home-journal-card w-[82%] min-w-0 shrink-0 snap-start sm:w-auto sm:shrink">
            <Link href={"/journal/" + article.slug} className="group block">
              <div className="relative aspect-[5/3] overflow-hidden rounded-xl bg-sand shadow-[0_6px_18px_rgb(27_29_24/0.055)]">
                <Image
                  src={article.image}
                  alt={article.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  quality={article.slug === "how-a-fragrance-unfolds" ? 95 : 75}
                  className="object-cover transition-transform duration-700 motion-reduce:transition-none group-hover:scale-[1.04]"
                />
              </div>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-pulse">
                {article.category}<span className="mx-2 text-line">/</span>{article.readingTime}
              </p>
              <h3 className="mt-2 font-display text-[1.65rem] leading-tight tracking-tight transition-colors group-hover:text-pulse">{article.title}</h3>
              <p className="mt-2 text-[14px] leading-7 text-muted">{article.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-[12px] font-semibold tracking-wide underline decoration-line underline-offset-[5px] transition hover:text-pulse hover:decoration-pulse">Read the story</span>
            </Link>
          </article>
        ))}
      </div>
      </div>
    </section>
  );
}
