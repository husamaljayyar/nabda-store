import Image from "next/image";
import Link from "next/link";
import { articles } from "@/data/journal";

export const metadata = {
  title: "Journal",
  description: "Notes on watch proportions, fragrance families and caring for the things you wear.",
};

export default function JournalPage() {
  return (
    <main id="main" className="wrap py-12 md:py-16">
      <header className="max-w-2xl border-b border-line pb-8 md:pb-10">
        <p className="text-xs uppercase tracking-[0.2em] text-pulse">The Nabda journal</p>
        <h1 className="mt-3 font-display text-5xl leading-[0.98] md:text-7xl">Field notes for everyday objects.</h1>
        <p className="mt-5 max-w-xl leading-7 text-muted">Practical guides to choosing, wearing and caring for watches and fragrance. Written to help you make a considered choice, not a hurried one.</p>
      </header>

      <section aria-label="Journal articles" className="mt-8 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article, index) => (
          <article key={article.slug} className={index === 0 ? "lg:col-span-2" : ""}>
            <Link href={`/journal/${article.slug}`} className="group block">
              <div className={`grain relative overflow-hidden bg-sand ${index === 0 ? "aspect-[16/8]" : "aspect-[4/3]"}`}>
                <Image src={article.image} alt={article.imageAlt} fill sizes={index === 0 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 768px) 33vw, 100vw"} className="object-cover transition duration-700 group-hover:scale-[1.025]" />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-pulse">
                <span>{article.category}</span><span className="text-line">/</span><span className="text-muted">{article.readingTime}</span>
              </div>
              <h2 className="mt-2 max-w-xl font-display text-3xl leading-tight group-hover:text-pulse md:text-4xl">{article.title}</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{article.excerpt}</p>
              <span className="mt-4 inline-block text-sm underline underline-offset-4">Read the note</span>
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}
