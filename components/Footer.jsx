import Image from "next/image";
import Link from "next/link";
import { footer, newsletter, trust } from "@/data/site";
import { images } from "@/data/images";
import { linkHref } from "@/lib/format";
import Wordmark from "@/components/Wordmark";
import NewsletterForm from "@/components/NewsletterForm";

// AR: تذييل داكن بأعمدة الروابط وصورة ورشة موجودة في المشروع، مع الحفاظ على النموذج والروابط.
// EN: Dark editorial footer with the existing workshop photograph, while preserving newsletter and navigation.
export default function Footer() {
  const concierge = trust.find((item) => item.title === "Concierge");

  return (
    <footer className="bg-ink text-paper">
      <div className="wrap grid gap-x-8 gap-y-12 py-16 md:grid-cols-2 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,.68fr)_minmax(0,.78fr)_minmax(0,.78fr)_minmax(0,1.05fr)] xl:gap-x-7 xl:py-20">
        <div className="min-w-0">
          <Wordmark className="items-start [&>span:first-child]:text-[2.7rem]" />
          <p className="mt-5 max-w-sm text-[13px] leading-7 text-paper/65">
            {footer.about}
          </p>

          <div className="mt-8">
            <p className="font-display text-[1.55rem] leading-tight">
              {newsletter.title}
            </p>
            <p className="mt-2 max-w-sm text-[13px] leading-6 text-paper/60">
              {newsletter.text}
            </p>
            <NewsletterForm />
          </div>
        </div>

        {footer.columns.map((column) => (
          <div key={column.title} className="min-w-0 pt-1">
            <p className="text-[13px] font-semibold tracking-wide text-pulse-soft">
              {column.title}
            </p>
            <ul className="mt-5 space-y-3 text-[13px] leading-5 text-paper/70">
              {column.links.map((item) => (
                <li key={item.label}>
                  <Link
                    href={linkHref(item)}
                    className="transition-colors duration-200 hover:text-paper"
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
          </div>
        ))}

        <div className="relative min-h-[220px] overflow-hidden rounded-lg border border-paper/10 md:col-span-2 xl:col-span-1 xl:min-h-[270px]">
          <Image
            src={images.sections.atelier}
            alt="A watchmaker inspecting a mechanical watch movement with precision tools"
            fill
            sizes="(min-width: 1280px) 18vw, (min-width: 768px) 90vw, 100vw"
            className="object-cover object-[44%_50%]"
          />
        </div>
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
