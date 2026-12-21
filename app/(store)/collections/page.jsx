import Image from "next/image";
import Link from "next/link";
import { countProducts } from "@/server/queries/products";
import { images } from "@/data/images";

export const metadata = {
  title: "Collections",
  description: "Browse Nabda watches, fragrances, new arrivals and considered gifts by collection.",
};

const collections = [
  {
    id: "watches",
    eyebrow: "Timekeeping",
    title: "Watches",
    text: "Quiet dials, useful proportions and considered details for everyday wear.",
    image: images.sections.watches,
    alt: "A considered selection of watches arranged for product photography",
    href: "/shop?kind=WATCH",
    filters: { kind: "WATCH" },
  },
  {
    id: "fragrances",
    eyebrow: "Scent wardrobe",
    title: "Fragrances",
    text: "Small-batch compositions, from clean musk and bright citrus to warm woods.",
    image: images.sections.heroFragrances,
    alt: "Glass fragrance bottles arranged in natural light",
    href: "/shop?kind=PERFUME",
    filters: { kind: "PERFUME" },
  },
  {
    id: "new",
    eyebrow: "Just arrived",
    title: "New in",
    text: "The latest additions to the collection, selected for the season ahead.",
    image: images.products["cedar-studio"],
    alt: "A fragrance bottle on a warm wooden surface",
    href: "/shop?tag=NEW",
    filters: { tag: "NEW" },
  },
  {
    id: "gifts",
    eyebrow: "A thoughtful gesture",
    title: "Gifts under $250",
    text: "A considered fragrance is an easy gift to make personal.",
    image: images.sections.giftBanner,
    alt: "A perfume bottle styled with a wooden gift box",
    href: "/shop?max=250",
    filters: { max: 250 },
  },
];

export default async function CollectionsPage() {
  const counts = await Promise.all(collections.map((collection) => countProducts(collection.filters)));
  return (
    <main id="main" className="wrap py-12 md:py-16">
      <header className="max-w-3xl border-b border-line pb-8 md:pb-10">
        <p className="text-xs uppercase tracking-[0.2em] text-pulse">Browse Nabda</p>
        <h1 className="mt-3 font-display text-5xl leading-[0.98] md:text-7xl">Collections, considered.</h1>
        <p className="mt-5 max-w-2xl leading-7 text-muted">Start with what you are looking for, or follow a mood. Every collection is a useful route into the same small, carefully edited catalogue.</p>
      </header>

      <section aria-label="Shop collections" className="mt-8 grid gap-5 sm:grid-cols-2">
        {collections.map((collection, index) => (
          <Link key={collection.id} href={collection.href} className="group grid overflow-hidden border border-line bg-paper md:grid-cols-[1fr_1fr]">
            <div className={`grain relative min-h-64 bg-sand ${index % 2 === 1 ? "md:order-2" : ""}`}>
              <Image src={collection.image} alt={collection.alt} fill sizes="(min-width: 768px) 25vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.025]" />
            </div>
            <div className="flex flex-col items-start justify-center p-6 md:p-7">
              <p className="text-[10px] uppercase tracking-[0.16em] text-pulse">{collection.eyebrow}</p>
              <h2 className="mt-2 font-display text-3xl leading-tight md:text-4xl">{collection.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{collection.text}</p>
              <div className="mt-6 flex w-full items-center justify-between gap-3 border-t border-line pt-4 text-sm">
                <span>{counts[index]} {counts[index] === 1 ? "piece" : "pieces"}</span>
                <span className="underline underline-offset-4 transition group-hover:text-pulse">Explore collection ↗</span>
              </div>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
