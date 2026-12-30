import { config as loadEnv } from "dotenv";
import { createPrismaClient } from "../server/prisma-client.js";
import { products } from "../data/products.js";

loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

if (process.env.NODE_ENV === "production") {
  throw new Error("This portfolio-only price update is disabled in production.");
}
if (!process.argv.includes("--apply")) {
  console.log("Preview only. To apply the 16 exact-name Nabda catalog price updates, run:");
  console.log("npm run db:update-portfolio-prices -- --apply");
  console.log("Only Product.price is updated; existing product fields and order snapshots are preserved.");
  process.exit(0);
}

const db = createPrismaClient();
try {
  const rows = await db.product.findMany({ select: { id: true, name: true, slug: true } });
  const expectedNames = new Set(products.map((product) => product.name));
  const byName = new Map();
  for (const row of rows) {
    const matches = byName.get(row.name) ?? [];
    matches.push(row);
    byName.set(row.name, matches);
  }

  const unexpected = rows.filter((row) => !expectedNames.has(row.name)).map((row) => `${row.name} (${row.slug})`);
  const missing = products.filter((product) => !byName.has(product.name)).map((product) => product.name);
  const duplicates = [...byName.entries()]
    .filter(([name, matches]) => expectedNames.has(name) && matches.length !== 1)
    .map(([name]) => name);
  const slugMismatches = products
    .filter((product) => {
      const matches = byName.get(product.name);
      return matches?.length === 1 && matches[0].slug !== product.slug;
    })
    .map((product) => product.name);

  if (unexpected.length || missing.length || duplicates.length || slugMismatches.length) {
    throw new Error([
      "Catalog mismatch; no prices were changed.",
      unexpected.length ? `Unexpected products: ${unexpected.join("; ")}` : "",
      missing.length ? `Missing products: ${missing.join("; ")}` : "",
      duplicates.length ? `Duplicate product names: ${duplicates.join("; ")}` : "",
      slugMismatches.length ? `Name/slug mismatches: ${slugMismatches.join("; ")}` : "",
    ].filter(Boolean).join("\n"));
  }

  for (const product of products) {
    const match = byName.get(product.name)[0];
    await db.product.update({ where: { id: match.id }, data: { price: product.price } });
  }
  console.log(`Updated USD prices for ${products.length} exact-name matches.`);
  console.log("Inventory, descriptions, images, product details and existing order snapshots were not changed.");
} finally {
  await db.$disconnect();
}
