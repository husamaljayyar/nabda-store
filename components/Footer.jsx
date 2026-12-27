import Link from "next/link";
import { footer, newsletter, trust } from "@/data/site";
import { linkHref } from "@/lib/format";
import Wordmark from "@/components/Wordmark";
import NewsletterForm from "@/components/NewsletterForm";

// AR: تذييل بأربعة أعمدة واضحة، بلا صورة مكررة، مع الحفاظ على الاشتراك والروابط.
// EN: A clean four-column footer with no repeated photo, preserving signup and navigation.
export default function Footer() {
  const concierge = trust.find((item) => item.title === "Concierge");

  return (
    <footer
      className="relative isolate overflow-hidden bg-ink text-paper"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 48rem 28rem at 78% 0%, rgb(227 217 198 / 0.055), transparent 72%), linear-gradient(135deg, transparent 43%, rgb(255 255 255 / 0.015) 50%, transparent 57%)",
        backgroundSize: "auto, 240px 240px",
      }}
    >
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-12 py-16 md:grid-cols-[minmax(0,1.45fr)_minmax(0,.78fr)_minmax(0,.85fr)_minmax(0,.85fr)] md:gap-x-7 lg:gap-x-12 lg:py-20">
        <div className="col-span-2 min-w-0 md:col-span-1">
          <Wordmark className="items-start [&>span:first-child]:text-[2.8rem]" />

          <p className="mt-5 max-w-sm text-[13px] leading-7 text-paper/65">
            {footer.about}
          </p>

          <div className="mt-8">
            <p className="font-display text-[1.6rem] leading-tight">
              {newsletter.title}
            </p>
            <p className="mt-2 max-w-sm text-[13px] leading-6 text-paper/60">
              {newsletter.text}
            </p>
            <NewsletterForm />
          </div>
        </div>

        {footer.columns.map((column) => (
          <nav
            key={column.title}
            aria-label={`${column.title} footer links`}
            className="min-w-0 pt-1"
          >
            <p className="border-b border-paper/10 pb-3 text-[13px] font-semibold tracking-wide text-pulse-soft">
              {column.title}
            </p>

            <ul className="mt-5 space-y-3 text-[13px] leading-5 text-paper/70">
              {column.links.map((item) => (
                <li key={item.label}>
                  <Link
                    href={linkHref(item)}
                    className="inline-flex min-h-11 items-center transition-colors duration-200 hover:text-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            {column.title === "Help" && concierge && (
              <p className="mt-7 text-[12px] leading-6 text-paper/60">
                {concierge.title}
                <br />
                <span className="text-paper/45">{concierge.text}</span>
              </p>
            )}
          </nav>
        ))}
      </div>

      <div className="border-t border-paper/10">
        <div className="wrap flex flex-col gap-3 py-5 text-[11px] text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Nabda. Prices in US dollars.</p>
          <ul className="flex gap-6">
            {footer.legal.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors duration-200 hover:text-paper"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
