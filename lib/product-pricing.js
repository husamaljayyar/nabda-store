// AR: نطاقات أسعار إرشادية لكتالوج Nabda التجريبي؛ عدّلها عندما تتغير فئة العلامة أو تكلفة المنتجات.
// EN: Guardrails for the Nabda portfolio catalog; adjust them when brand positioning or product costs change.
export const PRODUCT_PRICE_RANGES = Object.freeze({
  PERFUME: Object.freeze({ min: 15, max: 500 }),
  WATCH: Object.freeze({ min: 50, max: 5000 }),
});

export function isProductPriceInRange(kind, amount) {
  const range = PRODUCT_PRICE_RANGES[kind];
  const value = Number(amount);
  return Boolean(range) && Number.isFinite(value) && value >= range.min && value <= range.max;
}
