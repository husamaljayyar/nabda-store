import Link from "next/link";
import { getProducts } from "@/server/queries/products";
import { shopHref, kindLabel } from "@/lib/format";
import ProductCard from "@/components/ProductCard";

export const metadata = { title: "Shop" };

const SORT_OPTIONS = [
  { value: undefined, label: "Featured" },
  { value: "new", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];
const FILTER_KEYS = ["kind", "tag", "family", "movement", "min", "max", "q"];
const TAG_TITLES = { NEW: "New in", LIMITED: "Limited edition" };

// AR: يأخذ أول قيمة إن كان المفتاح مكرراً في الرابط. EN: Takes the first value if a key is repeated in the URL.
const one = (v) => (Array.isArray(v) ? v[0] : v);

// AR: عنوان الصفحة من الفلاتر الفعالة. EN: The page title from the active filters.
function titleFor(f) {
  if (f.q) return `Results for “${f.q}”`;
  if (f.tag) return TAG_TITLES[f.tag] ?? "All products";
  if (f.family) return f.family;
  if (f.movement) return `${f.movement} watches`;
  if (f.kind) return f.kind === "WATCH" ? "Watches" : "Fragrances";
  if (f.max) return `Under $${f.max}`;
  return "All products";
}

// AR: نص صغير لكل فلتر فعّال ليظهر كشريحة يمكن إزالتها. EN: A short label per active filter, shown as a removable chip.
function chipLabel(key, value) {
  if (key === "kind") return kindLabel[value] ?? value;
  if (key === "tag") return TAG_TITLES[value] ?? value;
  if (key === "max") return `Up to $${value}`;
  if (key === "min") return `From $${value}`;
  if (key === "q") return `“${value}”`;
  return value;
}

// AR: searchParams تأتي من الرابط (?kind=WATCH). قراءتها تجعل الصفحة ديناميكية (تُنفَّذ عند كل طلب)،
//     لكن الفلترة تبقى قابلة للمشاركة والحفظ في المفضلة، بعكس useState. في Next 15 هي Promise، لذلك await.
// EN: searchParams come from the URL (?kind=WATCH). Reading them makes the page dynamic (runs per request),
//     but filters stay shareable and bookmarkable, unlike useState. In Next 15 it is a Promise, hence await.
export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;
  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, one(sp[k])]).filter(([, v]) => v));
  if (filters.kind && !kindLabel[filters.kind]) delete filters.kind; // AR: نتجاهل نوعاً غير معروف / EN: ignore an unknown kind
  const sort = SORT_OPTIONS.some((o) => o.value === one(sp.sort)) ? one(sp.sort) : undefined;

  const products = await getProducts({ ...filters, sort });
  const active = Object.entries(filters);

  const heading = titleFor(filters);
  const description = filters.kind === "WATCH"
    ? "Thoughtful proportions, reliable movements and details made to be worn every day."
    : filters.kind === "PERFUME"
      ? "Small-batch compositions built around woods, florals, skin musks and bright notes."
      : filters.q
        ? "Browse the pieces that match your search. Refine by collection or price to narrow the selection."
        : "Explore the full Nabda collection, from everyday fragrances to considered timepieces.";

  return (
    <main id="main" className="wrap py-10 md:py-14">
      <header className="grid gap-6 border-b border-line pb-8 md:grid-cols-[1fr_auto] md:items-end md:pb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-pulse">The collection</p>
          <h1 className="mt-3 font-display text-5xl leading-[0.98] md:text-7xl">{heading}</h1>
          <p className="mt-4 max-w-2xl leading-7 text-muted">{description}</p>
        </div>
        <p className="text-sm text-muted md:pb-1"><span className="font-medium text-ink">{products.length}</span> {products.length === 1 ? "piece" : "pieces"} in this selection</p>
      </header>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-line py-4">
        <div className="flex flex-wrap items-center gap-2">
          {[["All", undefined], ["Fragrances", "PERFUME"], ["Watches", "WATCH"]].map(([label, kind]) => (
            <Link key={label} href={kind ? shopHref({ ...filters, kind, sort }) : shopHref({ sort })}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm transition ${filters.kind === kind ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}>{label}</Link>
          ))}
          {active.filter(([k]) => k !== "kind").map(([k, v]) => (
            <Link key={k} href={shopHref({ ...filters, [k]: undefined, sort })} aria-label={`Remove filter ${chipLabel(k, v)}`}
              className="inline-flex min-h-11 items-center rounded-full bg-sand px-3 py-2 text-sm transition hover:bg-line">{chipLabel(k, v)} ×</Link>
          ))}
        </div>
        <nav aria-label="Sort" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span className="text-muted">Sort</span>
          {SORT_OPTIONS.map((o) => (
            <Link key={o.label} href={shopHref({ ...filters, sort: o.value })} aria-current={sort === o.value ? "true" : undefined}
              className={`inline-flex min-h-11 items-center underline-offset-4 ${sort === o.value ? "underline" : "text-muted hover:text-ink"}`}>{o.label}</Link>
          ))}
        </nav>
      </div>

      {products.length === 0 ? (
        <div className="py-20">
          <p className="font-display text-2xl">No products match these filters.</p>
          <Link href="/shop" className="mt-4 inline-block text-sm underline underline-offset-4">Clear filters</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  );
}
