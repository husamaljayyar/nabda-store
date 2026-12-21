import Link from "next/link";
import { footer, newsletter, trust } from "@/data/site";
import { linkHref } from "@/lib/format";
import Wordmark from "@/components/Wordmark";
import NewsletterForm from "@/components/NewsletterForm";

// AR: تذييل كبير: عمود للعلامة والنشرة البريدية، ثم أعمدة الروابط، ثم شريط سفلي. Server Component ما عدا النموذج.
// EN: A large footer: one column for the brand and newsletter, then link columns, then a bottom bar. A Server Component except the form.
export default function Footer() {
  const concierge = trust.find((t) => t.title === "Concierge");

  return (
    <footer className="bg-ink text-paper">
      <div className="wrap grid gap-12 py-16 md:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="md:col-span-3 lg:col-span-1">
          <Wordmark className="items-start" />
          <p className="mt-4 max-w-xs text-sm leading-7 text-paper/60">{footer.about}</p>
          <p className="mt-8 font-display text-2xl">{newsletter.title}</p>
          <p className="mt-1 max-w-xs text-sm text-paper/60">{newsletter.text}</p>
          <NewsletterForm />
        </div>

        {footer.columns.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold text-pulse-soft">{col.title}</p>
            <ul className="mt-4 space-y-2 text-sm text-paper/65">
              {col.links.map((l) => <li key={l.label}><Link href={linkHref(l)} className="transition hover:text-pulse-soft">{l.label}</Link></li>)}
            </ul>
            {col.title === "Help" && concierge && (
              <p className="mt-6 text-sm text-paper/65">{concierge.title}<br /><span className="text-paper/50">{concierge.text}</span></p>
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-paper/10">
        <div className="wrap flex flex-col gap-2 py-5 text-xs text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Nabda. Prices in US dollars.</p>
          <ul className="flex gap-5">
            {footer.legal.map((l) => <li key={l.href}><Link href={l.href} className="transition hover:text-paper">{l.label}</Link></li>)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
