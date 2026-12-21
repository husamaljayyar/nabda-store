import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/site";

// AR: العنصر الكبير يمتد على صفين (row-span-2) والعريض على عمودين (col-span-2) فتُملأ الشبكة بلا فراغ.
// EN: The large tile spans two rows (row-span-2) and wide tiles span two columns (col-span-2), so the grid fills with no gaps.
// AR: مكوّن عرض بسيط: يمرّ على المصفوفة بـ map ويعطي كل عنصر key فريداً ليتتبعه React عند التحديث.
// EN: Simple display component: maps over the array and gives each item a unique key so React can track it on updates.
export default function Categories() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-xs uppercase tracking-widest text-pulse">{categories.eyebrow}</p>
      <h2 className="mt-2 font-display text-4xl">{categories.title}</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3 md:grid-rows-2">
        {categories.items.map((c) => (
          <Link key={c.title} href={c.href}
            className={`group relative min-h-[220px] overflow-hidden rounded-md bg-ink ${c.large ? "md:row-span-2 md:min-h-[480px]" : ""} ${c.wide ? "md:col-span-2" : ""}`}>
            <Image src={c.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className={`object-cover transition duration-500 group-hover:scale-105 ${c.wide ? "object-right md:object-center" : ""}`} />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-paper">
              <p className="text-xs text-pulse-soft">{c.note}</p>
              <p className="mt-1 font-display text-3xl">{c.title} →</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
