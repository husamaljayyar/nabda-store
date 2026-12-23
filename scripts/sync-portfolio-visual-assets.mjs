// AR: يزامن مراجع صور المنتجات التجريبية المحددة مع السجل المركزي. افتراضياً يعرض التغييرات دون تنفيذها.
// EN: Syncs selected demo-product image references with the central registry. Dry-run is the default.
import { config as loadEnv } from "dotenv";
import { createPrismaClient } from "../server/prisma-client.js";
import { images } from "../data/images.js";

// AR: Node لا يحمّل .env.local تلقائياً؛ نحمل .env أولاً ثم نسمح للقيم المحلية باستبدالها.
// EN: Node does not load .env.local automatically; load .env first, then let local values override it.
loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

const ASSET_OVERRIDES = {
  "citrus-veil": images.products["citrus-veil"],
  "heritage-automatic": images.products["heritage-automatic"],
  "oud-sunset": images.products["oud-sunset"],
  "solstice-field": images.products["solstice-field"],
  "horizon-auto": images.products["horizon-auto"],
};
const apply = process.argv.includes("--apply");

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to sync portfolio images in production.");
  process.exit(1);
}
if (process.env.DEMO_MODE !== "true") {
  console.error("Refusing to sync portfolio images: set DEMO_MODE=true for a demo database.");
  process.exit(1);
}

const db = createPrismaClient();
try {
  const current = await db.product.findMany({
    where: { slug: { in: Object.keys(ASSET_OVERRIDES) } },
    select: { slug: true, image: true },
  });

  for (const [slug, image] of Object.entries(ASSET_OVERRIDES)) {
    const row = current.find((product) => product.slug === slug);
    if (!row) {
      console.warn(`Skipped ${slug}: product was not found.`);
      continue;
    }
    if (row.image === image) {
      console.log(`${slug}: already up to date.`);
      continue;
    }
    console.log(`${slug}: ${row.image} -> ${image}`);
    if (apply) {
      await db.product.update({ where: { slug }, data: { image } });
      console.log(`Updated ${slug}.`);
    }
  }

  if (!apply) console.log("Dry run only. Re-run with --apply to update the five portfolio image URLs.");
  else console.log("Portfolio image references synced. No prices, stock or order records were changed.");
} finally {
  await db.$disconnect();
}
