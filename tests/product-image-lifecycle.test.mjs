import test from "node:test";
import assert from "node:assert/strict";
import {
  canAttachProductImageAsset,
  canDeleteProductImageAsset,
  hasProductImageReferences,
  parseManagedProductImageBlobUrl,
} from "../lib/product-image-lifecycle.js";

const productUrl = "https://store123.public.blob.vercel-storage.com/products/123e4567-e89b-42d3-a456-426614174000.webp";
const stagingUrl = "https://store123.public.blob.vercel-storage.com/product-image-staging/42/123e4567-e89b-42d3-a456-426614174000";

test("recognizes only the final product and staging URL shapes", () => {
  assert.equal(parseManagedProductImageBlobUrl(productUrl)?.kind, "PRODUCT");
  assert.deepEqual(parseManagedProductImageBlobUrl(stagingUrl), {
    kind: "STAGING",
    url: stagingUrl,
    hostname: "store123.public.blob.vercel-storage.com",
    ownerId: 42,
  });
  assert.equal(parseManagedProductImageBlobUrl("/images/products/watch.webp"), null);
  assert.equal(parseManagedProductImageBlobUrl("https://images.pexels.com/photos/1/image.jpeg"), null);
  assert.equal(parseManagedProductImageBlobUrl("https://store123.public.blob.vercel-storage.com/products/not-a-uuid.webp"), null);
});

test("rejects unsafe URL variants before any Blob deletion is considered", () => {
  assert.equal(parseManagedProductImageBlobUrl(productUrl.replace("https:", "http:")), null);
  assert.equal(parseManagedProductImageBlobUrl(`${productUrl}?download=1`), null);
  assert.equal(parseManagedProductImageBlobUrl(`${productUrl}#fragment`), null);
  assert.equal(parseManagedProductImageBlobUrl(productUrl.replace("store123.public.blob.vercel-storage.com", "evil.example")), null);
});

test("allows attaching only active assets or pending assets owned by the actor", () => {
  assert.equal(canAttachProductImageAsset(null, 42).allowed, false); // An unregistered Blob cannot be newly attached.
  assert.equal(canAttachProductImageAsset({ status: "ACTIVE", uploadedByUserId: 9 }, 42).allowed, true);
  assert.equal(canAttachProductImageAsset({ status: "PENDING", uploadedByUserId: 42 }, 42).allowed, true);
  assert.equal(canAttachProductImageAsset({ status: "PENDING", uploadedByUserId: 9 }, 42).allowed, false);
  assert.equal(canAttachProductImageAsset({ status: "STAGING", uploadedByUserId: 42 }, 42).allowed, false);
  assert.equal(canAttachProductImageAsset({ status: "PROCESSING", uploadedByUserId: 42 }, 42).allowed, false);
  assert.equal(canAttachProductImageAsset({ status: "DELETE_PENDING", uploadedByUserId: 42 }, 42).allowed, false);
});

test("product and order-item references both protect a shared or historical image", () => {
  assert.equal(hasProductImageReferences({ productReferences: 1, orderItemReferences: 0 }), true);
  assert.equal(hasProductImageReferences({ productReferences: 0, orderItemReferences: 1 }), true);
  assert.equal(hasProductImageReferences({ productReferences: 0, orderItemReferences: 0 }), false);
  const pendingAsset = { status: "DELETE_PENDING" };
  assert.equal(canDeleteProductImageAsset({ asset: pendingAsset, productReferences: 1, allowedStatuses: ["DELETE_PENDING"] }), false);
  assert.equal(canDeleteProductImageAsset({ asset: pendingAsset, orderItemReferences: 1, allowedStatuses: ["DELETE_PENDING"] }), false);
  assert.equal(canDeleteProductImageAsset({ asset: pendingAsset, allowedStatuses: ["DELETE_PENDING"] }), true);
  assert.equal(canDeleteProductImageAsset({ asset: pendingAsset, allowedStatuses: ["PENDING"] }), false);
});
