// AR: ثوابت لوحة التحكم (التنقل وألوان الحالات). الطلبات والمنتجات نفسها تأتي من القاعدة.
// EN: Admin constants (navigation and status colours). The orders and products themselves come from the database.
export const adminNav = [
  { label: "Overview", href: "/admin", permission: "dashboard.view" },
  { label: "Products", href: "/admin/products", permission: "products.view" },
  { label: "Orders", href: "/admin/orders", permission: "orders.view" },
  { label: "Accounts & permissions", href: "/admin/customers", permission: "customers.view" },
  { label: "Access audit", href: "/admin/role-audit", permission: "roles.manage" },
];

// AR: مفاتيح الحالات هي نفس قيم enum OrderStatus في القاعدة. EN: The keys are the same values as the OrderStatus enum in the database.
export const statusLabel = { PENDING: "Pending", PAID: "Paid", SHIPPED: "Shipped", REFUNDED: "Refunded", CANCELLED: "Canceled" };

export const statusStyle = {
  PAID: "bg-olive/15 text-olive",
  SHIPPED: "bg-sand text-ink",
  PENDING: "bg-pulse/15 text-pulse",
  REFUNDED: "bg-ink/10 text-muted",
  CANCELLED: "bg-ink/10 text-muted",
};
