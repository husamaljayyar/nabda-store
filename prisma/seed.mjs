// AR: يملأ قاعدة المعاينة الفارغة من مصدر الكتالوج، وعند وجود منتجات يحدّث السعر فقط بعد مطابقة الأسماء حرفياً.
// EN: Seeds an empty preview catalog; for an existing catalog, it updates prices only after exact name matching.
import "dotenv/config";
import { createPrismaClient } from "../server/prisma-client.js";
import { products } from "../data/products.js";

if (process.env.VERCEL_ENV === "production") {
  throw new Error("Refusing to seed or update product prices in a production deployment.");
}

const db = createPrismaClient();

try {
  const expectedNames = new Set(products.map((product) => product.name));
  if (expectedNames.size !== products.length) {
    throw new Error("The source catalog contains duplicate product names.");
  }

  const existing = await db.product.findMany({
    select: { id: true, name: true, slug: true },
  });

  if (existing.length === 0) {
    for (const { id, createdAt, ...product } of products) {
      await db.product.create({
        data: { ...product, createdAt: new Date(createdAt) },
      });
    }
    console.log(`Seeded ${products.length} Nabda products into the empty preview catalog.`);
  } else {
    const byName = new Map();
    for (const row of existing) {
      const matches = byName.get(row.name) ?? [];
      matches.push(row);
      byName.set(row.name, matches);
    }

    const unexpected = existing
      .filter((row) => !expectedNames.has(row.name))
      .map((row) => `${row.name} (${row.slug})`);
    const missing = products
      .filter((product) => !byName.has(product.name))
      .map((product) => product.name);
    const duplicates = [...byName.entries()]
      .filter(([name, rows]) => expectedNames.has(name) && rows.length !== 1)
      .map(([name]) => name);
    const slugMismatches = products
      .filter((product) => {
        const rows = byName.get(product.name);
        return rows?.length === 1 && rows[0].slug !== product.slug;
      })
      .map((product) => product.name);

    if (unexpected.length || missing.length || duplicates.length || slugMismatches.length) {
      throw new Error([
        "Catalog mismatch; no product prices were changed.",
        unexpected.length ? `Unexpected products: ${unexpected.join("; ")}` : "",
        missing.length ? `Missing products: ${missing.join("; ")}` : "",
        duplicates.length ? `Duplicate product names: ${duplicates.join("; ")}` : "",
        slugMismatches.length ? `Name/slug mismatches: ${slugMismatches.join("; ")}` : "",
      ].filter(Boolean).join("\n"));
    }

    for (const product of products) {
      const match = byName.get(product.name)[0];
      await db.product.update({
        where: { id: match.id },
        data: { price: product.price },
      });
    }
    console.log(`Updated USD prices for ${products.length} exact-name matches; all other product fields were preserved.`);
  }
} finally {
  await db.$disconnect();
}
