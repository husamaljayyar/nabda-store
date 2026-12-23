import Link from "next/link";
import { footer, newsletter, trust } from "@/data/site";
import { linkHref } from "@/lib/format";
import Wordmark from "@/components/Wordmark";
import NewsletterForm from "@/components/NewsletterForm";

// AR: تذييل تحريري واسع: مساحة أوضح للعلامة والنشرة، وثلاثة أعمدة روابط متوازنة.
// EN: A spacious editorial footer: a stronger brand/newsletter column and three balanced link columns.
export default function Footer() {
  const concierge = trust.find((t) => t.title === "Concierge");

  return (
    <footer className="bg-ink text-paper">
      <div className="wrap grid gap-14 py-20 sm:gap-16 md:grid-cols-3 lg:grid-cols-[minmax(0,1.7fr)_repeat(3,minmax(0,1fr))]">
        <div className="md:col-span-3 lg:col-span-1">
          <Wordmark className="items-start [&>span:first-child]:text-[2.65rem]" />
          <p className="mt-5 max-w-sm text-[13px] leading-7 text-paper/65">{footer.about}</p>
          <div className="mt-9">
            <p className="font-display text-[1.65rem] leading-tight">{newsletter.title}</p>
            <p className="mt-2 max-w-sm text-[13px] leading-6 text-paper/60">{newsletter.text}</p>
            <NewsletterForm />
          </div>
        </div>

        {footer.columns.map((col) => (
          <div key={col.title} className="pt-1">
            <p className="text-[13px] font-semibold tracking-wide text-pulse-soft">{col.title}</p>
            <ul className="mt-5 space-y-3 text-[13px] text-paper/65">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={linkHref(l)} className="transition-colors duration-200 hover:text-paper">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            {col.title === "Help" && concierge && (
              <p className="mt-8 text-[13px] leading-6 text-paper/65">
                {concierge.title}
                <br />
                <span className="text-paper/50">{concierge.text}</span>
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-paper/10">
        <div className="wrap flex flex-col gap-3 py-6 text-[11px] text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Nabda. Prices in US dollars.</p>
          <ul className="flex gap-6">
            {footer.legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors duration-200 hover:text-paper">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
