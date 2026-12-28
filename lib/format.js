// AR: دوال عادية (ليست React) للتنسيق وبناء الروابط. Intl مدمجة في المتصفح والسيرفر.
// EN: Plain helpers (not React) for formatting and building links. Intl is built in.

// AR: يستقبل مبلغاً بالدولار (وليس بالسنت) ويعرضه بمنزلتين عشريتين.
// EN: Accepts a USD amount (not cents) and formats it with two decimal places.
export function formatPrice(amount) {
  const value = typeof amount?.toNumber === "function" ? amount.toNumber() : Number(amount);
  if (!Number.isFinite(value)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// AR: يحوّل تاريخاً إلى نص مثل Dec 3, 2026. EN: Turns a date into text like Dec 3, 2026.
export function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(date));
}

export const kindLabel = { PERFUME: "Fragrance", WATCH: "Watch" };
export const tagLabel = { NEW: "New", LIMITED: "Limited" };

// AR: سطر مواصفات قصير للبطاقة، بحسب نوع المنتج. EN: A short spec line for cards, by product kind.
export function specLine(p) {
  const a = p.attributes;
  return p.kind === "WATCH" ? `${a.caseMm} mm, ${a.movement}` : `${a.size}, ${a.family}`;
}

// AR: يبني رابط المتجر من كائن فلاتر ويتجاهل القيم الفارغة. shopHref({ kind: "WATCH" }) => /shop?kind=WATCH
// EN: Builds a shop URL from a filters object and skips empty values.
export function shopHref(params = {}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  const s = qs.toString();
  return s ? `/shop?${s}` : "/shop";
}

// AR: عنصر القائمة قد يكون رابطاً عادياً (href) أو فلاتر متجر (params). EN: A link is either a plain href or shop filters (params).
export const linkHref = (l) => l.href ?? shopHref(l.params);
