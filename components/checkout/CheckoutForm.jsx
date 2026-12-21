"use client";
import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { OrderTotals, ShippingBar } from "@/components/cart/OrderTotals";
import { formatPrice } from "@/lib/format";
import { createOrder } from "@/server/actions/orders";

const FIELDS = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", span: 2 },
  { name: "firstName", label: "First name", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", autoComplete: "family-name" },
  { name: "address", label: "Address", autoComplete: "street-address", span: 2 },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "postal", label: "Postal code", autoComplete: "postal-code" },
  { name: "country", label: "Country", autoComplete: "country-name" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
];

export default function CheckoutForm({ checkoutRequestId, paymentMode = "sandbox" }) {
  const { items, totals, hydrated, authenticated, user, loadError, refresh } = useCart();
  const [state, formAction, isPending] = useActionState(createOrder, {});
  const [paymentMethod, setPaymentMethod] = useState(state.values?.paymentMethod ?? "CASH_ON_DELIVERY");
  const errors = state.fieldErrors ?? {};

  if (!hydrated) return <div className="h-96 animate-pulse rounded-md bg-sand" aria-hidden="true" />;

  if (loadError) {
    return (
      <div role="alert" className="rounded-md border border-pulse/30 bg-pulse/10 p-5 text-sm">
        <p>{loadError}</p>
        <button type="button" onClick={() => void refresh()} className="mt-3 underline underline-offset-4">Try again</button>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="py-12">
        <h1 className="font-display text-4xl">Sign in to check out</h1>
        <p className="mt-2 text-muted">Your shopping bag is saved to your account.</p>
        <Link href="/account" className="btn btn-dark mt-6">Sign in</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-12">
        <h1 className="font-display text-4xl">Nothing to check out</h1>
        <p className="mt-2 text-muted">Your shopping bag is empty.</p>
        <Link href="/shop" className="btn btn-dark mt-6">Continue shopping</Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-display text-4xl">Checkout</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        {/* AR: امنع إعادة ضبط النموذج تلقائيًا بعد رجوع أخطاء التحقق من Server Action.
            EN: Keep the user's values when a Server Action returns validation errors. */}
        <form action={formAction} onReset={(event) => event.preventDefault()} className="space-y-8">
          <input type="hidden" name="checkoutRequestId" value={checkoutRequestId} />

          {state.message && (
            <p role="alert" className="rounded-md border border-pulse/40 bg-pulse/10 p-4 text-sm text-pulse">
              {state.message}{" "}
              {state.requiresSignIn && <Link href="/account" className="underline underline-offset-4">Sign in</Link>}
              {state.cartIssue && <Link href="/cart" className="underline underline-offset-4">Review your bag</Link>}
            </p>
          )}

          <fieldset>
            <legend className="font-display text-2xl">Delivery</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <label key={field.name} className={`block text-sm ${field.span === 2 ? "sm:col-span-2" : ""}`}>
                  <span className="mb-1 block text-muted">{field.label}</span>
                  <input
                    name={field.name}
                    type={field.type ?? "text"}
                    autoComplete={field.autoComplete}
                    required
                    defaultValue={state.values?.[field.name] ?? (field.name === "email" ? user.email : "")}
                    aria-invalid={errors[field.name] ? "true" : undefined}
                    aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                    className="field"
                  />
                  {errors[field.name] && <span id={`${field.name}-error`} className="mt-1 block text-xs text-pulse">{errors[field.name][0]}</span>}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl">Payment method</legend>
            <div className="mt-4 grid gap-3">
              <label className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 ${paymentMethod === "CASH_ON_DELIVERY" ? "border-ink bg-sand/60" : "border-line bg-white"}`}>
                <input
                  className="mt-1"
                  type="radio"
                  name="paymentMethod"
                  value="CASH_ON_DELIVERY"
                  checked={paymentMethod === "CASH_ON_DELIVERY"}
                  onChange={() => setPaymentMethod("CASH_ON_DELIVERY")}
                />
                <span>
                  <span className="block font-medium">Cash on delivery</span>
                  <span className="mt-1 block text-sm text-muted">Pay when your order arrives.</span>
                </span>
              </label>

              <label className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 ${paymentMethod === "CARD" ? "border-ink bg-sand/60" : "border-line bg-white"}`}>
                <input
                  className="mt-1"
                  type="radio"
                  name="paymentMethod"
                  value="CARD"
                  checked={paymentMethod === "CARD"}
                  onChange={() => setPaymentMethod("CARD")}
                />
                <span>
                  <span className="block font-medium">Credit / debit card</span>
                  <span className="mt-1 block text-sm text-muted">Secure hosted checkout by Authorize.Net.</span>
                  <span className="mt-2 inline-flex rounded-full bg-olive/10 px-2.5 py-1 text-xs text-olive">
                    {paymentMode === "sandbox" ? "Sandbox test mode · No real charge" : "Secure live payment"}
                  </span>
                  <span className="mt-1 block text-xs text-muted">Card details are entered only on Authorize.Net's secure page.</span>
                </span>
              </label>
            </div>
          </fieldset>

          <button type="submit" disabled={isPending} className="btn btn-dark w-full disabled:opacity-60 sm:w-auto">
            {isPending
              ? "Preparing your order…"
              : paymentMethod === "CARD"
                ? `Continue to ${paymentMode === "sandbox" ? "test" : "secure"} payment · ${formatPrice(totals.total)}`
                : `Place order · ${formatPrice(totals.total)}`}
          </button>
        </form>

        <aside className="h-fit space-y-6 rounded-md bg-sand/60 p-6 lg:sticky lg:top-28">
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.slug} className="flex items-center gap-3 py-3 first:pt-0">
                <span className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded bg-sand">
                  <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span className="flex-1 text-sm"><span className="block font-medium">{item.name}</span><span className="text-muted">Qty {item.qty}</span></span>
                <span className="text-sm">{formatPrice(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <ShippingBar totals={totals} />
          <OrderTotals totals={totals} />
        </aside>
      </div>
    </>
  );
}
