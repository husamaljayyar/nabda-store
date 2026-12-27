"use client";

import { useActionState } from "react";
import { updateCustomerRole } from "@/server/actions/admin";
import { ASSIGNABLE_ROLES, ROLE_LABELS } from "@/lib/rbac";

// AR: يمكن لمالك المتجر فقط تغيير الأدوار. لا يظهر STORE_OWNER لأنه دور تأسيسي محمي.
// EN: Only the store owner can assign roles. STORE_OWNER is intentionally not assignable here.
export default function RoleSelect({ userId, role }) {
  const action = updateCustomerRole.bind(null, userId);
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex min-w-48 items-center gap-2">
      <select name="role" defaultValue={role} className="field min-h-11 py-2 text-xs" aria-label="Account role">
        <optgroup label="Store management">
          <option value="ADMIN">{ROLE_LABELS.ADMIN}</option>
        </optgroup>
        <optgroup label="Department roles">
          {ASSIGNABLE_ROLES.filter((value) => ["SALES_MANAGER", "SALES_STAFF", "INVENTORY_MANAGER", "CUSTOMER_SERVICE"].includes(value)).map((value) => (
            <option key={value} value={value}>{ROLE_LABELS[value]}</option>
          ))}
        </optgroup>
        <optgroup label="Customer accounts">
          <option value="CUSTOMER">{ROLE_LABELS.CUSTOMER}</option>
        </optgroup>
      </select>
      <button disabled={pending} className="inline-flex min-h-11 shrink-0 items-center text-[13px] underline underline-offset-4 disabled:opacity-50" type="submit">
        {pending ? "Saving…" : "Save"}
      </button>
      {state.message && <span role={state.ok ? "status" : "alert"} className="text-xs text-pulse">{state.message}</span>}
    </form>
  );
}
