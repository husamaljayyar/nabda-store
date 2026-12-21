import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles } from "@/data/journal";

export async function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  return article ? { title: article.title, description: article.excerpt } : {};
}

export default async function JournalArticlePage({ params }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  return (
    <main id="main" className="wrap py-10 md:py-14">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-ink">Home</Link></li><li aria-hidden="true">/</li>
          <li><Link href="/journal" className="hover:text-ink">Journal</Link></li><li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{article.category}</li>
        </ol>
      </nav>

      <article className="mx-auto mt-8 max-w-4xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-pulse">{article.category} <span className="mx-2 text-line">/</span> {article.readingTime}</p>
          <h1 className="mt-4 font-display text-5xl leading-[0.98] md:text-7xl">{article.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl leading-7 text-muted">{article.excerpt}</p>
          <p className="mt-4 text-xs text-muted">{article.publishedAt}</p>
        </header>

        <div className="grain relative mt-8 aspect-[16/9] overflow-hidden bg-sand md:mt-12">
          <Image src={article.image} alt={article.imageAlt} fill priority sizes="(min-width: 1024px) 900px, 100vw" className="object-cover" />
        </div>

        <div className="mx-auto mt-10 max-w-2xl">
          {article.paragraphs.map((section) => (
            <section key={section.heading} className="mb-8">
              <h2 className="font-display text-3xl">{section.heading}</h2>
              <p className="mt-3 leading-8 text-muted">{section.text}</p>
            </section>
          ))}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-line py-6">
            <Link href="/journal" className="text-sm underline underline-offset-4">Back to journal</Link>
            <Link href={article.cta.href} className="btn btn-dark">{article.cta.label}</Link>
          </div>
        </div>
      </article>
    </main>
  );
}
