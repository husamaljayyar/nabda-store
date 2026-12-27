import Link from "next/link";
import { getProducts, getLowStock } from "@/server/queries/products";
import { getRecentOrders, getOrderStats } from "@/server/queries/orders";
import { getAdminSummary } from "@/server/queries/admin";
import { formatPrice } from "@/lib/format";
import Table from "@/components/admin/Table";
import { orderColumns } from "@/components/admin/orderColumns";
import { requirePermissionPage } from "@/server/services/admin-access";
import { hasPermission } from "@/lib/rbac";

export const metadata = { title: "Overview" };

export default async function AdminOverview() {
  const user = await requirePermissionPage("dashboard.view");
  const canViewProducts = hasPermission(user.role, "products.view", user.canManageProducts);
  const canViewOrders = hasPermission(user.role, "orders.view");
  const canViewReports = hasPermission(user.role, "reports.view");
  const canViewCustomers = hasPermission(user.role, "customers.view");

  // AR: لا نجلب بيانات أو إيرادات لا تسمح بها صلاحية الدور الحالي.
  // EN: Do not query or expose metrics that the current role is not allowed to view.
  const [products, low, recent, orderStats, summary] = await Promise.all([
    canViewProducts ? getProducts() : Promise.resolve([]),
    canViewProducts ? getLowStock(10) : Promise.resolve([]),
    canViewOrders ? getRecentOrders(8) : Promise.resolve([]),
    canViewReports ? getOrderStats() : Promise.resolve(null),
    canViewReports ? getAdminSummary() : Promise.resolve(null),
  ]);

  const stats = [];
  if (canViewReports && orderStats && summary) {
    stats.push(
      { label: "Revenue", value: formatPrice(orderStats.revenue), note: "Paid and shipped orders" },
      { label: "Orders", value: orderStats.orders, note: "All order records" },
      { label: "Customers", value: summary.customers, note: `${summary.admins} store managers` },
      { label: "Pending orders", value: summary.pendingOrders, note: "Require an operational decision" },
    );
  } else if (canViewOrders) {
    stats.push({ label: "Recent orders", value: recent.length, note: "Latest orders available to your role" });
  }
  if (canViewProducts) {
    stats.push(
      { label: "Products", value: products.length, note: "Catalog items" },
      { label: "Low stock", value: low.length, note: "Five units or fewer" },
    );
  }
  if (!stats.length) stats.push({ label: "Workspace", value: "Ready", note: "Your assigned workspace is available below." });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs uppercase tracking-[.18em] text-muted">Nabda Store</p><h1 className="mt-2 font-display text-4xl">Overview</h1><p className="mt-2 text-sm text-muted">Welcome, {user.name}. Your dashboard is tailored to your role.</p></div>
        {hasPermission(user.role, "products.manage", user.canManageProducts) && <Link href="/admin/products/new" className="btn btn-dark">Add a product</Link>}
      </div>
      <dl className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => (
          <div key={item.label} className="rounded-md border border-line bg-white p-5">
            <dt className="text-sm text-muted">{item.label}</dt>
            <dd className="mt-2 font-display text-3xl">{item.value}</dd>
            <p className="mt-1 text-xs text-muted">{item.note}</p>
          </div>
        ))}
      </dl>

      {canViewOrders && <section className="mt-10">
        <div className="flex items-baseline justify-between gap-4"><h2 className="font-display text-2xl">Recent orders</h2><Link href="/admin/orders" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">All orders</Link></div>
        <div className="mt-4">{recent.length ? <Table columns={orderColumns} rows={recent} rowKey="ref" /> : <p className="rounded-md border border-line bg-white p-6 text-sm text-muted">No orders yet.</p>}</div>
      </section>}

      {canViewProducts && <section className="mt-10">
        <div className="flex items-baseline justify-between gap-4"><h2 className="font-display text-2xl">Running low</h2><Link href="/admin/products" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Manage products</Link></div>
        <ul className="mt-4 divide-y divide-line rounded-md border border-line bg-white text-sm">
          {low.map((product) => <li key={product.id} className="flex justify-between gap-4 px-4 py-3"><span>{product.name}</span><span className="text-pulse">{product.stock} left</span></li>)}
          {!low.length && <li className="px-4 py-3 text-muted">No low-stock products.</li>}
        </ul>
      </section>}
      {canViewCustomers && !canViewReports && <p className="mt-10 text-sm text-muted">Customer support workspace: customer records are available from the Accounts & permissions section.</p>}
    </>
  );
}
