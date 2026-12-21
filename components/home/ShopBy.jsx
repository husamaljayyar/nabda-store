import Image from "next/image";
import Link from "next/link";
import { shopBy } from "@/data/site";
import { getFacet } from "@/server/queries/products";
import { shopHref } from "@/lib/format";

// AR: خيارات كل لوحة (عائلات العطور، أنواع الحركة) تُقرأ من المنتجات الموجودة فعلاً، فإذا أضفت منتجاً بعائلة جديدة ظهر خيارها وحده.
// EN: Each panel's options (fragrance families, movement types) are read from the products that exist, so adding a product with a new family adds its option by itself.
export default async function ShopBy() {
  const panels = await Promise.all(shopBy.map(async (p) => ({ ...p, options: await getFacet(p.kind, p.facet) })));

  return (
    <section className="wrap grid gap-4 py-12 text-ink md:grid-cols-2">
      {panels.map((p) => (
        <div key={p.title} className="overflow-hidden rounded-md border border-line bg-paper">
          <div className="relative aspect-[16/8] bg-ink">
            <Image src={p.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-right" />
          </div>
          <div className="p-6">
            <h2 className="font-display text-3xl">{p.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{p.text}</p>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {p.options.map((o) => (
                <li key={o.value}>
                  <Link href={shopHref({ kind: p.kind, [p.facet]: o.value })} className="flex items-center justify-between py-3 text-sm transition hover:text-pulse">
                    <span>{o.value}</span>
                    <span className="text-muted">{o.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </section>
  );
}
