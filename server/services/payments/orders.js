import "server-only";
import { db } from "@/server/db";
import { createHostedPaymentSession } from "@/server/services/payments/authorize-net";
import { classifyAuthorizeNetTransaction } from "@/server/services/payments/authorize-net-outcome";

export class PaymentSessionInProgressError extends Error {}

export async function getOrCreateHostedPaymentSession({ ref, token }) {
  const order = await db.order.findFirst({
    where: { ref, token, paymentMethod: "CARD", paymentProvider: "AUTHORIZE_NET" },
  });
  if (!order || order.inventoryReservation !== "RESERVED" || !["PENDING", "DECLINED"].includes(order.paymentStatus)) {
    throw new Error("This card payment is no longer available.");
  }

  const now = new Date();
  if (order.hostedPaymentToken && order.hostedPaymentTokenExpiresAt > now) {
    return order.hostedPaymentToken;
  }

  const claimAt = now;
  const staleClaimBefore = new Date(now.getTime() - 30_000);
  const claimed = await db.order.updateMany({
    where: {
      id: order.id,
      inventoryReservation: "RESERVED",
      paymentStatus: { in: ["PENDING", "DECLINED"] },
      AND: [
        {
          OR: [
            { hostedPaymentTokenExpiresAt: null },
            { hostedPaymentTokenExpiresAt: { lte: now } },
          ],
        },
        {
          OR: [
            { hostedPaymentTokenCreatingAt: null },
            { hostedPaymentTokenCreatingAt: { lt: staleClaimBefore } },
          ],
        },
      ],
    },
    data: {
      hostedPaymentToken: null,
      hostedPaymentTokenExpiresAt: null,
      hostedPaymentTokenCreatingAt: claimAt,
    },
  });

  if (!claimed.count) {
    const latest = await db.order.findUnique({ where: { id: order.id } });
    if (latest?.hostedPaymentToken && latest.hostedPaymentTokenExpiresAt > now) {
      return latest.hostedPaymentToken;
    }
    throw new PaymentSessionInProgressError("Your secure payment session is already being prepared. Please wait a moment.");
  }

  try {
    const hostedToken = await createHostedPaymentSession(order);
    const saved = await db.order.updateMany({
      where: {
        id: order.id,
        hostedPaymentTokenCreatingAt: claimAt,
        inventoryReservation: "RESERVED",
        paymentStatus: { in: ["PENDING", "DECLINED"] },
      },
      data: {
        hostedPaymentToken: hostedToken,
        hostedPaymentTokenExpiresAt: new Date(Date.now() + 14 * 60 * 1000),
        hostedPaymentTokenCreatingAt: null,
      },
    });
    if (!saved.count) throw new Error("The card payment session changed while it was being prepared.");
    return hostedToken;
  } catch (error) {
    await db.order.updateMany({
      where: { id: order.id, hostedPaymentTokenCreatingAt: claimAt },
      data: { hostedPaymentTokenCreatingAt: null },
    });
    throw error;
  }
}

async function restoreOrderInventory(tx, order) {
  for (const item of order.items) {
    await tx.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity } },
    });
  }
}

export async function cancelCardOrder({ ref, token }) {
  if (!ref || !token) return false;
  return db.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { ref, token, paymentMethod: "CARD" },
      include: { items: true },
    });
    if (!order || order.paymentStatus === "PAID" || order.paymentStatus === "REFUNDED") return false;
    if (order.inventoryReservation !== "RESERVED") return false;

    const changed = await tx.order.updateMany({
      where: { id: order.id, inventoryReservation: "RESERVED", paymentStatus: { in: ["PENDING", "DECLINED"] } },
      data: {
        status: "CANCELLED",
        paymentStatus: "CANCELED",
        inventoryReservation: "RELEASED",
        paymentExpiresAt: null,
        hostedPaymentToken: null,
        hostedPaymentTokenExpiresAt: null,
        hostedPaymentTokenCreatingAt: null,
        paymentUpdatedAt: new Date(),
      },
    });
    if (!changed.count) return false;
    await restoreOrderInventory(tx, order);
    return true;
  });
}

export async function expireCardReservations() {
  const now = new Date();
  return db.$transaction(async (tx) => {
    const expired = await tx.order.findMany({
      where: {
        paymentMethod: "CARD",
        paymentStatus: { in: ["PENDING", "DECLINED"] },
        inventoryReservation: "RESERVED",
        paymentExpiresAt: { lte: now },
      },
      include: { items: true },
      orderBy: { id: "asc" },
      take: 100,
    });

    let released = 0;
    for (const order of expired) {
      const changed = await tx.order.updateMany({
        where: { id: order.id, inventoryReservation: "RESERVED", paymentStatus: { in: ["PENDING", "DECLINED"] } },
        data: {
          status: "CANCELLED",
          paymentStatus: "CANCELED",
          inventoryReservation: "RELEASED",
          paymentExpiresAt: null,
          hostedPaymentToken: null,
          hostedPaymentTokenExpiresAt: null,
          hostedPaymentTokenCreatingAt: null,
          paymentUpdatedAt: now,
        },
      });
      if (!changed.count) continue;
      await restoreOrderInventory(tx, order);
      released += 1;
    }
    return released;
  });
}

export async function applyAuthorizeNetTransaction({ transaction, transactionId }) {
  const invoiceNumber = transaction?.order?.invoiceNumber;
  if (!invoiceNumber || typeof invoiceNumber !== "string") return { handled: false, reason: "MISSING_INVOICE" };

  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { ref: invoiceNumber }, include: { items: true } });
    if (!order || order.paymentMethod !== "CARD" || order.paymentProvider !== "AUTHORIZE_NET") {
      return { handled: false, reason: "ORDER_NOT_FOUND" };
    }

    const outcome = classifyAuthorizeNetTransaction({ transaction, order, transactionId });
    if (outcome.status === "PAID") {
      // Claim the reservation atomically. A cancel/expiry request racing with this
      // webhook must not release stock after a successful charge (or vice versa).
      const committed = await tx.order.updateMany({
        where: {
          id: order.id,
          inventoryReservation: "RESERVED",
          paymentStatus: { in: ["PENDING", "DECLINED", "REVIEW"] },
        },
        data: {
          status: "PAID",
          paymentStatus: "PAID",
          paymentTransactionId: String(transactionId),
          paymentExpiresAt: null,
          hostedPaymentToken: null,
          hostedPaymentTokenExpiresAt: null,
          hostedPaymentTokenCreatingAt: null,
          inventoryReservation: "COMMITTED",
          paymentUpdatedAt: new Date(),
        },
      });

      if (committed.count) {
        // The card order's cart remains intact until payment is verified. Delete only
        // rows whose quantities still match the purchased snapshot, preserving any
        // cart changes the customer made in another tab while paying.
        if (order.userId) {
          for (const item of order.items) {
            await tx.cartItem.deleteMany({
              where: { userId: order.userId, productId: item.productId, quantity: item.quantity },
            });
          }
        }
        return { handled: true, reason: "PAID" };
      }

      const latest = await tx.order.findUnique({ where: { id: order.id } });
      if (latest?.paymentStatus === "PAID" && latest.paymentTransactionId === String(transactionId)) {
        return { handled: true, reason: "ALREADY_PAID" };
      }
      if (latest?.inventoryReservation === "RELEASED" || latest?.paymentStatus === "CANCELED") {
        // A successful charge after cancellation/expiry needs manual review/refund.
        await tx.order.update({
          where: { id: order.id },
          data: { paymentStatus: "REVIEW", paymentTransactionId: String(transactionId), paymentUpdatedAt: new Date() },
        });
        return { handled: true, reason: "LATE_SUCCESS_REQUIRES_REVIEW" };
      }
      return { handled: false, reason: "ORDER_STATE_CHANGED" };
    }

    if (outcome.status === "REVIEW") {
      await tx.order.updateMany({
        where: {
          id: order.id,
          paymentStatus: { in: ["PENDING", "DECLINED", "REVIEW"] },
          inventoryReservation: "RESERVED",
        },
        data: {
          paymentStatus: "REVIEW",
          paymentTransactionId: String(transactionId),
          hostedPaymentToken: null,
          hostedPaymentTokenExpiresAt: null,
          hostedPaymentTokenCreatingAt: null,
          paymentUpdatedAt: new Date(),
        },
      });
      return { handled: true, reason: "HELD" };
    }

    if (outcome.status === "DECLINED") {
      await tx.order.updateMany({
        where: {
          id: order.id,
          paymentStatus: { in: ["PENDING", "DECLINED", "REVIEW"] },
          inventoryReservation: "RESERVED",
        },
        data: {
          paymentStatus: "DECLINED",
          paymentTransactionId: String(transactionId),
          hostedPaymentToken: null,
          hostedPaymentTokenExpiresAt: null,
          hostedPaymentTokenCreatingAt: null,
          paymentUpdatedAt: new Date(),
        },
      });
      return { handled: true, reason: "DECLINED" };
    }

    return { handled: false, reason: outcome.reason };
  });
}
