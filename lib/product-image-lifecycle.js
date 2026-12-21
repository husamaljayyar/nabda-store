// AR: قواعد نقية لدورة حياة الصور؛ يمكن اختبارها دون اتصال بقاعدة البيانات أو Blob.
// EN: Pure product-image lifecycle rules; these can be tested without a database or Blob connection.

const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";
const PRODUCT_PATH = new RegExp(`^/products/${UUID}\\.webp$`, "i");
const STAGING_PATH = new RegExp(`^/product-image-staging/(\\d+)/${UUID}$`, "i");

/**
 * Validate only the URL shapes created by our upload service.
 * A matching URL is not sufficient authorization by itself: server code must also
 * find the exact URL in ProductImageAsset before deleting it.
 */
export function parseManagedProductImageBlobUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return null;

  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (
    url.protocol !== "https:"
    || !url.hostname.endsWith(BLOB_HOST_SUFFIX)
    || url.port
    || url.username
    || url.password
    || url.search
    || url.hash
  ) return null;

  if (PRODUCT_PATH.test(url.pathname)) {
    return { kind: "PRODUCT", url: url.toString(), hostname: url.hostname };
  }

  const stagingMatch = url.pathname.match(STAGING_PATH);
  if (stagingMatch) {
    return {
      kind: "STAGING",
      url: url.toString(),
      hostname: url.hostname,
      ownerId: Number(stagingMatch[1]),
    };
  }

  return null;
}

export function canAttachProductImageAsset(asset, actorUserId) {
  if (!asset) return { allowed: false, managed: true, reason: "unregistered-blob" };
  if (asset.status === "ACTIVE") return { allowed: true, managed: true, reason: "active" };
  if (asset.status === "PENDING" && asset.uploadedByUserId === actorUserId) {
    return { allowed: true, managed: true, reason: "owned-pending-upload" };
  }
  return { allowed: false, managed: true, reason: asset.status === "DELETE_PENDING" ? "deletion-pending" : "not-owned-or-not-ready" };
}

export function hasProductImageReferences({ productReferences = 0, orderItemReferences = 0 }) {
  return productReferences > 0 || orderItemReferences > 0;
}

export function canDeleteProductImageAsset({ asset, productReferences = 0, orderItemReferences = 0, allowedStatuses = [] }) {
  if (!asset || !allowedStatuses.includes(asset.status)) return false;
  if (hasProductImageReferences({ productReferences, orderItemReferences })) return false;
  return true;
}
