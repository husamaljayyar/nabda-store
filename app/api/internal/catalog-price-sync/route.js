import { timingSafeEqual } from "node:crypto";
import { products } from "@/data/products";
import { db } from "@/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REQUIRED_CONFIRMATION = "UPDATE_NABDA_CATALOG_PRICES_2026_12_30";

function hasValidToken(request) {
  const token = process.env.NABDA_PRICE_SYNC_TOKEN;
  const supplied = request.headers.get("authorization") ?? "";
  if (!token) return false;

  const expected = Buffer.from(`Bearer ${token}`);
  const actual = Buffer.from(supplied);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function POST(request) {
  if (process.env.VERCEL_ENV !== "production") {
    return Response.json({ error: "Not found." }, { status: 404 });
  }

  if (!process.env.NABDA_PRICE_SYNC_TOKEN) {
    return Response.json({ error: "Sync is not configured." }, { status: 503 });
  }

  if (!hasValidToken(request)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (body?.confirmation !== REQUIRED_CONFIRMATION) {
    return Response.json({ error: "Explicit confirmation is required." }, { status: 400 });
  }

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
        throw new Error(`Catalog count mismatch: expected 16 products, found ${existing.length}; no changes committed.`);
      }

      const bySlug = new Map(existing.map((row) => [row.slug, row]));
      for (const product of expected) {
        const row = bySlug.get(product.slug);
        if (!row || row.name !== product.name) {
          throw new Error(`Catalog identity mismatch for ${product.slug}; no changes committed.`);
        }
      }

      for (const row of existing) {
        if (!expectedSlugs.has(row.slug) || !expectedNames.has(row.name)) {
          throw new Error(`Unexpected catalog product ${row.name} (${row.slug}); no changes committed.`);
        }
      }

      for (const product of products) {
        const row = bySlug.get(product.slug);
        if (Number(row.price).toFixed(2) !== Number(product.price).toFixed(2)) {
          await tx.product.update({
            where: { id: row.id },
            data: { price: product.price },
          });
        }
      }

      const verified = await tx.product.findMany({
        where: { slug: { in: expected.map((product) => product.slug) } },
        select: { name: true, slug: true, price: true },
      });
      const verifiedBySlug = new Map(verified.map((row) => [row.slug, row]));

      for (const product of expected) {
        const row = verifiedBySlug.get(product.slug);
        if (!row || row.name !== product.name || Number(row.price).toFixed(2) !== product.price) {
          throw new Error(`Post-update verification failed for ${product.slug}; transaction rolled back.`);
        }
      }

      return {
        updatedCount: expected.filter((product) => {
          const oldRow = bySlug.get(product.slug);
          return Number(oldRow.price).toFixed(2) !== product.price;
        }).length,
        productCount: verified.length,
        products: expected.map(({ name, price }) => ({ name, price: `$${price}` })),
        changedColumns: ["Product.price"],
      };
    }, { maxWait: 10000, timeout: 30000 });

    return Response.json({ ok: true, ...result });
  } catch (error) {
    console.error("Nabda catalog price sync failed:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Price update failed." },
      { status: 409 },
    );
  }
}
