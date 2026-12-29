"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";

export default function QuickAddButton({ item }) {
  const { add, hydrated } = useCart();
  const [pending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState("");
  const [requiresSignIn, setRequiresSignIn] = useState(false);

  const unavailable = item.stock <= 0;

  function handleAdd() {
    setMessage("");
    setRequiresSignIn(false);
    setAdded(false);
    startTransition(async () => {
      const result = await add(item.slug, 1);
      if (!result?.ok) {
        setMessage(result?.message || "Could not add this item.");
        setRequiresSignIn(Boolean(result?.requiresSignIn));
        return;
      }
      setAdded(true);
    });
  }

  return (
    <div className="relative flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={handleAdd}
        disabled={!hydrated || pending || unavailable}
        aria-label={unavailable ? `${item.name} is unavailable` : `Quick add ${item.name} to bag`}
        title={unavailable ? "Currently unavailable" : "Quick add to bag"}
        className="group/quick-add inline-flex size-11 items-center justify-center rounded-full bg-transparent p-0 transition-transform duration-200 hover:scale-105 focus-visible:outline-offset-2 md:opacity-0 md:translate-y-1 md:group-hover/product:translate-y-0 md:group-hover/product:opacity-100 md:group-focus-within/product:translate-y-0 md:group-focus-within/product:opacity-100 motion-reduce:transform-none motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span className="grid size-9 place-items-center rounded-full border border-white/75 bg-paper text-ink shadow-[0_5px_18px_rgb(27_29_24/0.17)] transition-colors duration-200 group-hover/quick-add:bg-ink group-hover/quick-add:text-paper group-focus-visible/quick-add:bg-ink group-focus-visible/quick-add:text-paper">
          {pending ? (
            <span className="size-4 animate-spin rounded-full border-2 border-current border-e-transparent motion-reduce:animate-none" aria-hidden="true" />
          ) : added ? (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          )}
        </span>
      </button>
      {message && (
        <span role="status" className="max-w-44 rounded-md border border-line bg-paper px-2.5 py-1.5 text-right text-[10px] leading-[1.6] text-ink shadow-lg">
          {requiresSignIn ? <><Link href="/account" className="underline underline-offset-2">Sign in</Link> to add this item.</> : message}
        </span>
      )}
      {added && <span role="status" className="rounded-full bg-paper/95 px-2.5 py-1 text-[10px] font-medium text-olive shadow">Added to bag</span>}
    </div>
  );
}
