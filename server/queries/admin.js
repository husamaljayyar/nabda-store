import "server-only";
import { db } from "@/server/db";

// AR: المنتجات في لوحة الإدارة؛ نحول Decimal إلى Number كي يصل إلى النماذج كقيمة بسيطة.
// EN: Admin product lookup; convert Decimal to Number so forms receive plain serializable values.
// AR: بيانات المنتج لنموذج الإدارة؛ حوّل Decimal إلى رقم عادي قبل تمريره إلى Client Component.
// EN: Product data for admin forms; convert Prisma Decimal to a plain number before crossing the client boundary.
export async function getAdminProduct(id) {
  const row = await db.product.findUnique({ where: { id } });
  return row ? { ...row, price: Number(row.price) } : null;
}

// AR: تفاصيل الطلب للإدارة فقط؛ الحماية تُفرض في تخطيط /admin قبل تشغيل الصفحة.
// EN: Admin-only order details; the /admin layout enforces access before this page is rendered.
export async function getAdminOrder(ref) {
  return db.order.findUnique({
    where: { ref },
    include: {
      items: { orderBy: { id: "asc" } },
      user: { select: { id: true, name: true, email: true } },
    },
  });
}

// AR: نجلب الحد الأدنى من بيانات العملاء، ولا نقرأ passwordHash أو رموز الجلسات مطلقاً.
// EN: Fetch only customer fields needed by the dashboard; never select password hashes or session tokens.
export async function getAdminCustomers({ customersOnly = false } = {}) {
  return db.user.findMany({
    where: customersOnly ? { role: "CUSTOMER" } : undefined,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      canManageProducts: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });
}

export async function getAdminSummary() {
  const [customers, admins, pendingOrders, paidOrders] = await Promise.all([
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.user.count({ where: { role: "ADMIN" } }),
    db.order.count({ where: { status: "PENDING" } }),
    db.order.count({ where: { status: { in: ["PAID", "SHIPPED"] } } }),
  ]);
  return { customers, admins, pendingOrders, paidOrders };
}


// AR: أحدث تغييرات الصلاحيات مع أسماء المنفذ والحساب المستهدف؛ لا تُعرض إلا لمالك المتجر.
// EN: Recent role changes with actor and target names; the route is restricted to the store owner.
export async function getRoleAuditLogs(limit = 100) {
  return db.roleAuditLog.findMany({
    take: limit,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: {
      actor: { select: { name: true, email: true } },
      target: { select: { name: true, email: true } },
    },
  });
}


// AR: سجل تفويضات إدارة المنتجات لمعرفة من منح الصلاحية أو سحبها ومتى.
// EN: Product access audit history records who granted or revoked this permission and when.
export async function getProductAccessAuditLogs(limit = 100) {
  return db.productAccessAuditLog.findMany({
    take: limit,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: {
      actor: { select: { name: true, email: true } },
      target: { select: { name: true, email: true, role: true } },
    },
  });
}
