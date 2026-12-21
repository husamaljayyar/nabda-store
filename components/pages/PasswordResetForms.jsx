"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPassword, resetPassword } from "@/server/actions/auth";

// AR: نموذج طلب رسالة الاستعادة. يعرض دائماً رسالة عامة حتى لا يكشف وجود الحساب.
// EN: Request form. It always shows a generic response so account existence is not disclosed.
export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPassword, {});

  return (
    <form action={action} className="mx-auto max-w-md space-y-5 rounded-md border border-line bg-white p-6 sm:p-8">
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Email address</span>
        <input className="field" type="email" name="email" autoComplete="email" required maxLength={254} />
        {state.fieldErrors?.email && <span className="mt-1 block text-xs text-pulse">{state.fieldErrors.email[0]}</span>}
      </label>
      {state.message && (
        <p role="status" className="rounded-md bg-sand p-4 text-sm text-ink">{state.message}</p>
      )}
      <button className="btn btn-dark w-full disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <Link href="/account" className="block text-center text-sm text-muted underline underline-offset-4">Back to sign in</Link>
    </form>
  );
}

// AR: يرسل الرمز المخفي في حقل hidden؛ لا نضعه في رابط إضافي أو نكشفه في الواجهة.
// EN: The token is submitted in a hidden field; it is not displayed or copied into another client-side URL.
export function ResetPasswordForm({ token }) {
  const [state, action, pending] = useActionState(resetPassword, {});

  return (
    <form action={action} className="mx-auto max-w-md space-y-5 rounded-md border border-line bg-white p-6 sm:p-8">
      <input type="hidden" name="token" value={token || ""} />
      <label className="block text-sm">
        <span className="mb-1 block text-muted">New password</span>
        <input className="field" type="password" name="password" autoComplete="new-password" minLength={12} maxLength={128} required />
        {state.fieldErrors?.password && <span className="mt-1 block text-xs text-pulse">{state.fieldErrors.password[0]}</span>}
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Confirm new password</span>
        <input className="field" type="password" name="confirmPassword" autoComplete="new-password" minLength={12} maxLength={128} required />
        {state.fieldErrors?.confirmPassword && <span className="mt-1 block text-xs text-pulse">{state.fieldErrors.confirmPassword[0]}</span>}
      </label>
      {state.message && (
        <p role={state.success ? "status" : "alert"} className="rounded-md bg-sand p-4 text-sm text-ink">{state.message}</p>
      )}
      {state.success ? (
        <Link href="/account" className="btn btn-dark block w-full text-center">Continue to sign in</Link>
      ) : (
        <button className="btn btn-dark w-full disabled:opacity-60" disabled={pending || !token} type="submit">
          {pending ? "Updating…" : "Update password"}
        </button>
      )}
      {!token && <p className="text-sm text-pulse">This reset link is missing or invalid. Request a new one.</p>}
    </form>
  );
}
