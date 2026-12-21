"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn, signUp, signOut } from "@/server/actions/auth";
import { useCart } from "@/components/cart/CartProvider";
import { hasPermission, getRoleLabel } from "@/lib/rbac";
import ChangePasswordForm from "@/components/pages/ChangePasswordForm";

const TABS = {
  signin: {
    label: "Sign in",
    button: "Sign in",
    fields: [
      { name: "email", label: "Email", type: "email", autoComplete: "email" },
      { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
    ],
  },
  register: {
    label: "Create account",
    button: "Create account",
    fields: [
      { name: "name", label: "Full name", type: "text", autoComplete: "name" },
      { name: "email", label: "Email", type: "email", autoComplete: "email" },
      { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
    ],
  },
};

export default function AccountForms({ user, orders = [], redirectTo = "/", demoMode = false }) {
  const [tab, setTab] = useState("signin");
  const [signInState, signInAction, signInPending] = useActionState(signIn, {});
  const [signUpState, signUpAction, signUpPending] = useActionState(signUp, {});
  const [signOutState, signOutAction, signOutPending] = useActionState(signOut, {});
  const { refresh } = useCart();
  const router = useRouter();

  useEffect(() => {
    if (signInState.success || signUpState.success || signOutState.success) {
      void refresh();
      if (signInState.success || signUpState.success) router.replace(redirectTo);
      router.refresh();
    }
  }, [signInState, signUpState, signOutState, refresh, router]);

  if (user) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-md border border-line bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[.16em] text-muted">Account overview</p>
              <h2 className="mt-2 font-display text-3xl">Welcome, {user.name}</h2>
              <p className="mt-2 text-sm text-muted">{user.email}</p>
            </div>
            <span className="rounded-full border border-line bg-sand/50 px-3 py-1 text-xs font-medium">{getRoleLabel(user.role)}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/account/orders" className="btn btn-dark">My orders</Link>
            {hasPermission(user.role, "dashboard.view") && <Link href="/admin" className="btn btn-line">Open staff workspace</Link>}
          </div>
        </section>

        <section className="rounded-md border border-line bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl">Recent orders</h3>
              <p className="mt-1 text-sm text-muted">Your latest purchases and their current status.</p>
            </div>
            <Link href="/account/orders" className="text-sm underline underline-offset-4">View all</Link>
          </div>
          {orders.length ? (
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {orders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
                  <div><strong className="block font-medium">{order.ref}</strong><span className="text-xs text-muted">{order.createdAtLabel}</span></div>
                  <div className="text-end"><strong className="block">${order.total.toFixed(2)}</strong><span className="text-xs text-muted">{order.status.replaceAll("_", " ")}</span></div>
                </li>
              ))}
            </ul>
          ) : <p className="mt-5 rounded-md bg-sand/40 p-4 text-sm text-muted">You have not placed an order yet.</p>}
        </section>

        <ChangePasswordForm />

        <form action={signOutAction}>
          <button type="submit" disabled={signOutPending} className="btn btn-line disabled:opacity-60">
            {signOutPending ? "Please wait…" : "Sign out"}
          </button>
        </form>
      </div>
    );
  }

  const current = TABS[tab];
  const state = tab === "signin" ? signInState : signUpState;
  const action = tab === "signin" ? signInAction : signUpAction;
  const pending = tab === "signin" ? signInPending : signUpPending;

  return (
    <div className="mx-auto max-w-md">
      <div role="tablist" className="grid grid-cols-2 rounded-full bg-sand p-1 text-sm">
        {Object.entries(TABS).map(([key, t]) => (
          <button key={key} role="tab" type="button" aria-selected={tab === key} onClick={() => setTab(key)}
            className={`rounded-full py-2 transition ${tab === key ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}>{t.label}</button>
        ))}
      </div>

      {demoMode && tab === "register" && (
        <p className="mt-5 rounded-md border border-line bg-sand/40 p-3 text-xs leading-6 text-muted">
          Portfolio demo: reserved addresses such as <strong>owner@nabda.test</strong> may be used for demo accounts. The .test domain cannot receive email; use a real mailbox for recoverable accounts.
        </p>
      )}

      <form key={tab} action={action} noValidate className="mt-6 space-y-4">
        {state.message && (
          <div role="alert" className="flex items-start gap-3 rounded-md border border-pulse/30 bg-pulse/10 p-4 text-sm text-ink">
            <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-pulse" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
            </svg>
            <div>
              <p className="font-medium">Please check your details</p>
              <p className="mt-1 text-muted">{state.message}</p>
            </div>
          </div>
        )}
        {current.fields.map((field) => (
          <label key={field.name} className="block text-sm">
            <span className="mb-1 block text-muted">{field.label}</span>
            {state.fieldErrors?.[field.name] && (
              <span id={`${field.name}-error`} className="mb-1 block text-xs font-medium text-pulse">
                {state.fieldErrors[field.name][0]}
              </span>
            )}
            <input
              name={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              required
              minLength={field.name === "password" && tab === "register" ? 12 : undefined}
              maxLength={field.name === "password" ? 128 : undefined}
              defaultValue={state.values?.[field.name] ?? ""}
              aria-invalid={state.fieldErrors?.[field.name] ? "true" : undefined}
              aria-describedby={state.fieldErrors?.[field.name] ? `${field.name}-error` : undefined}
              className={`field ${state.fieldErrors?.[field.name] ? "border-pulse bg-pulse/5 focus:border-pulse" : ""}`}
            />
            {field.name === "password" && tab === "register" && (
              <span className="mt-1 block text-xs text-muted">Use at least 12 characters. A passphrase is easier to remember and safer when unique.</span>
            )}
          </label>
        ))}
        {tab === "signin" && (
          <div className="text-end text-sm">
            <Link href="/account/forgot-password" className="text-muted underline underline-offset-4 hover:text-ink">Forgot your password?</Link>
          </div>
        )}
        <button type="submit" disabled={pending} className="btn btn-dark w-full disabled:opacity-60">
          {pending ? "Please wait…" : current.button}
        </button>
      </form>
    </div>
  );
}
