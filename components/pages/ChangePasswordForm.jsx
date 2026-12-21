"use client";

import { useActionState } from "react";
import { changePassword } from "@/server/actions/auth";

// AR: نموذج تغيير كلمة المرور من داخل الحساب. لا يغيّر البريد ولا يكشف كلمة المرور الحالية.
// EN: Signed-in password change form. It never edits the email address or exposes the current password.
export default function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});

  return (
    <details className="rounded-md border border-line bg-white p-5">
      <summary className="cursor-pointer font-medium">Change password</summary>
      <form action={action} className="mt-5 space-y-4">
        <label className="block text-sm">
          <span className="mb-1 block text-muted">Current password</span>
          <input className="field" type="password" name="currentPassword" autoComplete="current-password" required maxLength={128} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-muted">New password</span>
          <input className="field" type="password" name="password" autoComplete="new-password" required minLength={12} maxLength={128} />
          <span className="mt-1 block text-xs text-muted">Use at least 12 characters. A unique passphrase is recommended.</span>
          {state.fieldErrors?.password && <span className="mt-1 block text-xs text-pulse">{state.fieldErrors.password[0]}</span>}
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-muted">Confirm new password</span>
          <input className="field" type="password" name="confirmPassword" autoComplete="new-password" required minLength={12} maxLength={128} />
          {state.fieldErrors?.confirmPassword && <span className="mt-1 block text-xs text-pulse">{state.fieldErrors.confirmPassword[0]}</span>}
        </label>
        {state.message && <p role={state.success ? "status" : "alert"} className="rounded-md bg-sand p-3 text-sm">{state.message}</p>}
        <button className="btn btn-dark" type="submit" disabled={pending}>{pending ? "Updating…" : "Update password"}</button>
      </form>
    </details>
  );
}
