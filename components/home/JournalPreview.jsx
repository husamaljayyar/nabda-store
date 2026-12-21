import Image from "next/image";
import Link from "next/link";
import { articles } from "@/data/journal";

export default function JournalPreview() {
  return (
    <section className="wrap py-14 md:py-[4.75rem]">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line/80 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">Notes from the atelier</p>
          <h2 className="mt-2 font-display text-4xl tracking-tight md:text-[2.8rem]">A little more to know.</h2>
        </div>
        <Link href="/journal" className="text-sm underline underline-offset-4 transition hover:text-pulse">All field notes</Link>
      </div>
      <div className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <article key={article.slug}>
            <Link href={`/journal/${article.slug}`} className="group block">
              <div className="group relative aspect-[5/3] overflow-hidden rounded-xl bg-sand shadow-[0_6px_18px_rgb(27_29_24/0.055)]">
                <Image src={article.image} alt={article.imageAlt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.045] motion-reduce:transition-none" />
              </div>
              <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.17em] text-pulse">{article.category} <span className="mx-2 text-line">/</span> {article.readingTime}</p>
              <h3 className="mt-2 font-display text-[1.55rem] leading-tight tracking-tight group-hover:text-pulse">{article.title}</h3>
              <p className="mt-2 max-w-[34rem] text-[13px] leading-6 text-muted">{article.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold tracking-wide underline decoration-line underline-offset-[5px] transition hover:text-pulse hover:decoration-pulse">Read the note</span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
