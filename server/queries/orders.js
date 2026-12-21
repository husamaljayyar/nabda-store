// AR: قراءة الطلبات. صفحة التأكيد تحتاج رقم الطلب ومفتاحه السري معاً: الرقم وحده قصير ويمكن تخمينه، فلا نكشف اسم أحد وعنوانه به.
// EN: Reading orders. The confirmation page needs the order number and its secret key together: the number alone is short and guessable, so it never exposes someone's name and address.
import "server-only";
import { db } from "@/server/db";

// AR: findFirst = أول صف يطابق الشرط (أو null). نستعمله لأن (ref + token) ليسا مفتاحاً فريداً مركباً. include = جلب السطور المرتبطة معه.
// EN: findFirst = the first row matching the condition (or null). Used because (ref + token) isn't a compound unique key. include = also fetch the related lines.
export async function getOrderForConfirmation(ref, token) {
  if (typeof ref !== "string" || typeof token !== "string") return null;
  return db.order.findFirst({ where: { ref, token }, include: { items: { orderBy: { id: "asc" } } } });
}

// AR: أحدث الطلبات للوحة التحكم. _count يعدّ السطور داخل القاعدة دون جلبها.
// EN: The newest orders for the admin. _count counts the lines inside the database without fetching them.
export async function getRecentOrders(limit) {
  return db.order.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    ...(limit && { take: limit }),
    include: { _count: { select: { items: true } } },
  });
}

// AR: aggregate = حساب مجموع أو عدد داخل القاعدة بجملة واحدة. الإيراد يستثني الطلبات المستردّة (not).
// EN: aggregate = compute a sum or count inside the database in one statement. Revenue excludes refunded orders (not).
export async function getOrderStats() {
  const [all, paying] = await Promise.all([
    db.order.count(),
    db.order.aggregate({ _sum: { total: true }, where: { status: { in: ["PAID", "SHIPPED"] } } }),
  ]);
  return { orders: all, revenue: paying._sum.total ?? 0 };
}
