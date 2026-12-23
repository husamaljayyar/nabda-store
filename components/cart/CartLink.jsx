"use client";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";

// AR: دائرة داخلية بلون الرمل تربط أيقونة السلة بصرياً بدائرة الأحرف في زر الحساب.
// EN: The inner sand circle visually ties the cart icon to the initials circle in the account control.
export default function CartLink() {
  const { totals, hydrated } = useCart();
  const count = hydrated ? totals.count : 0;

  return (
    <Link
      href="/cart"
      aria-label={count ? `Shopping bag, ${count} items` : "Shopping bag"}
      title="Shopping bag"
      className="group relative inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-white/70 text-ink shadow-[0_1px_2px_rgb(27_29_24/0.04)] transition duration-200 hover:border-ink hover:bg-sand/60 focus-visible:outline-offset-4"
    >
      <span className="relative grid size-9 place-items-center rounded-full bg-sand ring-1 ring-inset ring-line transition-colors duration-200 group-hover:bg-white/80">
        <svg
          viewBox="0 0 24 24"
          className="size-[19px] transition-transform duration-200 group-hover:scale-105"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 8h14l-1 12H6L5 8z" />
          <path d="M9 8V6a3 3 0 016 0v2" />
        </svg>
        {count > 0 && (
          <span className="absolute -end-1 -top-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-paper bg-pulse px-1 text-[9px] font-semibold leading-none text-white">
            {count}
          </span>
        )}
      </span>
    </Link>
  );
}
