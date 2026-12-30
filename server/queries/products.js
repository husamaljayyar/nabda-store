// AR: طبقة الوصول للبيانات: الصفحات تنادي هذه الدوال فقط. تغيّر مصدر البيانات من ملف إلى قاعدة Postgres
//     (عبر Prisma) دون أن تتغير أي صفحة، وهذه فائدة فصل هذه الطبقة. كل الدوال async لأن القاعدة غير متزامنة.
// EN: Data access layer: pages call only these functions. The data source moved from a file to Postgres
//     (via Prisma) without any page changing, which is the point of this layer. All functions are async because the DB is.
// AR: هذا الملف كود سيرفر فقط: الحارس أدناه يفشل البناء إن استورده مكوّن عميل ("use client") ولو بالخطأ.
// EN: Server-only file: the guard below fails the build if a client component ("use client") imports it, even by mistake.
import "server-only";
import { db } from "@/server/db";
import { kindLabel } from "@/lib/format";
import { images } from "@/data/images";

// AR: ترتيب الفرز بصيغة Prisma: orderBy يأخذ { الحقل: "asc" | "desc" }، والمصفوفة تعني: إن تساوى الأول فبالثاني.
// EN: Sort order in Prisma form: orderBy takes { field: "asc" | "desc" }; an array means "if tied, use the next one".
const SORTS = {
  "price-asc": [{ price: "asc" }, { id: "asc" }],
  "price-desc": [{ price: "desc" }, { id: "asc" }],
  new: [{ createdAt: "desc" }, { id: "asc" }],
};

// AR: صف القاعدة ← الشكل الذي تتوقعه الواجهة. الفرق الوحيد: createdAt يأتي كائن Date فنحوّله إلى نص ISO
//     (النصوص تعبر من Server Component إلى Client Component بلا مشاكل).
// EN: DB row → the shape the UI expects. The only difference: createdAt arrives as a Date, so we turn it into an ISO string
//     (plain strings cross from Server Components to Client Components without trouble).
// These supplied watch photographs are selected in every data mode, including database-backed production.
// This changes presentation only; product, stock, price and order data remain untouched.
const PRODUCT_IMAGE_OVERRIDES = Object.freeze({
  "night-jasmine": images.products["night-jasmine"],
  "horizon-auto": images.products["horizon-auto"],
  "monolith-38": images.products["monolith-38"],
  "heritage-automatic": images.products["heritage-automatic"],
  "solstice-field": images.products["solstice-field"],
  "saffron-dusk": images.products["saffron-dusk"],
  "velvet-saffron": images.products["velvet-saffron"],
  "meridian-automatic": images.products["meridian-automatic"],
  "meridian-steel": images.products["meridian-steel"],
  "tide-chronograph": images.products["tide-chronograph"],
  "classic-dial": images.products["classic-dial"],
});

const DEMO_IMAGE_OVERRIDES = Object.freeze({
  "oud-sunset": images.products["oud-sunset"],
  "amber-cedar": images.products["amber-cedar"],
  "white-musk": images.products["white-musk"],
  "night-jasmine": images.products["night-jasmine"],
  "cedar-studio": images.products["cedar-studio"],
  "citrus-veil": images.products["citrus-veil"],
  "saffron-dusk": images.products["saffron-dusk"],
  "velvet-saffron": images.products["velvet-saffron"],
  "solstice-field": images.products["solstice-field"],
  "horizon-auto": images.products["horizon-auto"],
  "monolith-38": images.products["monolith-38"],
  "heritage-automatic": images.products["heritage-automatic"],
});

const PRODUCT_CONTENT_OVERRIDES = Object.freeze({
  "oud-sunset": {
    name: "Bergamot Rose Oud",
    description: "Bright bergamot opens into a soft rose heart, settling into a warm trail of oud and amber.",
  },
  "amber-cedar": {
    name: "Cedar Amber Vanilla",
    description: "Dry cedar and a spark of pink pepper are softened by amber and a gentle touch of vanilla.",
  },
  "white-musk": {
    name: "White Musk & Lily",
    description: "Fresh lemon and delicate lily lead to a clean white-musk finish made for close, everyday wear.",
  },
  "night-jasmine": {
    name: "Jasmine & Sandalwood",
    description: "A luminous neroli opening gives way to rich jasmine, grounded by smooth sandalwood.",
  },
  "cedar-studio": {
    name: "Cardamom Cedar Vetiver",
    description: "Cardamom brings lift to a textured cedar heart, while vetiver and soft amber add depth.",
  },
  "citrus-veil": {
    name: "Bergamot Neroli Musk",
    description: "Bergamot and lemon bring a crisp first impression before neroli settles into sheer white musk.",
  },
  "monolith-38": {
    name: "Navy Dial Automatic 38",
    description: "A 38 mm automatic with a deep navy dial, polished stainless-steel case and warm brown leather strap.",
    attributes: { caseMm: 38, strap: "Brown leather", movement: "Automatic", waterResistance: "50 m" },
  },
  "solstice-field": {
    name: "Light Dial Field Quartz 40",
    description: "A clean 40 mm field-inspired watch with a light dial, brown leather strap and 100 m water resistance.",
  },
  "horizon-auto": {
    name: "Steel Bracelet Automatic 41",
    description: "A 41 mm automatic with a steel bracelet and a balanced profile designed for everyday wear.",
  },
  "classic-dial": {
    name: "White Dial Leather Quartz 36",
    description: "A restrained 36 mm watch pairing a clear white dial and slim markers with a warm brown leather strap.",
    attributes: { caseMm: 36, strap: "Brown leather", movement: "Quartz", waterResistance: "30 m" },
  },
  "tide-chronograph": {
    name: "Steel Chronograph 42",
    description: "A 42 mm quartz chronograph with high-contrast sub-dials and a brushed steel bracelet.",
  },
  "heritage-automatic": {
    name: "Champagne Dial Automatic 40",
    description: "A 40 mm automatic with a champagne-toned dial, polished steel case and warm brown leather strap.",
    attributes: { caseMm: 40, strap: "Brown leather", movement: "Automatic", waterResistance: "50 m" },
  },
  "saffron-dusk": {
    name: "Saffron Rose Amber",
    description: "Saffron and bergamot meet rose and warm spice over a smooth, amber-vanilla base.",
  },
  "meridian-steel": {
    name: "Dark Dial Steel Quartz 40",
    description: "A 40 mm steel watch with a dark dial, quartz movement and understated everyday proportions.",
  },
  "velvet-saffron": {
    name: "Saffron Suede Amber",
    description: "Saffron and pink pepper open over rose and suede, settling into a warm amber-tonka base.",
  },
  "meridian-automatic": {
    name: "Forest Green Automatic 40",
    description: "A 40 mm automatic with a deep forest-green dial, polished steel case and brown leather strap.",
    attributes: { caseMm: 40, strap: "Brown leather", movement: "Automatic", waterResistance: "50 m" },
  },
});

const toProduct = (row) => ({
  ...row,
  ...(PRODUCT_CONTENT_OVERRIDES[row.slug] ?? {}),
  image: PRODUCT_IMAGE_OVERRIDES[row.slug] ?? (
    process.env.DEMO_MODE === "true"
      ? DEMO_IMAGE_OVERRIDES[row.slug] ?? row.image
      : row.image
  ),
  price: Number(row.price),
  createdAt: row.createdAt.toISOString(),
});

const same = (a, b) => String(a ?? "").toLowerCase() === String(b).toLowerCase();

// AR: نص بحث واحد لكل منتج (الاسم والنوع والعائلة والنوتات). EN: One searchable string per product (name, kind, family, notes).
export function searchText(p) {
  const a = p.attributes;
  return [p.name, kindLabel[p.kind], p.description, a.family, a.strap, a.movement, ...Object.values(a.notes ?? {}).flat()]
    .filter(Boolean).join(" ").toLowerCase();
}

// AR: نحوّل الفلاتر التي تستطيع القاعدة تنفيذها إلى شرط where. min وmax بالدولار والسعر مخزّن بالسنت.
//     النمط { ...(شرط && { حقل }) } يضيف الحقل فقط إن تحقق الشرط (نشر كائن فارغ لا يفعل شيئاً).
// EN: Turn the filters the database can run itself into a `where` clause. min and max are dollars; price is stored as a USD Decimal.
//     The pattern { ...(cond && { field }) } adds the field only when cond is truthy (spreading false/undefined adds nothing).
function toWhere({ kind, tag, min, max }) {
  return {
    ...(kind && { kind }),
    ...(tag && { tag }),
    ...((min || max) && {
      price: { ...(min && { gte: Number(min) }), ...(max && { lte: Number(max) }) }, // AR: min/max بالدولار لأن عمود السعر DECIMAL بالدولار. EN: min/max are USD because the price column is a USD Decimal.
    }),
  };
}

// AR: family وmovement وq تخص حقل attributes (JSON) والبحث النصي، فنطبّقها في JavaScript بعد القراءة.
//     مقبول لأن الكتالوج صغير؛ عند الكبر نستبدلها بفلتر JSONB أو بحث نصي كامل (full-text) داخل Postgres.
// EN: family, movement and q work on the attributes (JSON) field and on text search, so we apply them in JavaScript after reading.
//     Fine for a small catalog; at scale we'd swap them for a JSONB filter or Postgres full-text search.
const needsJsFilter = ({ family, movement, q }) => Boolean(family || movement || q);

function matchesJson(p, { family, movement, q }) {
  if (family && !same(p.attributes.family, family)) return false;
  if (movement && !same(p.attributes.movement, movement)) return false;
  if (q) {
    const text = searchText(p);
    if (!q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => text.includes(w))) return false;
  }
  return true;
}

// AR: المنتجات مع فلاتر اختيارية وترتيب وحدّ أقصى.
//     findMany = اقرأ كل الصفوف المطابقة (مثل SELECT *). take = الحد الأقصى للصفوف (مثل LIMIT).
//     لا نمرّر take إن كان هناك فلتر JS، وإلا قصّت القاعدة النتائج قبل أن نفلتر ونفقد منتجات صحيحة.
// EN: Products with optional filters, sort and limit.
//     findMany = read every matching row (like SELECT *). take = max rows (like LIMIT).
//     We skip `take` when a JS filter exists, otherwise the DB would cut results before we filter and we'd lose valid products.
export async function getProducts({ sort, limit, ...filters } = {}) {
  const jsFilter = needsJsFilter(filters);
  const rows = await db.product.findMany({
    where: toWhere(filters),
    orderBy: SORTS[sort] ?? { id: "asc" },
    ...(limit && !jsFilter && { take: limit }),
  });
  let list = rows.map(toProduct);
  if (jsFilter) {
    list = list.filter((p) => matchesJson(p, filters));
    if (limit) list = list.slice(0, limit);
  }
  return list;
}

// AR: عدد المنتجات لفلاتر معيّنة. count = يعدّ في القاعدة دون جلب الصفوف (أسرع من findMany ثم .length).
// EN: Product count for some filters. count = counts inside the DB without fetching rows (faster than findMany then .length).
//     نتجاهل sort وlimit عمداً: العدّ يخص الفلاتر فقط، وإلا عدّ المسار الثاني الناتج المقصوص.
//     We ignore sort and limit on purpose: counting is about filters only, otherwise the JS path would count the truncated result.
export async function countProducts({ sort, limit, ...filters } = {}) {
  if (needsJsFilter(filters)) return (await getProducts(filters)).length;
  return db.product.count({ where: toWhere(filters) });
}

// AR: أحدث n منتجات بحسب تاريخ الإضافة. EN: The newest n products by creation date.
export async function getNewArrivals(n = 4) {
  return getProducts({ sort: "new", limit: n });
}

// AR: المنتجات التي بقي منها القليل، الأقل مخزوناً أولاً. gt = أكبر من (لا نريد ما نفد تماماً).
// EN: Products running low, lowest stock first. gt = greater-than (we don't want ones already sold out).
export async function getLowStock(n = 4, threshold = 5) {
  const rows = await db.product.findMany({
    where: { stock: { gt: 0, lte: threshold } },
    orderBy: [{ stock: "asc" }, { id: "asc" }],
    take: n,
  });
  return rows.map(toProduct);
}

// AR: القيم الموجودة فعلاً لخاصية (مثل family) مع عدد كل قيمة، الأكثر أولاً.
//     select = نجلب العمود المطلوب فقط بدل الصف كاملاً (أخف). التجميع يتم في JS لأن القيمة داخل JSON.
// EN: The values that actually exist for an attribute (e.g. family) with a count each, most first.
//     select = fetch only the needed column instead of the whole row (lighter). Counting happens in JS since the value is inside JSON.
export async function getFacet(kind, key) {
  const rows = await db.product.findMany({ where: { kind }, select: { attributes: true } });
  const counts = new Map();
  for (const { attributes } of rows) if (attributes[key]) counts.set(attributes[key], (counts.get(attributes[key]) ?? 0) + 1);
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

// AR: منتج واحد بالرابط (slug)، أو null إن لم يوجد. findUnique يعمل فقط على حقل فريد (@unique) ويرجع null إن غاب.
// EN: One product by slug, or null if missing. findUnique only works on a unique field (@unique) and returns null if absent.
export async function getProductBySlug(slug) {
  const row = await db.product.findUnique({ where: { slug } });
  return row ? toProduct(row) : null;
}

// AR: كل الروابط، تستعملها generateStaticParams. نجلب slug فقط.
// EN: All slugs, used by generateStaticParams. We select only slug.
export async function getProductSlugs() {
  const rows = await db.product.findMany({ select: { slug: true } });
  return rows.map((r) => r.slug);
}
