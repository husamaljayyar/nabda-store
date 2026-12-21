import { config as loadEnv } from "dotenv";
import { createPrismaClient } from "../server/prisma-client.js";
import { products } from "../data/products.js";

// AR: حمّل إعدادات القاعدة محلياً. لا نطبع أي أسرار في السجل.
// EN: Load local database settings. Never print secrets to the console.
loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

if (process.env.NODE_ENV === "production") {
  throw new Error("This portfolio-only price update is disabled in production.");
}
if (!process.argv.includes("--apply")) {
  console.log("Preview only. To update prices for the 12 seeded Nabda portfolio products, run:");
  console.log("npm run db:update-portfolio-prices -- --apply");
  console.log("Only the price column is updated; stock and product content are preserved.");
  process.exit(0);
}

const db = createPrismaClient();
try {
  let updated = 0;
  const missing = [];
  for (const product of products) {
    const result = await db.product.updateMany({
      where: { slug: product.slug },
      data: { price: product.price },
    });
    if (result.count) updated += result.count;
    else missing.push(product.slug);
  }
  console.log(`Updated USD prices for ${updated} existing portfolio products.`);
  if (missing.length) console.warn(`Products not found (not created): ${missing.join(", ")}`);
  console.log("Inventory, descriptions, images and order history were not changed.");
} finally {
  await db.$disconnect();
}
