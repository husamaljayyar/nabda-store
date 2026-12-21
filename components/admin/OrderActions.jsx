"use client";

import { useActionState } from "react";
import { cancelPendingOrder, markCashOrderPaid, markOrderShipped } from "@/server/actions/admin";

// AR: أزرار الانتقال المسموح به فقط بحسب طريقة الدفع وحالة الطلب.
// EN: Show only valid state transitions for the current payment method and order status.
export default function OrderActions({ order }) {
  const canCollectCash = order.paymentMethod === "CASH_ON_DELIVERY" && order.status === "PENDING";
  const canShip = order.status === "PAID" && order.paymentStatus === "PAID";
  const canCancel = order.status === "PENDING" && (order.paymentMethod === "CASH_ON_DELIVERY" || ["PENDING", "DECLINED"].includes(order.paymentStatus));

  if (!canCollectCash && !canShip && !canCancel) {
    return <p className="text-sm text-muted">No administrative action is available for this order state.</p>;
  }

  return (
    <div className="flex flex-wrap gap-3">
      {canCollectCash && <ActionForm action={markCashOrderPaid.bind(null, order.ref)} label="Mark cash collected" confirm="Record that the cash payment has been collected?" />}
      {canShip && <ActionForm action={markOrderShipped.bind(null, order.ref)} label="Mark as shipped" />}
      {canCancel && <ActionForm action={cancelPendingOrder.bind(null, order.ref)} label="Cancel order & restore stock" confirm="Cancel this pending order and return its reserved units to stock?" secondary />}
    </div>
  );
}

function ActionForm({ action, label, confirm, secondary = false }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <div className="space-y-2">
      <form action={formAction} onSubmit={(event) => { if (confirm && !window.confirm(confirm)) event.preventDefault(); }}>
        <button type="submit" disabled={pending} className={`${secondary ? "btn btn-light" : "btn btn-dark"} disabled:opacity-60`}>
          {pending ? "Saving…" : label}
        </button>
      </form>
      {state.message && <p role={state.ok ? "status" : "alert"} className="max-w-xs text-xs text-muted">{state.message}</p>}
    </div>
  );
}
