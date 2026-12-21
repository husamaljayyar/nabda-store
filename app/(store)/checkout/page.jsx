import { randomUUID } from "node:crypto";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import { getAuthorizeNetMode } from "@/server/services/payments/authorize-net";

export const metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  const paymentMode = getAuthorizeNetMode();
  return (
    <main id="main" className="wrap py-12">
      <CheckoutForm checkoutRequestId={randomUUID()} paymentMode={paymentMode} />
    </main>
  );
}
