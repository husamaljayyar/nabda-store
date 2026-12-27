import Link from "next/link";
import PageHeader from "@/components/pages/PageHeader";
import { getCurrentUser, getMyOrders } from "@/server/queries/auth";
import { redirect } from "next/navigation";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata = { title: "My orders", robots: { index: false, follow: false } };

const statusLabel = {
  PENDING: "Processing",
  PAID: "Paid",
  SHIPPED: "Shipped",
  REFUNDED: "Refunded",
  CANCELLED: "Cancelled",
};

const paymentLabel = {
  NOT_REQUIRED: "Cash on delivery",
  PENDING: "Awaiting payment",
  PAID: "Paid",
  DECLINED: "Declined",
  CANCELED: "Canceled",
  REVIEW: "Under review",
  REFUNDED: "Refunded",
};

export default async function MyOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account?next=%2Faccount%2Forders");
  const orders = await getMyOrders(user.id, 50);

  return (
    <main id="main">
      <PageHeader title="Your orders" text="A private overview of your recent purchases and payment status." />
      <section className="wrap py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">Signed in as <strong className="text-ink">{user.email}</strong></p>
          <Link href="/account" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Back to account</Link>
        </div>
        {orders.length ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-md border border-line bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted">Order reference</p>
                    <h2 className="mt-1 font-display text-2xl">{order.ref}</h2>
                    <p className="mt-1 text-sm text-muted">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-end">
                    <p className="font-medium">{formatPrice(order.total)}</p>
                    <p className="mt-1 text-xs text-muted">{statusLabel[order.status] ?? order.status}</p>
                    <p className="mt-1 text-xs text-muted">{paymentLabel[order.paymentStatus] ?? order.paymentStatus}</p>
                  </div>
                </div>
                <ul className="mt-4 divide-y divide-line border-t border-line">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <span>{item.name} <span className="text-muted">× {item.quantity}</span></span>
                      <span className="shrink-0">{formatPrice(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-line bg-white px-6 py-12 text-center">
            <h2 className="font-display text-2xl">No orders yet</h2>
            <p className="mt-2 text-sm text-muted">Your purchases will appear here after you place an order.</p>
            <Link href="/shop" className="btn btn-dark mt-6">Explore the collection</Link>
          </div>
        )}
      </section>
    </main>
  );
}
