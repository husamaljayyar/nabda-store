"use client";
// AR: عدّاد كمية صغير (− 2 +) يُستعمل في صفحة المنتج والسلة. max هو المخزون.
// EN: A small quantity stepper (− 2 +) used on the product page and in the cart. max is the stock.
export default function QtyStepper({ value, onChange, max, label = "Quantity", disabled = false }) {
  const step = "grid size-11 shrink-0 place-items-center text-lg leading-none transition hover:bg-sand disabled:opacity-40 disabled:hover:bg-transparent";
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border border-line">
      <button type="button" className={`${step} rounded-s-full`} onClick={() => onChange(value - 1)} disabled={disabled || value <= 1} aria-label="Decrease quantity">−</button>
      <span className="min-w-10 text-center text-sm tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`${step} rounded-e-full`} onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="Increase quantity">+</button>
    </div>
  );
}
