// AR: اقبل طرق الدفع المعروفة فقط. القيمة المفقودة لا تتحول تلقائياً إلى الدفع عند الاستلام.
// EN: Accept only known payment methods. A missing value must never silently become cash on delivery.
export const PAYMENT_METHODS = Object.freeze(["CASH_ON_DELIVERY", "CARD"]);

export function normalizePaymentMethod(value) {
  return typeof value === "string" && PAYMENT_METHODS.includes(value) ? value : null;
}
