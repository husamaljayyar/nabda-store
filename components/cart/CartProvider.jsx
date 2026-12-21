"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cartTotals } from "@/lib/cart";
import { addToBag, loadCart, removeFromBag, updateBagQuantity } from "@/server/actions/cart";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [user, setUser] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState("");
  const pathname = usePathname();

  const refresh = useCallback(async () => {
    setHydrated(false);
    setItems([]);
    setUser(null);
    setLoadError("");

    try {
      const result = await loadCart();
      setItems(result.items);
      setUser(result.user);
    } catch (error) {
      console.error("Could not load the signed-in user's shopping bag.", error);
      setLoadError("Your shopping bag could not be loaded. Please try again.");
      setUser(null);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [pathname, refresh]);

  const add = async (slug, quantity) => {
    const result = await addToBag(slug, quantity);
    if (result.ok) setItems(result.items);
    if (result.requiresSignIn) {
      setItems([]);
      setUser(null);
    }
    return result;
  };

  const setQty = async (slug, quantity) => {
    const result = await updateBagQuantity(slug, quantity);
    if (result.ok) setItems(result.items);
    if (result.requiresSignIn) {
      setItems([]);
      setUser(null);
    }
    return result;
  };

  const remove = async (slug) => {
    const result = await removeFromBag(slug);
    if (result.ok) setItems(result.items);
    if (result.requiresSignIn) {
      setItems([]);
      setUser(null);
    }
    return result;
  };

  const clear = () => setItems([]);

  const value = {
    items,
    user,
    authenticated: Boolean(user),
    hydrated,
    loadError,
    totals: cartTotals(items),
    add,
    setQty,
    remove,
    clear,
    refresh,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
