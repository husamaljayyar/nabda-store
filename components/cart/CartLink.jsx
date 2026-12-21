"use client";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";

// AR: رابط السلة في الهيدر مع عدّاد. العدّاد لا يظهر قبل hydrated حتى لا يختلف HTML بين السيرفر والمتصفح.
// EN: The header cart link with a counter. The counter waits for hydrated so server and browser HTML match.
export default function CartLink() {
  const { totals, hydrated } = useCart();
  const count = hydrated ? totals.count : 0;
  return (
    <Link href="/cart" aria-label={count ? `Shopping bag, ${count} items` : "Shopping bag"} className="group relative inline-flex size-11 items-center justify-center rounded-full border border-line bg-white/55 text-ink shadow-[0_1px_2px_rgb(27_29_24/0.04)] transition duration-200 hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-offset-4">
      <span className="relative">
        <svg viewBox="0 0 24 24" className="size-[19px] transition-transform duration-200 group-hover:scale-105" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 016 0v2" />
        </svg>
        {count > 0 && <span className="absolute -end-1 -top-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-paper bg-pulse px-1 text-[9px] font-semibold leading-none text-white">{count}</span>}
      </span>
    </Link>
  );
}
