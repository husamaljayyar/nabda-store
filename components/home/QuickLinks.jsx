import Image from "next/image";
import Link from "next/link";
import { quickLinks } from "@/data/site";
import { countProducts } from "@/server/queries/products";
import { linkHref } from "@/lib/format";

// AR: شريط اختصارات بأعداد حقيقية: الرقم يُحسب من المنتجات بنفس الفلاتر التي يفتحها الرابط، فلا يختلف عمّا في صفحة المتجر.
// EN: A shortcut strip with real counts: the number is computed from the products with the same filters the link opens, so it never differs from the shop page.
export default async function QuickLinks() {
  const counts = await Promise.all(quickLinks.map((l) => countProducts(l.params)));

  return (
    <section aria-label="Shortcuts" className="wrap py-6">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {quickLinks.map((l, i) => (
          <li key={l.label}>
            <Link href={linkHref(l)} className="group flex min-h-[92px] items-center gap-3 rounded-xl border border-line/80 bg-white/35 p-2.5 pe-4 text-ink shadow-[0_1px_2px_rgb(27_29_24/0.025)] transition duration-200 hover:-translate-y-0.5 hover:border-ink/40 hover:bg-white/70 hover:shadow-[0_8px_22px_rgb(27_29_24/0.07)]">
              <span className="relative aspect-[4/5] h-[72px] w-[58px] shrink-0 overflow-hidden rounded-lg bg-sand">
                <Image src={l.image} alt="" fill sizes="56px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </span>
              <span>
                <span className="block text-[13px] font-medium tracking-tight">{l.label}</span>
                <span className="mt-0.5 block text-[11px] uppercase tracking-[0.08em] text-muted">{counts[i]} {counts[i] === 1 ? "product" : "products"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
