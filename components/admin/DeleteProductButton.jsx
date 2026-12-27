"use client";

import { useActionState } from "react";
import { deleteProduct } from "@/server/actions/admin";

// AR: حذف المنتج عبر Server Action مع إظهار رفض الحذف إن كان له سجل طلبات.
// EN: Delete through a server action and show a clear message when order history prevents deletion.
export default function DeleteProductButton({ productId }) {
  const action = deleteProduct.bind(null, productId);
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <div className="flex items-center gap-2">
      <form action={formAction} onSubmit={(event) => { if (!window.confirm("Delete this product? This cannot be undone.")) event.preventDefault(); }}>
        <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center text-[13px] text-pulse underline underline-offset-4 disabled:opacity-50">
          {pending ? "Deleting…" : "Delete"}
        </button>
      </form>
      {state.message && <span className="max-w-48 text-xs text-muted" role="status">{state.message}</span>}
    </div>
  );
}
