import Image from "next/image";
import Link from "next/link";
import { articles } from "@/data/journal";

export default function JournalPreview() {
  return (
    <section className="wrap py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line/80 pb-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">Notes from the atelier</p>
          <h2 className="mt-2 font-display text-4xl leading-tight tracking-tight md:text-[2.8rem]">A little more to know.</h2>
          <p className="mt-3 max-w-xl text-[14px] leading-7 text-muted">
            Guides and observations for choosing, wearing and caring for the pieces you keep.
          </p>
        </div>
        <Link href="/journal" className="mb-1 text-[12px] font-medium underline decoration-line underline-offset-4 transition hover:text-pulse">
          All field notes
        </Link>
      </div>
      <div className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <article key={article.slug} className="min-w-0">
            <Link href={"/journal/" + article.slug} className="group block">
              <div className="relative aspect-[5/3] overflow-hidden rounded-xl bg-sand shadow-[0_6px_18px_rgb(27_29_24/0.055)]">
                <Image
                  src={article.image}
                  alt={article.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  quality={article.slug === "how-a-fragrance-unfolds" ? 95 : 75}
                  className={
                    "object-cover transition-transform duration-700 motion-reduce:transition-none " +
                    (article.slug === "how-a-fragrance-unfolds"
                      ? "scale-[1.08] group-hover:scale-[1.11]"
                      : "group-hover:scale-[1.04]")
                  }
                />
              </div>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-pulse">
                {article.category}<span className="mx-2 text-line">/</span>{article.readingTime}
              </p>
              <h3 className="mt-2 font-display text-[1.65rem] leading-tight tracking-tight transition-colors group-hover:text-pulse">{article.title}</h3>
              <p className="mt-2 text-[14px] leading-7 text-muted">{article.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-[12px] font-semibold tracking-wide underline decoration-line underline-offset-[5px] transition hover:text-pulse hover:decoration-pulse">Read the note</span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
