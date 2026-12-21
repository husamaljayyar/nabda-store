import Link from "next/link";
import { getOrderForConfirmation } from "@/server/queries/orders";
import SuccessView from "@/components/checkout/SuccessView";
import { readPaymentReturnParams } from "@/server/services/payments/return-state";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payment status", robots: { index: false, follow: false } };

export default async function PaymentReturnPage({ searchParams }) {
  const params = await searchParams;
  const paymentParams = readPaymentReturnParams(new URLSearchParams(params));
  const order = paymentParams
    ? await getOrderForConfirmation(paymentParams.ref, paymentParams.token)
    : null;

  if (!order || order.paymentMethod !== "CARD") {
    return (
      <main id="main" className="wrap py-16 text-center">
        <h1 className="font-display text-4xl">Order not found</h1>
        <p className="mt-3 text-sm text-muted">We could not find this payment order.</p>
        <Link href="/shop" className="btn btn-dark mt-6">Continue shopping</Link>
      </main>
    );
  }

  if (order.paymentStatus === "PAID") {
    return <main id="main" className="wrap py-16"><SuccessView order={order} /></main>;
  }

  const isReview = order.paymentStatus === "REVIEW";
  const isCanceled = order.paymentStatus === "CANCELED";
  const isDeclined = order.paymentStatus === "DECLINED";

  return (
    <main id="main" className="wrap py-16">
      <div className="mx-auto max-w-2xl rounded-md border border-line bg-white p-8 text-center">
        <span className="inline-flex rounded-full bg-sand px-3 py-1 text-xs text-muted">{isReview ? "Manual review" : isCanceled ? "Canceled" : isDeclined ? "Declined" : "Awaiting verification"}</span>
        <h1 className="mt-4 font-display text-4xl">
          {isReview ? "Your payment needs review" : isCanceled ? "Payment canceled" : isDeclined ? "Payment was declined" : "We are confirming your payment"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          {isReview
            ? "The gateway has placed this transaction under review. The order has not been marked as paid. Please contact the store administrator before trying again."
            : isCanceled
              ? "The payment session was canceled. Your stock reservation was released and your shopping bag was left unchanged."
              : isDeclined
                ? "The gateway reported a declined transaction. Your order is not marked as paid. Return to checkout to try again or cancel the session."
                : "We have returned you to Nabda Store. The order will only be marked as paid after our server verifies the signed Authorize.Net notification. This page alone is not proof of payment."}
        </p>
        <p className="mt-5 text-sm">Order <strong>{order.ref}</strong></p>
        {!isCanceled && <Link href={`/checkout/payment/return?ref=${encodeURIComponent(order.ref)}&key=${encodeURIComponent(order.token)}`} className="btn btn-dark mt-6">Refresh payment status</Link>}
        <div className="mt-4 flex flex-col items-center gap-3">
          {!isReview && !isCanceled && (
            <Link
              href={isDeclined ? "/checkout" : `/api/payments/authorize-net/cancel?ref=${encodeURIComponent(order.ref)}&key=${encodeURIComponent(order.token)}`}
              className={isDeclined ? "btn btn-dark mt-6" : "text-sm underline underline-offset-4"}
            >
              {isDeclined ? "Return to checkout and try again" : "Cancel payment, release stock, and return to bag"}
            </Link>
          )}
          {isCanceled && <Link href="/cart" className="text-sm underline underline-offset-4">Return to bag</Link>}
        </div>
      </div>
    </main>
  );
}
