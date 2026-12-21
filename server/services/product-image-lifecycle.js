import "server-only";

import { del } from "@vercel/blob";
import { db } from "@/server/db";
import {
  canAttachProductImageAsset,
  canDeleteProductImageAsset,
  parseManagedProductImageBlobUrl,
} from "@/lib/product-image-lifecycle";

function assertConfiguredBlobStore(parsedUrl) {
  const configuredHost = process.env.PRODUCT_IMAGE_BLOB_HOSTNAME?.trim().toLowerCase();
  if (!configuredHost) {
    throw new Error("PRODUCT_IMAGE_BLOB_HOSTNAME is missing; Blob deletion is safely disabled until the exact store hostname is configured.");
  }
  if (parsedUrl.hostname !== configuredHost) {
    throw new Error("This image does not belong to the configured Nabda Blob store; it was retained.");
  }
}

function logCleanupFailure(message, error, url) {
  // AR: لا نطبع أسرار البيئة؛ نسجل رابط الأصل ورسالة الخطأ لتسهيل إعادة المحاولة.
  // EN: Never log environment secrets; include the asset URL and error for safe retry diagnostics.
  console.error(`[product-images] ${message}`, { url, error: error instanceof Error ? error.message : String(error) });
}

async function getReferenceCounts(tx, url) {
  const [productReferences, orderItemReferences] = await Promise.all([
    tx.product.count({ where: { image: url } }),
    tx.orderItem.count({ where: { image: url } }),
  ]);
  return { productReferences, orderItemReferences };
}

/**
 * Adopt a Blob URL only when an existing product record proves it is already in use.
 * New products may attach only assets registered by the current upload flow or an existing asset row.
 */
export async function ensureExistingProductImageAssetRegistered(tx, imageUrl) {
  const parsedUrl = parseManagedProductImageBlobUrl(imageUrl);
  if (!parsedUrl || parsedUrl.kind !== "PRODUCT") return;

  const asset = await tx.productImageAsset.findUnique({ where: { url: parsedUrl.url } });
  if (!asset) {
    // This row is created only because the exact URL is currently referenced by an existing Product.
    await tx.productImageAsset.upsert({
      where: { url: parsedUrl.url },
      create: { url: parsedUrl.url, status: "ACTIVE" },
      update: { status: "ACTIVE" },
    });
  } else if (asset.status !== "ACTIVE" && asset.status !== "STAGING" && asset.status !== "PROCESSING") {
    // An existing product reference takes precedence over a stale pending-deletion flag.
    await tx.productImageAsset.update({ where: { id: asset.id }, data: { status: "ACTIVE" } });
  }
}

export async function assertProductImageCanBeAttached(tx, imageUrl, actorUserId) {
  const parsedUrl = parseManagedProductImageBlobUrl(imageUrl);
  if (!parsedUrl) {
    // Reject malformed URLs from a Vercel Blob host; local and approved external images remain valid.
    try {
      const hostname = new URL(imageUrl).hostname;
      if (hostname.endsWith(".public.blob.vercel-storage.com")) {
        throw Object.assign(new Error("This Blob image URL is not in the managed product-image format. Upload the image again."), { code: "PRODUCT_IMAGE_NOT_ATTACHABLE" });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes("managed product-image format")) throw error;
    }
    return;
  }
  if (parsedUrl.kind !== "PRODUCT") {
    throw Object.assign(new Error("Temporary uploads cannot be attached to products. Upload the image again."), { code: "PRODUCT_IMAGE_NOT_ATTACHABLE" });
  }

  const asset = await tx.productImageAsset.findUnique({ where: { url: parsedUrl.url } });
  const decision = canAttachProductImageAsset(asset, actorUserId);
  if (!decision.allowed) {
    throw Object.assign(new Error("This product image is no longer available for use. Upload it again."), { code: "PRODUCT_IMAGE_NOT_ATTACHABLE" });
  }

  if (asset?.status === "PENDING") {
    await tx.productImageAsset.update({
      where: { id: asset.id },
      data: { status: "ACTIVE" },
    });
  }
}

/** Mark a registered product image for deletion inside the same DB transaction as the product mutation. */
export async function markProductImageForCleanup(tx, imageUrl) {
  const parsedUrl = parseManagedProductImageBlobUrl(imageUrl);
  if (!parsedUrl || parsedUrl.kind !== "PRODUCT") return { status: "unmanaged" };

  const asset = await tx.productImageAsset.findUnique({ where: { url: parsedUrl.url } });
  if (!asset) return { status: "unregistered-legacy-blob" };

  const references = await getReferenceCounts(tx, parsedUrl.url);
  if (canDeleteProductImageAsset({
    asset,
    ...references,
    allowedStatuses: ["ACTIVE", "PENDING", "DELETE_PENDING"],
  })) {
    if (asset.status !== "DELETE_PENDING") {
      await tx.productImageAsset.update({ where: { id: asset.id }, data: { status: "DELETE_PENDING" } });
    }
    return { status: "delete-pending", url: parsedUrl.url };
  }

  if (asset.status === "DELETE_PENDING") {
    // A reference found during retry always wins over a stale deletion flag.
    await tx.productImageAsset.update({ where: { id: asset.id }, data: { status: "ACTIVE" } });
  }
  return { status: "still-referenced" };
}

/**
 * Delete only an asset which the database has already marked DELETE_PENDING.
 * If Blob deletion fails, retain the row for the cleanup-script retry.
 */
export async function deleteMarkedProductImageAsset(rawUrl) {
  const parsedUrl = parseManagedProductImageBlobUrl(rawUrl);
  if (!parsedUrl) return { ok: false, skipped: true, message: "Unrecognized managed image URL." };

  const deletionCheck = await db.$transaction(async (tx) => {
    const asset = await tx.productImageAsset.findUnique({ where: { url: parsedUrl.url } });
    if (!asset || asset.status !== "DELETE_PENDING") return { ok: false, message: "The image is not marked for deletion." };

    if (parsedUrl.kind === "PRODUCT") {
      const references = await getReferenceCounts(tx, parsedUrl.url);
      if (references.productReferences || references.orderItemReferences) {
        await tx.productImageAsset.update({ where: { id: asset.id }, data: { status: "ACTIVE" } });
        return { ok: false, message: "The image is still referenced and was retained." };
      }
    }
    return { ok: true };
  }, { isolationLevel: "Serializable" });

  if (!deletionCheck.ok) return { ok: false, skipped: true, message: deletionCheck.message };

  assertConfiguredBlobStore(parsedUrl);
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is missing; the image remains queued for cleanup.");
  }

  try {
    await del(parsedUrl.url);
    await db.productImageAsset.deleteMany({
      where: { url: parsedUrl.url, status: "DELETE_PENDING" },
    });
    return { ok: true };
  } catch (error) {
    logCleanupFailure("Blob deletion failed; asset remains queued for retry.", error, parsedUrl.url);
    throw error;
  }
}

/** Clean up an image from the current user's abandoned, uncommitted upload. */
export async function discardPendingProductImage(rawUrl, actorUserId) {
  const parsedUrl = parseManagedProductImageBlobUrl(rawUrl);
  if (!parsedUrl || parsedUrl.kind !== "PRODUCT") {
    return { ok: false, message: "This is not a managed product image." };
  }

  const result = await db.$transaction(async (tx) => {
    const asset = await tx.productImageAsset.findUnique({ where: { url: parsedUrl.url } });
    if (!asset || asset.status !== "PENDING" || asset.uploadedByUserId !== actorUserId) {
      return { status: "not-owned-pending" };
    }

    const references = await getReferenceCounts(tx, parsedUrl.url);
    if (references.productReferences || references.orderItemReferences) {
      await tx.productImageAsset.update({ where: { id: asset.id }, data: { status: "ACTIVE" } });
      return { status: "referenced" };
    }

    await tx.productImageAsset.update({ where: { id: asset.id }, data: { status: "DELETE_PENDING" } });
    return { status: "delete-pending", url: parsedUrl.url };
  }, { isolationLevel: "Serializable" });

  if (result.status !== "delete-pending") {
    return { ok: result.status === "referenced", skipped: true, message: result.status };
  }

  await deleteMarkedProductImageAsset(result.url);
  return { ok: true };
}

/** Record staging-delete failure so the cleanup job can retry after an interrupted upload. */
export async function markStagingImageForCleanup(rawUrl, ownerUserId) {
  const parsedUrl = parseManagedProductImageBlobUrl(rawUrl);
  if (!parsedUrl || parsedUrl.kind !== "STAGING" || parsedUrl.ownerId !== ownerUserId) return;

  await db.productImageAsset.updateMany({
    where: {
      url: parsedUrl.url,
      uploadedByUserId: ownerUserId,
      status: "PROCESSING",
    },
    data: { status: "DELETE_PENDING" },
  });
}

export async function removeStagingImageRecord(rawUrl, ownerUserId) {
  const parsedUrl = parseManagedProductImageBlobUrl(rawUrl);
  if (!parsedUrl || parsedUrl.kind !== "STAGING" || parsedUrl.ownerId !== ownerUserId) return;
  await db.productImageAsset.deleteMany({
    where: { url: parsedUrl.url, uploadedByUserId: ownerUserId, status: "PROCESSING" },
  });
}

export function reportCleanupFailure(error, url) {
  logCleanupFailure("Image cleanup failed.", error, url);
}
