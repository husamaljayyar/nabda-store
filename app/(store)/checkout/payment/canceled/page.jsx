import Link from "next/link";

export const metadata = { title: "Payment canceled", robots: { index: false, follow: false } };

export default function PaymentCanceledPage() {
  return (
    <main id="main" className="wrap py-16">
      <div className="mx-auto max-w-xl rounded-md border border-line bg-white p-8 text-center">
        <span className="inline-flex rounded-full bg-sand px-3 py-1 text-xs text-muted">Payment canceled</span>
        <h1 className="mt-4 font-display text-4xl">Your payment was canceled</h1>
        <p className="mt-3 text-sm leading-6 text-muted">No payment was confirmed. Your reserved stock has been released. Your shopping bag was kept unchanged.</p>
        <Link href="/cart" className="btn btn-dark mt-6">Return to bag</Link>
      </div>
    </main>
  );
}
