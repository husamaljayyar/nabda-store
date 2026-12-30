import { createPrismaClient } from "../server/prisma-client.js";
import { products } from "../data/products.js";

const REQUIRED_FLAG = "RUN_2026_12_30_CATALOG_PRICE_UPDATE_16";

if (process.env.VERCEL_ENV !== "production") {
  throw new Error("Production catalog price sync is only allowed in a production deployment.");
}
if (process.env.NABDA_PRICE_SYNC_ONCE !== REQUIRED_FLAG) {
  throw new Error("The one-time production price sync flag is missing or invalid.");
}

const db = createPrismaClient();

try {
  const result = await db.$transaction(async (tx) => {
    const expected = products.map(({ slug, name, price }) => ({
      slug,
      name,
      price: Number(price).toFixed(2),
    }));

    const expectedSlugs = new Set(expected.map((product) => product.slug));
    const expectedNames = new Set(expected.map((product) => product.name));

    if (
      expected.length !== 16 ||
      expectedSlugs.size !== expected.length ||
      expectedNames.size !== expected.length
    ) {
      throw new Error("The canonical source catalog must contain exactly 16 unique products.");
    }

    const existing = await tx.product.findMany({
      select: { id: true, name: true, slug: true, price: true },
    });

    if (existing.length !== expected.length) {
      throw new Error(`Catalog count mismatch: expected 16 products, found ${existing.length}; no prices were changed.`);
    }

    const bySlug = new Map(existing.map((row) => [row.slug, row]));
    for (const product of expected) {
      const row = bySlug.get(product.slug);
      if (!row || row.name !== product.name) {
        throw new Error(`Catalog identity mismatch for ${product.slug}; no prices were changed.`);
      }
    }

    for (const row of existing) {
      if (!expectedSlugs.has(row.slug) || !expectedNames.has(row.name)) {
        throw new Error(`Unexpected catalog product ${row.name} (${row.slug}); no prices were changed.`);
      }
    }

    const changed = [];
    for (const product of products) {
      const row = bySlug.get(product.slug);
      const price = Number(product.price).toFixed(2);
      if (Number(row.price).toFixed(2) !== price) {
        await tx.product.update({
          where: { id: row.id },
          data: { price: product.price },
        });
        changed.push({ name: product.name, price: `$${price}` });
      }
    }

    const verified = await tx.product.findMany({
      where: { slug: { in: expected.map((product) => product.slug) } },
      select: { name: true, slug: true, price: true },
    });
    const verifiedBySlug = new Map(verified.map((row) => [row.slug, row]));

    if (verified.length !== expected.length) {
      throw new Error("Post-update catalog count verification failed; transaction rolled back.");
    }

    for (const product of expected) {
      const row = verifiedBySlug.get(product.slug);
      if (!row || row.name !== product.name || Number(row.price).toFixed(2) !== product.price) {
        throw new Error(`Post-update verification failed for ${product.slug}; transaction rolled back.`);
      }
    }

    return {
      updatedCount: changed.length,
      productCount: verified.length,
      changed,
      changedColumns: ["Product.price"],
    };
  }, { maxWait: 10000, timeout: 30000 });

  console.log("PRODUCTION_PRICE_SYNC_COMPLETE", JSON.stringify(result));
} finally {
  await db.$disconnect();
}
