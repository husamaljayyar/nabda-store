import Link from "next/link";
import { getOrderForConfirmation } from "@/server/queries/orders";
import {
  buildHostedPaymentIFrameCommunicatorUrl,
  getAppUrl,
  getAuthorizeNetMode,
  getHostedPaymentPostUrl,
} from "@/server/services/payments/authorize-net";
import { createPaymentReturnState } from "@/server/services/payments/return-state";
import { formatPrice } from "@/lib/format";
import HostedPaymentFrame from "@/components/checkout/HostedPaymentFrame";

export const dynamic = "force-dynamic";
export const metadata = { title: "Secure card payment", robots: { index: false, follow: false } };

export default async function HostedPaymentPage({ searchParams }) {
  const { ref, key, token } = await searchParams;
  const order = await getOrderForConfirmation(ref, key);
  const paymentMode = getAuthorizeNetMode();
  const appUrl = getAppUrl();
  const communicatorUrl = buildHostedPaymentIFrameCommunicatorUrl(appUrl);
  const sessionIsValid = order
    && typeof token === "string"
    && order.hostedPaymentToken === token
    && order.hostedPaymentTokenExpiresAt > new Date();

  if (
    !sessionIsValid
    || order.paymentMethod !== "CARD"
    || !["PENDING", "DECLINED"].includes(order.paymentStatus)
    || order.inventoryReservation !== "RESERVED"
  ) {
    return (
      <main id="main" className="wrap py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
          <h1 className="font-display text-3xl">Payment session unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-muted">This secure payment session is invalid, expired, or no longer pending. Return to checkout to try again.</p>
          <Link href="/checkout" className="btn btn-dark mt-6">Return to checkout</Link>
        </div>
      </main>
    );
  }

  const state = createPaymentReturnState({ ref: order.ref, token: order.token });
  const returnUrl = `/checkout/payment/return?state=${encodeURIComponent(state)}`;
  const cancelUrl = `/api/payments/authorize-net/cancel?state=${encodeURIComponent(state)}`;
  const canonicalPaymentUrl = new URL(
    `/checkout/pay?token=${encodeURIComponent(token)}&ref=${encodeURIComponent(order.ref)}&key=${encodeURIComponent(order.token)}`,
    appUrl,
  ).toString();

  return (
    <main id="main" className="wrap py-10 md:py-14">
      <div className="mx-auto max-w-6xl">
        <Link href="/checkout" className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-ink">
          <span aria-hidden="true">←</span> Back to checkout
        </Link>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-olive">Nabda · Secure checkout</p>
            <h1 className="mt-2 font-display text-4xl md:text-5xl">Complete your payment</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Your card details are entered in a secure Authorize.Net form embedded here in Nabda Store.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-olive/20 bg-olive/10 px-3 py-2 text-xs font-medium text-olive">
            <span className="h-2 w-2 rounded-full bg-olive" />
            {paymentMode === "sandbox" ? "Sandbox · Test payment" : "Secure live payment"}
          </span>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
          <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
            <div className="border-b border-line bg-white px-5 py-5 sm:px-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Card details</h2>
                  <p className="mt-1 text-sm text-muted">Credit or debit card · Secured by Authorize.Net</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted" aria-label="Secure connection">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 text-olive" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <rect x="4.5" y="10" width="15" height="11" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                  Secure form
                </div>
              </div>
            </div>
            <div className="bg-white p-3 sm:p-6">
              <HostedPaymentFrame
                actionUrl={getHostedPaymentPostUrl()}
                communicatorUrl={communicatorUrl}
                canonicalPaymentUrl={canonicalPaymentUrl}
                token={token}
                returnUrl={returnUrl}
                cancelUrl={cancelUrl}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-sand/30 px-5 py-4 text-xs text-muted sm:px-7">
              <span>Your card number and security code are sent directly to Authorize.Net.</span>
              <span>Session expires in 14 minutes.</span>
            </div>
          </section>

          <aside className="rounded-2xl border border-line bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Order summary</p>
            <div className="mt-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">Nabda Store order</p>
                <p className="mt-1 text-xs text-muted">Order #{order.ref}</p>
              </div>
              <span className="rounded-full bg-sand/60 px-2.5 py-1 text-[11px] font-medium text-muted">Pending</span>
            </div>
            <div className="my-5 border-t border-dashed border-line" />
            <div className="flex items-center justify-between text-sm text-muted">
              <span>Payment method</span>
              <span className="font-medium text-ink">Card</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-muted">
              <span>Order status</span>
              <span className="font-medium text-ink">Awaiting payment</span>
            </div>
            <div className="my-5 border-t border-line" />
            <div className="flex items-end justify-between gap-4">
              <span className="text-sm font-medium text-muted">Total</span>
              <strong className="font-display text-3xl text-ink">{formatPrice(order.total)}</strong>
            </div>
            {paymentMode === "sandbox" && (
              <p className="mt-5 rounded-xl bg-olive/10 p-3 text-xs leading-5 text-olive">
                This is a Sandbox transaction. No real funds will be collected.
              </p>
            )}
            <Link href={cancelUrl} className="mt-5 inline-flex w-full items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-medium text-ink transition hover:border-ink hover:bg-sand/30">
              Cancel and return to bag
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
