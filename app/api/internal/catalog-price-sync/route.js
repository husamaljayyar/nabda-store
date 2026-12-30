import { timingSafeEqual } from "node:crypto";
import { products } from "@/data/products";
import { db } from "@/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const REQUIRED_CONFIRMATION = "UPDATE_NABDA_CATALOG_PRICES_2026_12_30";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

function tokenMatches(supplied) {
  const token = process.env.NABDA_PRICE_SYNC_TOKEN;
  if (!token || typeof supplied !== "string") return false;

  const expected = Buffer.from(token);
  const actual = Buffer.from(supplied);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function notProduction() {
  return process.env.VERCEL_ENV !== "production";
}

async function applyPriceUpdate() {
  return db.$transaction(async (tx) => {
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
}

async function syncResponse() {
  try {
    const result = await applyPriceUpdate();
    return Response.json({ ok: true, ...result }, { headers: NO_STORE });
  } catch (error) {
    console.error("Nabda catalog price sync failed:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Price update failed." },
      { status: 409, headers: NO_STORE },
    );
  }
}

// POST is the normal protected invocation path.
export async function POST(request) {
  if (notProduction()) {
    return Response.json({ error: "Not found." }, { status: 404, headers: NO_STORE });
  }
  if (!tokenMatches((request.headers.get("authorization") ?? "").replace(/^Bearer /, ""))) {
    return Response.json({ error: "Unauthorized." }, { status: 401, headers: NO_STORE });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400, headers: NO_STORE });
  }
  if (body?.confirmation !== REQUIRED_CONFIRMATION) {
    return Response.json({ error: "Explicit confirmation is required." }, { status: 400, headers: NO_STORE });
  }

  return syncResponse();
}

// One-time GET fallback for the deployment runner; token and confirmation are required.
// This handler will be removed immediately after the production update.
export async function GET(request) {
  if (notProduction()) {
    return Response.json({ error: "Not found." }, { status: 404, headers: NO_STORE });
  }

  const params = new URL(request.url).searchParams;
  if (!tokenMatches(params.get("token") ?? "")) {
    return Response.json({ error: "Unauthorized." }, { status: 401, headers: NO_STORE });
  }
  if (params.get("confirmation") !== REQUIRED_CONFIRMATION) {
    return Response.json({ error: "Explicit confirmation is required." }, { status: 400, headers: NO_STORE });
  }

  return syncResponse();
}
