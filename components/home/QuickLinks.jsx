import Image from "next/image";
import Link from "next/link";
import { quickLinks } from "@/data/site";
import { countProducts } from "@/server/queries/products";
import { linkHref } from "@/lib/format";

export default async function QuickLinks() {
  const counts = await Promise.all(quickLinks.map((l) => countProducts(l.params)));

  return (
    <section aria-label="Shortcuts" className="wrap py-5 sm:py-6">
      <ul className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
        {quickLinks.map((l, i) => (
          <li key={l.label} className="w-[14.5rem] shrink-0 snap-start sm:w-auto">
            <Link
              href={linkHref(l)}
              aria-label={`${l.label}, ${counts[i]} ${counts[i] === 1 ? "product" : "products"}`}
              className="group flex min-h-[76px] items-center gap-3 rounded-xl border border-line/80 bg-white/35 p-2.5 pe-4 text-ink shadow-[0_1px_2px_rgb(27_29_24/0.025)] transition duration-200 hover:-translate-y-0.5 hover:border-ink/40 hover:bg-white/70 hover:shadow-[0_8px_22px_rgb(27_29_24/0.07)] active:translate-y-px focus-visible:outline-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
            >
              <span className="relative size-[58px] shrink-0 overflow-hidden rounded-lg bg-sand">
                <Image src={l.image} alt="" fill sizes="56px" className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium tracking-tight">{l.label}</span>
                <span className="mt-0.5 block whitespace-nowrap text-[10px] uppercase tracking-[0.09em] text-muted">{counts[i]} {counts[i] === 1 ? "product" : "products"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
