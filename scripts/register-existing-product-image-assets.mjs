// AR: يسجل روابط Blob الموجودة مسبقاً في Product وOrderItem كأصول نشطة؛ لا يحذف ولا يرفع أي ملف.
// EN: Backfills registry rows for existing Product and OrderItem Blob URLs; it never deletes or uploads files.
import { config as loadEnv } from "dotenv";
import { createPrismaClient } from "../server/prisma-client.js";
import { parseManagedProductImageBlobUrl } from "../lib/product-image-lifecycle.js";

loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

const args = new Set(process.argv.slice(2));
const execute = args.has("--execute");
const allowProduction = args.has("--allow-production");
const configuredBlobHost = process.env.PRODUCT_IMAGE_BLOB_HOSTNAME?.trim().toLowerCase();

if (execute && process.env.NODE_ENV === "production" && !allowProduction) {
  console.error("Refusing registry backfill in production without the explicit --allow-production flag.");
  process.exit(1);
}
if (execute && !configuredBlobHost) {
  console.error("Set PRODUCT_IMAGE_BLOB_HOSTNAME to the exact Blob store hostname before running the backfill.");
  process.exit(1);
}

const db = createPrismaClient();
try {
  const [products, orderItems] = await Promise.all([
    db.product.findMany({ select: { image: true } }),
    db.orderItem.findMany({ select: { image: true } }),
  ]);

  const references = new Map();
  for (const record of [...products, ...orderItems]) {
    const parsed = parseManagedProductImageBlobUrl(record.image);
    if (parsed?.kind === "PRODUCT") references.set(parsed.url, { url: parsed.url, hostname: parsed.hostname });
  }

  const urls = [...references.keys()];
  const [productCounts, orderCounts, existingAssets] = await Promise.all([
    db.product.groupBy({ by: ["image"], _count: { _all: true } }),
    db.orderItem.groupBy({ by: ["image"], _count: { _all: true } }),
    urls.length ? db.productImageAsset.findMany({ where: { url: { in: urls } }, select: { url: true, status: true } }) : Promise.resolve([]),
  ]);

  const candidateSet = new Set(urls);
  const productCountByUrl = new Map(productCounts.filter((row) => candidateSet.has(row.image)).map((row) => [row.image, row._count._all]));
  const orderCountByUrl = new Map(orderCounts.filter((row) => candidateSet.has(row.image)).map((row) => [row.image, row._count._all]));
  const existingByUrl = new Map(existingAssets.map((asset) => [asset.url, asset]));
  const report = urls.map((url) => {
    const parsed = parseManagedProductImageBlobUrl(url);
    const existing = existingByUrl.get(url);
    const isConfiguredStore = Boolean(configuredBlobHost) && parsed.hostname === configuredBlobHost;
    return {
      url,
      productReferences: productCountByUrl.get(url) ?? 0,
      orderItemReferences: orderCountByUrl.get(url) ?? 0,
      existingStatus: existing?.status ?? null,
      action: !isConfiguredStore
        ? "SKIP_DIFFERENT_OR_UNCONFIGURED_STORE"
        : !existing
          ? "CREATE_ACTIVE_ASSET_RECORD"
          : existing.status !== "ACTIVE"
            ? "RESTORE_AS_ACTIVE"
            : "ALREADY_REGISTERED_ACTIVE",
    };
  });

  let insertedOrRestored = 0;
  if (execute) {
    for (const row of report) {
      if (!["CREATE_ACTIVE_ASSET_RECORD", "RESTORE_AS_ACTIVE"].includes(row.action)) continue;
      const changed = await db.$transaction(async (tx) => {
        const [productReferences, orderItemReferences] = await Promise.all([
          tx.product.count({ where: { image: row.url } }),
          tx.orderItem.count({ where: { image: row.url } }),
        ]);
        if (!productReferences && !orderItemReferences) return false;

        const current = await tx.productImageAsset.findUnique({ where: { url: row.url } });
        if (!current) {
          await tx.productImageAsset.create({ data: { url: row.url, status: "ACTIVE" } });
          return true;
        }
        if (current.status !== "ACTIVE") {
          await tx.productImageAsset.update({ where: { id: current.id }, data: { status: "ACTIVE" } });
          return true;
        }
        return false;
      }, { isolationLevel: "Serializable" });
      if (changed) insertedOrRestored += 1;
    }
  }

  console.log(JSON.stringify({
    mode: execute ? "EXECUTE_REGISTRY_BACKFILL" : "DRY_RUN",
    productRowsScanned: products.length,
    orderItemRowsScanned: orderItems.length,
    uniqueReferencedBlobImages: report.length,
    insertedOrRestored,
    report,
  }, null, 2));
  if (!execute) console.log("Dry run only. Review the URLs, then add --execute to insert ACTIVE registry rows. No products or orders are changed.");
} finally {
  await db.$disconnect();
}
