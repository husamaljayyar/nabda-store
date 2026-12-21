// AR: منطق إنشاء الطلب. كل ما يخص السعر والمخزون يحدث على الخادم ولا نثق ببيانات الأسعار من المتصفح.
// EN: Order creation logic. Prices and stock are handled on the server; browser-supplied totals are never trusted.
import "server-only";
import { randomInt } from "node:crypto";
import { db } from "@/server/db";
import { cartTotals } from "@/lib/cart";
import { expireCardReservations } from "@/server/services/payments/orders";

export class OrderError extends Error {}

const newRef = () => `NB-${randomInt(100000, 1000000)}`;

export async function placeOrder({ userId, customer, paymentMethod, checkoutRequestId }) {
  if (paymentMethod !== "CASH_ON_DELIVERY" && paymentMethod !== "CARD") {
    throw new OrderError("Choose a supported payment method.");
  }
  if (!/^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(checkoutRequestId ?? "")) {
    throw new OrderError("This checkout session is invalid. Refresh checkout and try again.");
  }

  // Release any legacy card holds before checking stock for a new order.
  await expireCardReservations();

  const existing = await db.order.findUnique({ where: { checkoutRequestId }, include: { items: true } });
  if (existing) return existingCheckoutResult(existing, userId, paymentMethod);

  if (paymentMethod === "CARD") {
    const activeCardOrder = await db.order.findFirst({
      where: {
        userId,
        paymentMethod: "CARD",
        paymentStatus: { in: ["PENDING", "DECLINED", "REVIEW"] },
        inventoryReservation: "RESERVED",
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    if (activeCardOrder) return existingCheckoutResult(activeCardOrder, userId, paymentMethod);
  }

  for (let attempt = 1; ; attempt++) {
    try {
      return await createOnce(userId, customer, paymentMethod, checkoutRequestId);
    } catch (error) {
      if (error?.code === "P2002") {
        const duplicate = await db.order.findUnique({ where: { checkoutRequestId }, include: { items: true } });
        if (duplicate) return existingCheckoutResult(duplicate, userId, paymentMethod);
        if (paymentMethod === "CARD") {
          const activeCardOrder = await db.order.findFirst({
            where: {
              userId,
              paymentMethod: "CARD",
              paymentStatus: { in: ["PENDING", "DECLINED", "REVIEW"] },
              inventoryReservation: "RESERVED",
            },
            include: { items: true },
            orderBy: { createdAt: "desc" },
          });
          if (activeCardOrder) return existingCheckoutResult(activeCardOrder, userId, paymentMethod);
        }
      }
      if (error?.code === "P2002" && attempt < 3) continue;
      throw error;
    }
  }
}

function existingCheckoutResult(order, userId, paymentMethod) {
  if (order.userId !== userId || order.paymentMethod !== paymentMethod) {
    throw new OrderError("This checkout request was already used. Refresh checkout and try again.");
  }
  if (order.status === "CANCELLED" || order.paymentStatus === "CANCELED") {
    throw new OrderError("This checkout session has expired. Refresh checkout to try again.");
  }
  return orderResult(order);
}

function orderResult(order) {
  return {
    ref: order.ref,
    token: order.token,
    slugs: order.items.map((item) => item.slug),
    order: {
      ref: order.ref,
      token: order.token,
      email: order.email,
      firstName: order.firstName,
      lastName: order.lastName,
      address: order.address,
      city: order.city,
      postal: order.postal,
      country: order.country,
      phone: order.phone,
      total: Number(order.total),
      paymentStatus: order.paymentStatus,
    },
  };
}

function createOnce(userId, customer, paymentMethod, checkoutRequestId) {
  return db.$transaction(async (tx) => {
    const cartItems = await tx.cartItem.findMany({
      where: { userId },
      include: { product: true },
      orderBy: { productId: "asc" },
    });
    if (!cartItems.length) throw new OrderError("Your shopping bag is empty.");

    const lines = [];
    for (const cartItem of cartItems) {
      const product = cartItem.product;
      const quantity = cartItem.quantity;
      const { count } = await tx.product.updateMany({
        where: { id: product.id, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (count === 0) {
        const fresh = await tx.product.findUnique({ where: { id: product.id }, select: { stock: true } });
        throw new OrderError(fresh?.stock > 0 ? `Only ${fresh.stock} left of ${product.name}.` : `${product.name} just sold out.`);
      }
      lines.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: Number(product.price),
        quantity,
      });
    }

    const totals = cartTotals(lines.map((line) => ({ price: line.price, qty: line.quantity })));
    const isCard = paymentMethod === "CARD";
    const order = await tx.order.create({
      data: {
        ref: newRef(),
        userId,
        checkoutRequestId,
        ...customer,
        subtotal: totals.subtotal,
        shipping: totals.shipping,
        total: totals.total,
        paymentMethod,
        paymentStatus: isCard ? "PENDING" : "NOT_REQUIRED",
        paymentProvider: isCard ? "AUTHORIZE_NET" : null,
        paymentExpiresAt: isCard ? new Date(Date.now() + 20 * 60 * 1000) : null,
        inventoryReservation: isCard ? "RESERVED" : "NONE",
        items: { create: lines },
      },
    });

    if (!isCard) await tx.cartItem.deleteMany({ where: { userId } });

    return orderResult({ ...order, items: lines });
  });
}
