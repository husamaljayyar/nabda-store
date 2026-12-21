import { getRecentOrders } from "@/server/queries/orders";
import Table from "@/components/admin/Table";
import { orderColumns } from "@/components/admin/orderColumns";
import { requirePermissionPage } from "@/server/services/admin-access";
export const metadata = { title: "Orders" };
export default async function AdminOrders() {
  await requirePermissionPage("orders.view");
  const orders = await getRecentOrders();
  return <><p className="text-xs uppercase tracking-[.18em] text-muted">Sales</p><h1 className="mt-2 font-display text-4xl">Orders</h1><p className="mt-1 text-sm text-muted">{orders.length} orders</p><div className="mt-6">{orders.length ? <Table columns={orderColumns} rows={orders} rowKey="ref" /> : <p className="rounded-md border border-line bg-white p-6 text-sm text-muted">No orders yet.</p>}</div></>;
}
