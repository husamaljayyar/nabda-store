// AR: تنظيف أصول الصور المسجلة واليتيمة. الوضع الافتراضي Dry Run ولا يغيّر قاعدة البيانات أو Blob.
// EN: Clean registered orphan/staging assets. Dry-run is the default and performs no writes.
import { config as loadEnv } from "dotenv";
import { del, list } from "@vercel/blob";
import { createPrismaClient } from "../server/prisma-client.js";
import { canDeleteProductImageAsset, parseManagedProductImageBlobUrl } from "../lib/product-image-lifecycle.js";

loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

const args = new Set(process.argv.slice(2));
const execute = args.has("--execute");
const allowProduction = args.has("--allow-production");
const rawGraceHours = Number(process.env.PRODUCT_IMAGE_ASSET_GRACE_HOURS ?? 24);
const graceHours = Number.isFinite(rawGraceHours) && rawGraceHours >= 1 && rawGraceHours <= 720 ? rawGraceHours : 24;

if (execute && process.env.NODE_ENV === "production" && !allowProduction) {
  console.error("Refusing Blob cleanup in production without the explicit --allow-production flag.");
  process.exit(1);
}
const configuredBlobHost = process.env.PRODUCT_IMAGE_BLOB_HOSTNAME?.trim().toLowerCase();
if (execute && !configuredBlobHost) {
  console.error("PRODUCT_IMAGE_BLOB_HOSTNAME must be set to the exact Vercel Blob store hostname before deleting anything.");
  process.exit(1);
}
if (execute && !process.env.BLOB_READ_WRITE_TOKEN) {
  console.error("BLOB_READ_WRITE_TOKEN is required for execution. Dry-run is still available without it.");
  process.exit(1);
}

const db = createPrismaClient();
const cutoff = new Date(Date.now() - graceHours * 60 * 60 * 1000);
const results = [];
const unregisteredResults = [];

try {
  const candidates = await db.productImageAsset.findMany({
    where: {
      status: { in: ["STAGING", "PROCESSING", "PENDING", "DELETE_PENDING"] },
      updatedAt: { lt: cutoff },
    },
    orderBy: { updatedAt: "asc" },
  });

  for (const asset of candidates) {
    const parsed = parseManagedProductImageBlobUrl(asset.url);
    if (!parsed) {
      results.push({ url: asset.url, status: "SKIPPED_UNRECOGNIZED_URL", action: "retained" });
      continue;
    }
    if (parsed.hostname !== configuredBlobHost) {
      results.push({ url: asset.url, status: configuredBlobHost ? "SKIPPED_DIFFERENT_BLOB_STORE" : "SKIPPED_STORE_HOST_NOT_CONFIGURED", action: "retained" });
      continue;
    }
    if (parsed.kind === "STAGING" && asset.uploadedByUserId != null && parsed.ownerId !== asset.uploadedByUserId) {
      results.push({ url: asset.url, status: "SKIPPED_OWNER_MISMATCH", action: "retained" });
      continue;
    }

    const [productReferences, orderItemReferences] = parsed.kind === "PRODUCT"
      ? await Promise.all([
        db.product.count({ where: { image: asset.url } }),
        db.orderItem.count({ where: { image: asset.url } }),
      ])
      : [0, 0];

    const canDelete = parsed.kind === "STAGING"
      ? ["STAGING", "PROCESSING", "DELETE_PENDING"].includes(asset.status)
      : canDeleteProductImageAsset({
        asset,
        productReferences,
        orderItemReferences,
        allowedStatuses: ["PENDING", "DELETE_PENDING"],
      });

    if (!canDelete) {
      if (parsed.kind === "PRODUCT" && (productReferences || orderItemReferences) && asset.status !== "ACTIVE" && execute) {
        await db.productImageAsset.update({ where: { id: asset.id }, data: { status: "ACTIVE" } });
      }
      results.push({
        url: asset.url,
        status: productReferences || orderItemReferences ? "SKIPPED_STILL_REFERENCED" : "SKIPPED_STATUS_OR_AGE",
        productReferences,
        orderItemReferences,
        action: "retained",
      });
      continue;
    }

    if (!execute) {
      results.push({
        url: asset.url,
        status: "WOULD_DELETE",
        productReferences,
        orderItemReferences,
        action: "dry-run",
      });
      continue;
    }

    // Re-check and mark within a serializable transaction before touching external storage.
    const decision = await db.$transaction(async (tx) => {
      const current = await tx.productImageAsset.findUnique({ where: { id: asset.id } });
      if (!current || current.updatedAt >= cutoff || !["STAGING", "PROCESSING", "PENDING", "DELETE_PENDING"].includes(current.status)) {
        return { eligible: false, reason: "changed-since-scan" };
      }
      if (parsed.kind === "STAGING" && current.uploadedByUserId != null && current.uploadedByUserId !== parsed.ownerId) {
        return { eligible: false, reason: "owner-mismatch" };
      }
      if (parsed.kind === "PRODUCT") {
        const [productCount, orderCount] = await Promise.all([
          tx.product.count({ where: { image: current.url } }),
          tx.orderItem.count({ where: { image: current.url } }),
        ]);
        if (productCount || orderCount) {
          if (current.status !== "ACTIVE") await tx.productImageAsset.update({ where: { id: current.id }, data: { status: "ACTIVE" } });
          return { eligible: false, reason: "still-referenced" };
        }
      } else if (current.status === "ACTIVE") {
        return { eligible: false, reason: "unexpected-active-staging" };
      }

      if (current.status !== "DELETE_PENDING") {
        await tx.productImageAsset.update({ where: { id: current.id }, data: { status: "DELETE_PENDING" } });
      }
      return { eligible: true };
    }, { isolationLevel: "Serializable" });

    if (!decision.eligible) {
      results.push({ url: asset.url, status: `SKIPPED_${decision.reason.toUpperCase().replaceAll("-", "_")}`, action: "retained" });
      continue;
    }

    try {
      await del(asset.url);
      await db.productImageAsset.deleteMany({ where: { id: asset.id, status: "DELETE_PENDING" } });
      results.push({ url: asset.url, status: "DELETED", action: "deleted" });
    } catch (error) {
      console.error("Blob deletion failed; asset row retained for retry.", {
        url: asset.url,
        error: error instanceof Error ? error.message : String(error),
      });
      results.push({ url: asset.url, status: "DELETE_FAILED_RETAINED_FOR_RETRY", action: "retry-later" });
    }
  }

  // AR: نفحص أيضاً ملفات المسارين المخصصين في Blob التي لم يصل تسجيلها إلى قاعدة البيانات.
  // EN: Also inspect stale objects under our two dedicated prefixes when the exact store is configured.
  // The registry query above is still authoritative for registered assets; this catches webhook/DB failures.
  if (configuredBlobHost && process.env.BLOB_READ_WRITE_TOKEN) {
    for (const prefix of ["products/", "product-image-staging/"]) {
      let cursor;
      do {
        const page = await list({ prefix, cursor, limit: 1000 });
        for (const blob of page.blobs) {
          const parsed = parseManagedProductImageBlobUrl(blob.url);
          if (!parsed || parsed.hostname !== configuredBlobHost) continue;
          const uploadedAt = new Date(blob.uploadedAt);
          if (!Number.isFinite(uploadedAt.getTime()) || uploadedAt >= cutoff) continue;

          const registeredAsset = await db.productImageAsset.findUnique({ where: { url: parsed.url }, select: { id: true } });
          if (registeredAsset) continue;

          const [productReferences, orderItemReferences] = parsed.kind === "PRODUCT"
            ? await Promise.all([
              db.product.count({ where: { image: parsed.url } }),
              db.orderItem.count({ where: { image: parsed.url } }),
            ])
            : [0, 0];

          if (productReferences || orderItemReferences) {
            unregisteredResults.push({
              url: parsed.url,
              uploadedAt: uploadedAt.toISOString(),
              status: "UNREGISTERED_BUT_REFERENCED_RETAINED",
              productReferences,
              orderItemReferences,
              action: "retained; run images:assets:register after reviewing the store host",
            });
            continue;
          }

          if (!execute) {
            unregisteredResults.push({
              url: parsed.url,
              uploadedAt: uploadedAt.toISOString(),
              status: "WOULD_DELETE_UNREGISTERED_ORPHAN",
              action: "dry-run",
            });
            continue;
          }

          // With no registry row, no new product can attach this URL through the application.
          // Still re-check references and registry membership immediately before the external delete.
          const stillOrphaned = await db.$transaction(async (tx) => {
            const [asset, productCount, orderCount] = await Promise.all([
              tx.productImageAsset.findUnique({ where: { url: parsed.url }, select: { id: true } }),
              tx.product.count({ where: { image: parsed.url } }),
              tx.orderItem.count({ where: { image: parsed.url } }),
            ]);
            return !asset && productCount === 0 && orderCount === 0;
          }, { isolationLevel: "Serializable" });

          if (!stillOrphaned) {
            unregisteredResults.push({ url: parsed.url, status: "SKIPPED_CHANGED_OR_REFERENCED", action: "retained" });
            continue;
          }

          try {
            await del(parsed.url);
            unregisteredResults.push({ url: parsed.url, status: "DELETED_UNREGISTERED_ORPHAN", action: "deleted" });
          } catch (error) {
            console.error("Unregistered Blob orphan deletion failed; it will be inspected again later.", {
              url: parsed.url,
              error: error instanceof Error ? error.message : String(error),
            });
            unregisteredResults.push({ url: parsed.url, status: "DELETE_FAILED_UNREGISTERED_ORPHAN", action: "retry-on-next-scan" });
          }
        }
        cursor = page.cursor;
      } while (page.hasMore && cursor);
    }
  }

  const allResults = [...results, ...unregisteredResults];
  const deletedStatuses = execute
    ? ["DELETED", "DELETED_UNREGISTERED_ORPHAN"]
    : ["WOULD_DELETE", "WOULD_DELETE_UNREGISTERED_ORPHAN"];
  const summary = {
    mode: execute ? "EXECUTE" : "DRY_RUN",
    graceHours,
    cutoff: cutoff.toISOString(),
    registeredAssetsInspected: candidates.length,
    unregisteredBlobObjectsInspected: unregisteredResults.length,
    wouldDeleteOrDeleted: allResults.filter((result) => deletedStatuses.includes(result.status)).length,
    retained: allResults.filter((result) => !deletedStatuses.includes(result.status)).length,
    results: allResults,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (!execute) console.log("Dry run only. Registered assets and stale unregistered objects under products/ and product-image-staging/ were inspected when Blob credentials and the exact store hostname were available. Add --execute only after reviewing every candidate.");
} finally {
  await db.$disconnect();
}
