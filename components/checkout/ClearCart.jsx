"use client";
// The order action removes database cart rows; this clears the already-loaded client state.
import { useEffect } from "react";
import { useCart } from "@/components/cart/CartProvider";

export default function ClearCart() {
  const { items, hydrated, clear } = useCart();
  useEffect(() => {
    if (hydrated && items.length > 0) clear();
  }, [hydrated, items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
