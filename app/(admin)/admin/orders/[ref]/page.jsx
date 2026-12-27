import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminOrder } from "@/server/queries/admin";
import { formatDate, formatPrice } from "@/lib/format";
import StatusBadge from "@/components/admin/StatusBadge";
import PaymentBadge from "@/components/admin/PaymentBadge";
import OrderActions from "@/components/admin/OrderActions";
import { requirePermissionPage } from "@/server/services/admin-access";
import { hasPermission } from "@/lib/rbac";

export const metadata = { title: "Order details" };
export default async function AdminOrderDetailPage({ params }) {
  const currentUser = await requirePermissionPage("orders.view");
  const { ref } = await params;
  const order = await getAdminOrder(ref);
  if (!order) notFound();

  return (
    <>
      <Link href="/admin/orders" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">← Back to orders</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs uppercase tracking-[.18em] text-muted">Order details</p><h1 className="mt-2 font-display text-4xl">{order.ref}</h1><p className="mt-2 text-sm text-muted">Placed {formatDate(order.createdAt)}</p></div>
        <div className="flex flex-wrap gap-2"><StatusBadge status={order.status}/><PaymentBadge status={order.paymentStatus}/></div>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-md border border-line bg-white p-5 sm:p-6">
          <h2 className="font-display text-2xl">Items</h2>
          <ul className="mt-4 divide-y divide-line">
            {order.items.map((item) => <li key={item.id} className="flex justify-between gap-4 py-4 first:pt-0"><span><strong className="block font-medium">{item.name}</strong><span className="text-sm text-muted">Qty {item.quantity} × {formatPrice(item.price)}</span></span><strong className="text-sm">{formatPrice(Number(item.price) * item.quantity)}</strong></li>)}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <MoneyRow label="Subtotal" value={order.subtotal}/><MoneyRow label="Shipping" value={order.shipping} free={Number(order.shipping) === 0}/><MoneyRow label="Total" value={order.total} strong/>
          </dl>
        </section>

        <div className="space-y-6">
          <section className="rounded-md border border-line bg-white p-5 sm:p-6">
            <h2 className="font-display text-2xl">Customer & delivery</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Info label="Name" value={`${order.firstName} ${order.lastName}`}/>
              <Info label="Email" value={order.email}/>
              <Info label="Phone" value={order.phone}/>
              <Info label="Address" value={`${order.address}, ${order.city}, ${order.postal}, ${order.country}`}/>
              <Info label="Account" value={order.user ? `${order.user.name} (${order.user.email})` : "Guest / account no longer available"}/>
            </dl>
          </section>
          <section className="rounded-md border border-line bg-white p-5 sm:p-6">
            <h2 className="font-display text-2xl">Payment</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Info label="Method" value={order.paymentMethod === "CARD" ? "Card · Authorize.Net" : "Cash on delivery"}/>
              <Info label="Provider" value={order.paymentProvider || "—"}/>
              <Info label="Transaction ID" value={order.paymentTransactionId || "Not available"}/>
              <Info label="Reservation" value={order.inventoryReservation}/>
            </dl>
          </section>
        </div>
      </div>

      {hasPermission(currentUser.role, "orders.manage") && <section className="mt-6 rounded-md border border-line bg-sand/40 p-5 sm:p-6">
        <h2 className="font-display text-2xl">Order actions</h2>
        <p className="my-2 text-sm text-muted">Actions are limited by your role and the current payment state. Card payments are never marked paid manually.</p>
        <OrderActions order={{ ref: order.ref, status: order.status, paymentStatus: order.paymentStatus, paymentMethod: order.paymentMethod }}/>
      </section>}
    </>
  );
}

function MoneyRow({ label, value, free = false, strong = false }) {
  return <div className={`flex justify-between ${strong ? "border-t border-line pt-3 text-base font-semibold" : ""}`}><dt className="text-muted">{label}</dt><dd>{free ? "Free" : formatPrice(value)}</dd></div>;
}
function Info({ label, value }) {
  return <div className="grid grid-cols-[7rem_1fr] gap-3"><dt className="text-muted">{label}</dt><dd className="break-words">{value}</dd></div>;
}
