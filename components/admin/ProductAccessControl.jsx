"use client";

import { useActionState } from "react";
import { setProductManagementAccess } from "@/server/actions/admin";

// AR: تفويض محدود لمدير المبيعات أو موظف المبيعات؛ لا يغير الدور ولا يسمح بحذف المنتجات.
// EN: A narrow catalog-editing grant for sales roles; it does not change the role or allow product deletion.
export default function ProductAccessControl({ userId, enabled }) {
  const action = setProductManagementAccess.bind(null, userId);
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex min-w-44 items-center gap-2">
      <select name="enabled" defaultValue={String(enabled)} className="field min-h-11 py-2 text-xs" aria-label="Product management access">
        <option value="false">No catalog editing</option>
        <option value="true">Allow add & edit</option>
      </select>
      <button disabled={pending} className="inline-flex min-h-11 shrink-0 items-center text-[13px] underline underline-offset-4 disabled:opacity-50" type="submit">
        {pending ? "Saving…" : "Save"}
      </button>
      {state.message && <span role={state.ok ? "status" : "alert"} className="text-xs text-pulse">{state.message}</span>}
    </form>
  );
}
