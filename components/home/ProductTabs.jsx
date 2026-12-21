"use client";
// AR: تبويبات منتجات: الأقسام الثلاثة تصل من السيرفر جاهزة، وuseState يحدد التبويب الظاهر فقط. لا طلبات إضافية عند التبديل.
// EN: Product tabs: the three groups arrive ready from the server and useState only decides which one shows. No extra requests on switch.
import { useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";

export default function ProductTabs({ title, tabs }) {
  const [active, setActive] = useState(tabs[0].id);
  const tab = tabs.find((t) => t.id === active);

  return (
    <section className="wrap py-14 text-ink md:py-[4.5rem]">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line/80 pb-5">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">Considered essentials</p>
          <h2 className="font-display text-3xl tracking-tight md:text-[2.8rem]">{title}</h2>
        </div>
        <div role="tablist" aria-label={title} className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={t.id === active} aria-controls="tab-panel"
              onClick={() => setActive(t.id)}
              className={`rounded-full border px-4 py-2 text-[11px] font-medium tracking-wide transition duration-200 ${t.id === active ? "border-ink bg-ink text-paper shadow-sm" : "border-line bg-white/30 hover:border-ink hover:bg-white/70"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${tab.id}`} className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:mt-9 md:grid-cols-4 md:gap-x-6 md:gap-y-10">
        {tab.products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>

      <Link href={tab.href} className="mt-8 inline-flex items-center gap-2 text-[12px] font-medium tracking-wide underline decoration-line underline-offset-[5px] transition hover:text-pulse hover:decoration-pulse">{tab.cta}</Link>
    </section>
  );
}
