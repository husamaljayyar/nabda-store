import Link from "next/link";
import { OrderTotals } from "@/components/cart/OrderTotals";
import ClearCart from "@/components/checkout/ClearCart";
import { formatPrice } from "@/lib/format";
import { getAuthorizeNetMode } from "@/server/services/payments/authorize-net";

export default function SuccessView({ order }) {
  if (!order) {
    return (
      <div className="py-12 text-center">
        <h1 className="font-display text-4xl">Order not found</h1>
        <p className="mt-2 text-muted">This link is incomplete or has expired.</p>
        <Link href="/shop" className="btn btn-dark mt-6">Start shopping</Link>
      </div>
    );
  }

  const totals = { subtotal: order.subtotal, shipping: order.shipping, total: order.total, free: Number(order.shipping) === 0 };
  const paidByCard = order.paymentMethod === "CARD" && order.paymentStatus === "PAID";
  const mayClearCart = order.paymentMethod === "CASH_ON_DELIVERY" || paidByCard;
  const paymentMode = getAuthorizeNetMode();

  return (
    <div className="mx-auto max-w-2xl text-center">
      {mayClearCart && <ClearCart />}
      <img src="/animations/order-success.svg" alt="" width="120" height="120" className="mx-auto" />
      <h1 className="mt-4 font-display text-5xl">Thank you, {order.firstName}.</h1>
      <p className="mt-3 text-muted">
        Order <strong className="font-medium text-ink">{order.ref}</strong> is confirmed.
        {paidByCard
          ? paymentMode === "sandbox"
            ? " Your card payment has been verified by Authorize.Net Sandbox."
            : " Your card payment has been verified by Authorize.Net."
          : order.paymentMethod === "CARD"
            ? " Your payment is still being verified. This page does not confirm that your card was charged."
            : " Payment is collected on delivery, and we will contact you at " + order.email + " to confirm."}
      </p>

      <div className="mt-10 space-y-6 rounded-md bg-sand/60 p-6 text-start">
        <ul className="divide-y divide-line text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3 first:pt-0">
              <span>{item.name} <span className="text-muted">× {item.quantity}</span></span>
              <span>{formatPrice(Number(item.price) * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <OrderTotals totals={totals} />
        <div className="border-t border-line pt-4 text-sm text-muted">
          <p>Payment method: {order.paymentMethod === "CARD" ? `Credit / debit card (${paymentMode === "sandbox" ? "Sandbox" : "Live"})` : "Cash on delivery"}</p>
          {order.paymentMethod === "CARD" && <p className="mt-1">Payment status: {order.paymentStatus}</p>}
          <p className="mt-2">Delivering to {order.address}, {order.city}, {order.country}.</p>
        </div>
      </div>

      <Link href="/shop" className="btn btn-dark mt-8">Continue shopping</Link>
    </div>
  );
}
