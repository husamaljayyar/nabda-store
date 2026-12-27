import Link from "next/link";
import { notFound } from "next/navigation";
import { helpPages } from "@/data/pages";
import PageHeader from "@/components/pages/PageHeader";

// AR: صفحة واحدة تخدم كل صفحات المساعدة والسياسات: المفتاح في data/pages.js هو الرابط. نبنيها كلها وقت البناء.
// EN: One page serves every help and policy page: the key in data/pages.js is the URL. All are built at build time.
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(helpPages).map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = helpPages[slug];
  return page ? { title: page.title, description: page.intro } : {};
}

export default async function HelpPage({ params }) {
  const { slug } = await params;
  const page = helpPages[slug];
  if (!page) notFound();

  return (
    <main id="main">
      <PageHeader title={page.title} text={page.intro} />
      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1fr_3fr]">
        <nav aria-label="Help topics" className="text-sm">
          <ul className="space-y-1 lg:sticky lg:top-28">
            {Object.entries(helpPages).map(([key, p]) => (
              <li key={key}>
                <Link href={`/help/${key}`} aria-current={key === slug ? "page" : undefined}
                  className={`flex min-h-11 w-full items-center rounded-md px-3 py-2 transition ${key === slug ? "bg-sand font-medium" : "text-muted hover:text-ink"}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-2xl">
          {page.updated && <p className="text-sm text-muted">Last updated {page.updated}</p>}
          {page.layout === "faq" ? (
            <div className="divide-y divide-line border-y border-line">
              {page.sections.map((s) => (
                <details key={s.title} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl">
                    {s.title}<span className="text-pulse transition group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 leading-8 text-muted">{s.paragraphs.join(" ")}</p>
                </details>
              ))}
            </div>
          ) : (
            page.sections.map((s) => (
              <section key={s.title} className="mt-8 first:mt-0">
                <h2 className="font-display text-3xl">{s.title}</h2>
                {s.paragraphs.map((t) => <p key={t} className="mt-3 leading-8 text-muted">{t}</p>)}
              </section>
            ))
          )}

          <div className="mt-14 rounded-md bg-sand/60 p-6">
            <p className="font-display text-2xl">Still need help?</p>
            <p className="mt-1 text-sm text-muted">The concierge replies within one working day.</p>
            <Link href="/contact" className="btn btn-dark mt-4">Contact us</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
