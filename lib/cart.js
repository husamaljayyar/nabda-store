// AR: الأسعار في المشروع بالدولار. نحولها مؤقتاً إلى سنت صحيح للحساب فقط، ثم نعيد النتيجة بالدولار.
// EN: Prices are stored and displayed in USD. Integer cents are used only during calculations to avoid float rounding.
import { shipping } from "../data/site.js";

const toCents = (usd) => Math.round(Number(usd) * 100);
const toDollars = (cents) => Number((cents / 100).toFixed(2));

export function cartTotals(items) {
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotalCents = items.reduce((sum, item) => sum + toCents(item.price) * item.qty, 0);
  const freeOverCents = toCents(shipping.freeOver);
  const shippingCents = items.length === 0 || subtotalCents >= freeOverCents ? 0 : toCents(shipping.flat);
  const remainingCents = Math.max(0, freeOverCents - subtotalCents);

  return {
    count,
    subtotal: toDollars(subtotalCents),
    shipping: toDollars(shippingCents),
    total: toDollars(subtotalCents + shippingCents),
    free: subtotalCents >= freeOverCents,
    remaining: toDollars(remainingCents),
  };
}
