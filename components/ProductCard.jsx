import Image from "next/image";
import Link from "next/link";
import { formatPrice, specLine, tagLabel, kindLabel } from "@/lib/format";
import QuickAddButton from "@/components/cart/QuickAddButton";

// AR: علامات صغيرة داخل الملصقات الفارغة للزجاجات، وليست كتابة فوق مساحة الصورة.
// EN: Small Nabda marks sit inside blank bottle labels, not across the product photographs.
const BOTTLE_LABELS = {
  "cedar-studio": { product: "CEDAR STUDIO", left: "39%", top: "48%", width: "22%", height: "13%" },
  "citrus-veil": { product: "CITRUS VEIL", left: "38%", top: "48%", width: "24%", height: "13%" },
};

export default function ProductCard({ product }) {
  const low = product.stock > 0 && product.stock <= 5;
  const bottleLabel = BOTTLE_LABELS[product.slug];
  const cardSurface = product.kind === "PERFUME" ? "bg-[#e9e0d3]" : "bg-[#e3e0d9]";

  return (
    <article className="group/product min-w-0">
      <div className={"relative isolate overflow-hidden rounded-[1.05rem] " + cardSurface + " shadow-[inset_0_0_0_1px_rgb(27_29_24/0.04)]"}>
        <Link href={"/products/" + product.slug} aria-label={product.name + ", " + formatPrice(product.price) + ". View product details."} className="relative block aspect-[4/5] overflow-hidden focus-visible:outline-offset-[-4px]">
          <Image
            src={product.image}
            alt={product.name + " product photograph"}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 25vw, 50vw"
            style={{ objectPosition: product.slug === "citrus-veil" ? "center 54%" : "center" }}
            className="object-cover transition-transform duration-700 ease-out group-hover/product:scale-[1.04] motion-reduce:transition-none"
          />
          {bottleLabel && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute z-[2] flex flex-col items-center justify-center border border-[#cfc1ac]/80 bg-[#f2eadc]/95 px-1 text-center text-[#62503d] shadow-[0_1px_3px_rgb(40_30_20/0.12)]"
              style={{ left: bottleLabel.left, top: bottleLabel.top, width: bottleLabel.width, height: bottleLabel.height }}
            >
              <span className="text-[5px] font-bold leading-none tracking-[0.16em]">NABDA</span>
              <span className="mt-0.5 text-[4px] font-medium leading-none tracking-[0.04em]">{bottleLabel.product}</span>
            </span>
          )}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1b1d18]/15 to-transparent opacity-70" />
          {product.tag && (
            <span className="absolute start-3 top-3 rounded-full border border-white/40 bg-paper/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur-sm">
              {tagLabel[product.tag] ?? product.tag}
            </span>
          )}
        </Link>
        <div className="absolute bottom-3 end-3 z-10">
          <QuickAddButton item={product} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted">
            Nabda <span className="mx-1 text-line">/</span> {kindLabel[product.kind]}
          </p>
          <Link href={"/products/" + product.slug} className="mt-1 block font-display text-[1.12rem] leading-tight tracking-[-0.01em] transition-colors hover:text-pulse focus-visible:text-pulse">
            {product.name}
          </Link>
        </div>
        <p className="pt-3 text-[13px] font-semibold tabular-nums tracking-tight text-ink">{formatPrice(product.price)}</p>
        <p className="col-span-2 text-[11px] leading-6 text-muted">{specLine(product)}</p>
        {low && <p className="col-span-2 mt-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-pulse">Only {product.stock} left</p>}
      </div>
    </article>
  );
}
