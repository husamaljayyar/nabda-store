"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import QtyStepper from "@/components/cart/QtyStepper";

export default function AddToCart({ item }) {
  const { add, hydrated } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState("");
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [pending, startTransition] = useTransition();

  if (item.stock === 0) return <button type="button" disabled className="btn btn-dark mt-8 w-full">Currently unavailable</button>;

  function handleAdd() {
    setAdded(false);
    setMessage("");
    setRequiresSignIn(false);
    startTransition(async () => {
      const result = await add(item.slug, qty);
      if (!result.ok) {
        setMessage(result.message);
        setRequiresSignIn(Boolean(result.requiresSignIn));
        return;
      }
      setAdded(true);
    });
  }

  return (
    <div className="mt-8">
      <div className="flex items-center gap-4">
        <QtyStepper value={qty} max={item.stock} onChange={(v) => { setQty(v); setAdded(false); }} disabled={!hydrated || pending} />
        <button type="button" onClick={handleAdd} disabled={!hydrated || pending} className="btn btn-dark flex-1 disabled:opacity-60">
          {pending ? "Adding…" : "Add to cart"}
        </button>
      </div>
      {message && (
        <p role="alert" className="mt-4 rounded-md border border-pulse/30 bg-pulse/10 p-3 text-sm text-ink">
          {message} {requiresSignIn && <Link href="/account" className="font-medium underline underline-offset-4">Sign in</Link>}
        </p>
      )}
      {added && <p className="mt-3 text-sm text-olive" role="status">Added to your bag. <Link href="/cart" className="underline underline-offset-4">View bag</Link></p>}
    </div>
  );
}
