import test from "node:test";
import assert from "node:assert/strict";
import {
  isAnimatedImageBytes,
  isImageMimeType,
  isValidProductImageUrl,
  MAX_PRODUCT_IMAGE_UPLOAD_BYTES,
  MAX_PRODUCT_IMAGE_PIXELS,
  PRODUCT_IMAGE_ACCEPT,
  PRODUCT_IMAGE_MIN_WIDTH,
  PRODUCT_IMAGE_MIN_HEIGHT,
  PRODUCT_IMAGE_MAX_WIDTH,
  PRODUCT_IMAGE_MAX_HEIGHT,
  isSufficientProductImageResolution,
} from "../lib/product-image-config.js";

const bytes = (value) => new TextEncoder().encode(value);

function gifWithFrames(frameCount) {
  const header = [...bytes("GIF89a"), 1, 0, 1, 0, 0, 0, 0];
  const frame = [0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 1, 0, 0];
  return new Uint8Array([...header, ...Array.from({ length: frameCount }, () => frame).flat(), 0x3b]);
}

test("product image policy keeps existing local product assets", () => {
  assert.equal(isValidProductImageUrl("/images/products/monolith-38.webp"), true);
  assert.equal(isValidProductImageUrl("/images/products/new-watch.JPG"), true);
  assert.equal(isValidProductImageUrl("/images/products/../private.webp"), false);
});

test("product image policy keeps existing allowlisted Pexels product assets editable", () => {
  assert.equal(isValidProductImageUrl("https://images.pexels.com/photos/8361544/pexels-photo-8361544.jpeg?auto=compress&cs=tinysrgb&w=1200"), true);
  assert.equal(isValidProductImageUrl("https://images.pexels.com/photos/25482574/pexels-photo-25482574.jpeg?auto=compress&cs=tinysrgb&w=1200"), true);
  assert.equal(isValidProductImageUrl("https://images.pexels.com/photos/8361544/other-photo.jpeg"), false);
  assert.equal(isValidProductImageUrl("https://evil.example/photos/8361544/pexels-photo-8361544.jpeg"), false);
});

test("product image policy accepts only final WebP files from public Vercel Blob", () => {
  assert.equal(isValidProductImageUrl("https://store123.public.blob.vercel-storage.com/products/123e4567-e89b-12d3-a456-426614174000.webp"), true);
  assert.equal(isValidProductImageUrl("http://store123.public.blob.vercel-storage.com/products/123e4567-e89b-12d3-a456-426614174000.webp"), false);
  assert.equal(isValidProductImageUrl("https://evil.example/products/123e4567-e89b-12d3-a456-426614174000.webp"), false);
  assert.equal(isValidProductImageUrl("https://store123.public.blob.vercel-storage.com/staging/original.png"), false);
  assert.equal(isValidProductImageUrl("https://store123.public.blob.vercel-storage.com/products/123e4567-e89b-12d3-a456-426614174000.webp?download=1"), false);
});

test("image picker accepts image MIME families and applies finite safety limits", () => {
  assert.equal(PRODUCT_IMAGE_ACCEPT, "image/*");
  assert.equal(isImageMimeType("image/jpeg"), true);
  assert.equal(isImageMimeType("image/svg+xml"), true);
  assert.equal(isImageMimeType("application/pdf"), false);
  assert.equal(MAX_PRODUCT_IMAGE_UPLOAD_BYTES, 20 * 1024 * 1024);
  assert.equal(MAX_PRODUCT_IMAGE_PIXELS, 50_000_000);
  assert.equal(PRODUCT_IMAGE_MIN_WIDTH, 1200);
  assert.equal(PRODUCT_IMAGE_MIN_HEIGHT, 1500);
  assert.equal(PRODUCT_IMAGE_MAX_WIDTH, 1200);
  assert.equal(PRODUCT_IMAGE_MAX_HEIGHT, 1500);
  assert.equal(isSufficientProductImageResolution(1200, 1500), true);
  assert.equal(isSufficientProductImageResolution(2400, 3000), true);
  assert.equal(isSufficientProductImageResolution(1199, 1500), false);
  assert.equal(isSufficientProductImageResolution(1200, 1499), false);
  assert.equal(isSufficientProductImageResolution(900, 1200), false);
});

test("animated GIF, APNG, WebP and AVIF sequences are detected", () => {
  assert.equal(isAnimatedImageBytes(gifWithFrames(2)), true);
  assert.equal(isAnimatedImageBytes(gifWithFrames(1)), false);

  const png = [137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0, ...bytes("acTL"), 0, 0, 0, 0];
  assert.equal(isAnimatedImageBytes(new Uint8Array(png)), true);

  const webp = [...bytes("RIFF"), 0, 0, 0, 0, ...bytes("WEBP"), ...bytes("ANIM"), 0, 0, 0, 0];
  assert.equal(isAnimatedImageBytes(new Uint8Array(webp)), true);

  const avifSequence = [...bytes("0000ftypavis0000")];
  assert.equal(isAnimatedImageBytes(new Uint8Array(avifSequence)), true);
});

test("SVG animation and scripting are rejected but a simple SVG is static", () => {
  assert.equal(isAnimatedImageBytes(bytes('<svg xmlns="http://www.w3.org/2000/svg"><rect width="2" height="2"/></svg>')), false);
  assert.equal(isAnimatedImageBytes(bytes('<svg><animate attributeName="x"/></svg>')), true);
  assert.equal(isAnimatedImageBytes(bytes('<svg><script>run()</script></svg>')), true);
});
