import Link from "next/link";
import { footer, newsletter, trust } from "@/data/site";
import { linkHref } from "@/lib/format";
import Wordmark from "@/components/Wordmark";
import NewsletterForm from "@/components/NewsletterForm";

export default function Footer() {
  const concierge = trust.find((item) => item.title === "Concierge");
  const footerColumns = footer.columns.map((column) => ({
    ...column,
    links: column.title === "Nabda"
      ? column.links.filter((item) => item.label !== "Collections")
      : column.links,
  }));

  return (
    <footer
      className="store-chat-safe relative isolate overflow-hidden bg-ink text-paper"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 48rem 28rem at 78% 0%, rgb(227 217 198 / 0.055), transparent 72%), linear-gradient(135deg, transparent 43%, rgb(255 255 255 / 0.015) 50%, transparent 57%)",
        backgroundSize: "auto, 240px 240px",
      }}
    >
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-9 py-12 md:grid-cols-[minmax(0,1.45fr)_minmax(0,.78fr)_minmax(0,.85fr)_minmax(0,.85fr)] md:gap-x-7 md:gap-y-0 lg:gap-x-12 lg:py-16">
        <div className="col-span-2 min-w-0 md:col-span-1">
          <Wordmark className="items-start [&>span:first-child]:text-[2.8rem]" />
          <p className="mt-5 max-w-sm text-[13px] leading-[1.6] text-paper/80">{footer.about}</p>
          <div className="mt-7">
            <p className="font-display text-[1.6rem] leading-tight">{newsletter.title}</p>
            <p className="mt-2 max-w-sm text-[13px] leading-[1.6] text-paper/80">{newsletter.text}</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="col-span-2 grid min-w-0 gap-y-2 md:col-span-3 md:grid-cols-3 md:gap-x-7 md:gap-y-0">
          {footerColumns.map((column) => (
            <details key={`mobile-${column.title}`} className="group border-b border-paper/20 py-1 md:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[13px] font-semibold tracking-wide text-pulse-soft [&::-webkit-details-marker]:hidden">
                <span>{column.title}</span>
                <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <ul className="grid gap-3 py-3 text-[13px] leading-[1.6] text-paper/80">
                {column.links.map((item) => (
                  <li key={item.label}>
                    <Link href={linkHref(item)} className="transition-colors duration-200 hover:text-paper focus-visible:text-paper">{item.label}</Link>
                  </li>
                ))}
              </ul>
              {column.title === "Help" && concierge && (
                <p className="pb-3 text-[12px] leading-[1.6] text-paper/80">
                  {concierge.title}<br />
                  <span className="text-paper/75">{concierge.text}</span>
                </p>
              )}
            </details>
          ))}

          {footerColumns.map((column) => (
            <nav key={`desktop-${column.title}`} aria-label={`${column.title} footer links`} className="hidden min-w-0 pt-1 md:block">
              <p className="border-b border-paper/15 pb-3 text-[13px] font-semibold tracking-wide text-pulse-soft">{column.title}</p>
              <ul className="mt-5 space-y-3 text-[13px] leading-[1.6] text-paper/80">
                {column.links.map((item) => (
                  <li key={item.label}>
                    <Link href={linkHref(item)} className="transition-colors duration-200 hover:text-paper focus-visible:text-paper">{item.label}</Link>
                  </li>
                ))}
              </ul>
              {column.title === "Help" && concierge && (
                <p className="mt-7 text-[12px] leading-[1.6] text-paper/80">
                  {concierge.title}<br />
                  <span className="text-paper/75">{concierge.text}</span>
                </p>
              )}
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-paper/15">
        <div className="wrap flex flex-col gap-3 py-5 text-[11px] leading-[1.6] text-paper/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Nabda. Prices in US dollars.</p>
          <ul className="flex gap-6">
            {footer.legal.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors duration-200 hover:text-paper focus-visible:text-paper">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
