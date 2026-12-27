"use client";
import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import QtyStepper from "@/components/cart/QtyStepper";
import { OrderTotals, ShippingBar } from "@/components/cart/OrderTotals";
import { formatPrice } from "@/lib/format";

export default function CartView() {
  const { items, totals, hydrated, authenticated, loadError, refresh, setQty, remove } = useCart();
  const [message, setMessage] = useState("");
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!hydrated) return <div className="mt-8 h-64 animate-pulse rounded-md bg-sand" aria-hidden="true" />;

  if (loadError) {
    return (
      <div role="alert" className="rounded-md border border-pulse/30 bg-pulse/10 p-5 text-sm">
        <p>{loadError}</p>
        <button type="button" onClick={() => void refresh()} className="mt-3 underline underline-offset-4">Try again</button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center py-12 text-center">
        <img src="/animations/empty-bag.svg" alt="" width="140" height="140" />
        <h1 className="mt-4 font-display text-4xl">Your bag is empty</h1>
        <p className="mt-2 text-muted">{authenticated ? "Add a watch or a fragrance and it will show up here." : "Sign in before adding a watch or a fragrance."}</p>
        {!authenticated && <Link href="/account" className="btn btn-line mt-4">Sign in</Link>}
        <Link href="/shop" className="btn btn-dark mt-6">Continue shopping</Link>
      </div>
    );
  }

  const updateQuantity = (slug, quantity) => startTransition(async () => {
    setMessage("");
    setRequiresSignIn(false);
    const result = await setQty(slug, quantity);
    if (!result.ok) {
      setMessage(result.message);
      setRequiresSignIn(Boolean(result.requiresSignIn));
    }
  });

  const removeItem = (slug) => startTransition(async () => {
    setMessage("");
    setRequiresSignIn(false);
    const result = await remove(slug);
    if (!result.ok) {
      setMessage(result.message);
      setRequiresSignIn(Boolean(result.requiresSignIn));
    }
  });

  return (
    <>
      <h1 className="font-display text-4xl">Your bag</h1>
      {message && (
        <p role="alert" className="mt-4 rounded-md border border-pulse/30 bg-pulse/10 p-4 text-sm">
          {message} {requiresSignIn && <Link href="/account" className="font-medium underline underline-offset-4">Sign in</Link>}
        </p>
      )}
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.7fr_1fr]">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <li key={i.slug} className="flex gap-4 py-5">
              <Link href={`/products/${i.slug}`} className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded bg-sand">
                <Image src={i.image} alt={i.name} fill sizes="96px" className="object-cover" />
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <Link href={`/products/${i.slug}`} className="font-display text-xl transition hover:text-pulse">{i.name}</Link>
                  <p className="text-sm text-muted">{i.spec}</p>
                  <button type="button" onClick={() => removeItem(i.slug)} disabled={pending} className="mt-2 text-sm text-muted underline underline-offset-4 transition hover:text-ink disabled:opacity-50">Remove</button>
                </div>
                <div className="flex items-center gap-5 sm:flex-col sm:items-end">
                  <QtyStepper value={i.qty} max={i.stock} onChange={(v) => updateQuantity(i.slug, v)} label={`Quantity of ${i.name}`} disabled={pending} />
                  <span className="text-sm font-medium">{formatPrice(i.price * i.qty)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit space-y-6 rounded-md bg-sand/60 p-6 lg:sticky lg:top-28">
          <ShippingBar totals={totals} />
          <OrderTotals totals={totals} />
          <Link href="/checkout" className="btn btn-dark w-full">Checkout</Link>
          <Link href="/shop" className="inline-flex min-h-11 w-full items-center justify-center text-sm underline underline-offset-4 transition hover:text-pulse">Continue shopping</Link>
        </aside>
      </div>
    </>
  );
}
