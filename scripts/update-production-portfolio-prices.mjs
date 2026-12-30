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
    const expected = products.map(({ slug, price }) => ({
      slug,
      price: Number(price).toFixed(2),
    }));
    const expectedSlugs = new Set(expected.map((product) => product.slug));

    if (expected.length !== 16 || expectedSlugs.size !== expected.length) {
      throw new Error("The canonical source catalog must contain exactly 16 unique product slugs.");
    }

    const existing = await tx.product.findMany({
      select: { id: true, slug: true, price: true },
    });

    if (existing.length !== expected.length) {
      throw new Error(`Catalog count mismatch: expected 16 products, found ${existing.length}; no prices were changed.`);
    }

    const bySlug = new Map();
    for (const row of existing) {
      if (bySlug.has(row.slug)) {
        throw new Error(`Duplicate production product slug ${row.slug}; no prices were changed.`);
      }
      bySlug.set(row.slug, row);
    }

    const missing = expected.filter((product) => !bySlug.has(product.slug)).map((product) => product.slug);
    const unexpected = existing.filter((row) => !expectedSlugs.has(row.slug)).map((row) => row.slug);
    if (missing.length || unexpected.length) {
      throw new Error([
        "Catalog slug mismatch; no prices were changed.",
        missing.length ? `Missing slugs: ${missing.join(", ")}` : "",
        unexpected.length ? `Unexpected slugs: ${unexpected.join(", ")}` : "",
      ].filter(Boolean).join("\\n"));
    }

    const changed = [];
    for (const product of expected) {
      const row = bySlug.get(product.slug);
      if (Number(row.price).toFixed(2) !== product.price) {
        await tx.product.update({
          where: { id: row.id },
          data: { price: product.price },
        });
        changed.push({ slug: product.slug, price: `$${product.price}` });
      }
    }

    const verified = await tx.product.findMany({
      where: { slug: { in: expected.map((product) => product.slug) } },
      select: { slug: true, price: true },
    });
    const verifiedBySlug = new Map(verified.map((row) => [row.slug, row]));

    if (verified.length !== expected.length) {
      throw new Error("Post-update catalog count verification failed; transaction rolled back.");
    }
    for (const product of expected) {
      const row = verifiedBySlug.get(product.slug);
      if (!row || Number(row.price).toFixed(2) !== product.price) {
        throw new Error(`Post-update verification failed for ${product.slug}; transaction rolled back.`);
      }
    }

    return {
      updatedCount: changed.length,
      productCount: verified.length,
      changed,
      changedColumns: ["Product.price"],
      matchedBy: "exact Product.slug",
    };
  }, { maxWait: 10000, timeout: 30000 });

  console.log("PRODUCTION_PRICE_SYNC_COMPLETE", JSON.stringify(result));
} finally {
  await db.$disconnect();
}
