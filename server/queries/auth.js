import "server-only";
import { cookies } from "next/headers";
import { db } from "@/server/db";
import { findSessionUser, SESSION_COOKIE } from "@/server/services/auth";

export async function getCurrentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? findSessionUser(token) : null;
}


// AR: طلبات الحساب الحالي فقط. userId يأتي من الجلسة على الخادم، لا من معامل يرسله المتصفح.
// EN: Fetch only the current account's orders. userId comes from the server session, never from browser input.
export async function getMyOrders(userId, limit = 20) {
  const orders = await db.order.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
    select: {
      id: true,
      ref: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      total: true,
      createdAt: true,
      items: { select: { id: true, name: true, image: true, quantity: true, price: true } },
    },
  });

  return orders.map((order) => ({
    ...order,
    total: Number(order.total),
    createdAt: order.createdAt.toISOString(),
    createdAtLabel: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(order.createdAt),
    items: order.items.map((item) => ({ ...item, price: Number(item.price) })),
  }));
}
