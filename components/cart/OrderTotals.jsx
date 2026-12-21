import { formatPrice } from "@/lib/format";
import { shipping } from "@/data/site";

// AR: شريط الشحن المجاني: يخبر الزائر كم بقي ليصل للحد. بلا حالة فيعمل في أي مكان.
// EN: The free-shipping bar: tells the visitor how much is left to reach the threshold. Stateless, so it works anywhere.
export function ShippingBar({ totals }) {
  if (totals.count === 0) return null;
  const pct = Math.min(100, Math.round((totals.subtotal / shipping.freeOver) * 100));
  return (
    <div>
      <p className="text-sm">{totals.free ? "You've unlocked free shipping." : `Add ${formatPrice(totals.remaining)} more for free shipping.`}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping">
        <div className="h-full rounded-full bg-pulse transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// AR: سطور المجموع: المجموع الفرعي والشحن والإجمالي. EN: The totals rows: subtotal, shipping and total.
export function OrderTotals({ totals }) {
  const rows = [["Subtotal", formatPrice(totals.subtotal)], ["Shipping", totals.free ? "Free" : formatPrice(totals.shipping)]];
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}
      <div className="flex justify-between border-t border-line pt-3 text-base font-medium"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
    </dl>
  );
}
