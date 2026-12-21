import "server-only";
import { db } from "@/server/db";
import { specLine } from "@/lib/format";

export class CartError extends Error {}

export async function getCartItems(userId, client = db) {
  const rows = await client.cartItem.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: {
      quantity: true,
      product: {
        select: { slug: true, name: true, price: true, stock: true, image: true, kind: true, attributes: true },
      },
    },
  });

  return rows.map(({ quantity, product }) => ({
    slug: product.slug,
    name: product.name,
    price: Number(product.price),
    stock: product.stock,
    image: product.image,
    spec: specLine(product),
    qty: quantity,
  }));
}

export async function addCartItem(userId, slug, quantity) {
  await db.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { slug },
      select: { id: true, name: true, stock: true },
    });
    if (!product || product.stock < 1) throw new CartError("This item is unavailable.");

    const item = await tx.cartItem.upsert({
      where: { userId_productId: { userId, productId: product.id } },
      create: { userId, productId: product.id, quantity },
      update: { quantity: { increment: quantity } },
      select: { quantity: true },
    });
    if (item.quantity > product.stock) {
      throw new CartError(`Only ${product.stock} of ${product.name} are available.`);
    }
  });
}

export async function setCartItemQuantity(userId, slug, quantity) {
  await db.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { slug },
      select: { id: true, name: true, stock: true },
    });
    if (!product || quantity > product.stock) {
      throw new CartError(product ? `Only ${product.stock} of ${product.name} are available.` : "This item is unavailable.");
    }

    const { count } = await tx.cartItem.updateMany({
      where: { userId, productId: product.id },
      data: { quantity },
    });
    if (!count) throw new CartError("This item is no longer in your bag.");
  });
}

export async function removeCartItem(userId, slug) {
  const product = await db.product.findUnique({ where: { slug }, select: { id: true } });
  if (product) await db.cartItem.deleteMany({ where: { userId, productId: product.id } });
}
