"use server";

import { getCurrentUser } from "@/server/queries/auth";
import {
  addCartItem as addCartItemService,
  CartError,
  getCartItems,
  removeCartItem as removeCartItemService,
  setCartItemQuantity,
} from "@/server/services/cart";
import { addToBagSchema, removeFromBagSchema, updateBagQuantitySchema } from "@/server/validators/cart";

const signInRequired = {
  ok: false,
  requiresSignIn: true,
  message: "Sign in to manage your shopping bag.",
};

async function updateCart(userId, change) {
  try {
    await change();
  } catch (error) {
    if (error instanceof CartError) return { ok: false, message: error.message };
    throw error;
  }

  return { ok: true, items: await getCartItems(userId) };
}

export async function loadCart() {
  const user = await getCurrentUser();
  if (!user) return { user: null, items: [] };
  return { user, items: await getCartItems(user.id) };
}

export async function addToBag(rawSlug, rawQuantity) {
  const parsed = addToBagSchema.safeParse({ slug: rawSlug, quantity: rawQuantity });
  if (!parsed.success) return { ok: false, message: "Choose a valid item and quantity." };

  const user = await getCurrentUser();
  if (!user) return signInRequired;

  return updateCart(user.id, () => addCartItemService(user.id, parsed.data.slug, parsed.data.quantity));
}

export async function updateBagQuantity(rawSlug, rawQuantity) {
  const parsed = updateBagQuantitySchema.safeParse({ slug: rawSlug, quantity: rawQuantity });
  if (!parsed.success) return { ok: false, message: "Choose a valid quantity." };

  const user = await getCurrentUser();
  if (!user) return signInRequired;

  return updateCart(user.id, () => setCartItemQuantity(user.id, parsed.data.slug, parsed.data.quantity));
}

export async function removeFromBag(rawSlug) {
  const parsed = removeFromBagSchema.safeParse({ slug: rawSlug });
  if (!parsed.success) return { ok: false, message: "Choose a valid item." };

  const user = await getCurrentUser();
  if (!user) return signInRequired;

  return updateCart(user.id, () => removeCartItemService(user.id, parsed.data.slug));
}
