import { createPrismaClient } from "../server/prisma-client.js";

const REQUIRED_FLAG = "READ_ONLY_CATALOG_CHECK_2026_12_30";

if (process.env.VERCEL_ENV !== "production") {
  throw new Error("Production catalog inspection is only allowed in a production deployment.");
}
if (process.env.NABDA_CATALOG_DIAGNOSTIC !== REQUIRED_FLAG) {
  throw new Error("The read-only production diagnostic flag is missing or invalid.");
}

const db = createPrismaClient();

try {
  const rows = await db.product.findMany({
    orderBy: { id: "asc" },
    select: { id: true, slug: true, name: true, price: true },
  });
  const products = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    price: Number(row.price).toFixed(2),
  }));
  console.log("PRODUCTION_CATALOG_READ_ONLY", JSON.stringify({
    count: products.length,
    products,
  }));
} finally {
  await db.$disconnect();
}
