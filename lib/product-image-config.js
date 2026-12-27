// AR: سياسة رفع الصور الثابتة. نقبل صيغ الصور التي يدعمها Sharp ونرفض الملفات المتحركة أو متعددة الإطارات.
// EN: Still-image upload policy. Accept Sharp-supported image formats and reject animation or multi-frame files.

export const MAX_PRODUCT_IMAGE_UPLOAD_BYTES = 20 * 1024 * 1024;
export const MAX_PRODUCT_IMAGE_PIXELS = 50_000_000;
export const PRODUCT_IMAGE_MIN_WIDTH = 1200;
export const PRODUCT_IMAGE_MIN_HEIGHT = 1500;
export const PRODUCT_IMAGE_MAX_WIDTH = 1200;
export const PRODUCT_IMAGE_MAX_HEIGHT = 1500;

export function isSufficientProductImageResolution(width, height) {
  return Number.isInteger(width)
    && Number.isInteger(height)
    && width >= PRODUCT_IMAGE_MIN_WIDTH
    && height >= PRODUCT_IMAGE_MIN_HEIGHT;
}
export const PRODUCT_IMAGE_ACCEPT = "image/*";

const LOCAL_PRODUCT_IMAGE = /^\/images\/products\/[a-z0-9][a-z0-9._-]*\.(?:webp|png|jpe?g|avif)$/i;
const BLOB_PRODUCT_IMAGE = /^\/products\/[a-f0-9-]+\.webp$/i;
const LEGACY_PEXELS_PRODUCT_IMAGE = /^\/photos\/\d+\/pexels-photo-\d+\.(?:jpeg|jpg|png|webp)$/i;

export function isImageMimeType(value) {
  return typeof value === "string" && /^image\/[a-z0-9.+-]+$/i.test(value.trim());
}

function ascii(bytes, offset, length) {
  if (offset < 0 || offset + length > bytes.length) return "";
  let value = "";
  for (let i = offset; i < offset + length; i += 1) value += String.fromCharCode(bytes[i]);
  return value;
}

function readUint32BE(bytes, offset) {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function readUint32LE(bytes, offset) {
  return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
}

function hasAnimatedGifFrames(bytes) {
  if (!/^GIF8[79]a$/.test(ascii(bytes, 0, 6)) || bytes.length < 13) return false;

  let offset = 13;
  const screenFlags = bytes[10];
  if (screenFlags & 0x80) offset += 3 * (2 ** ((screenFlags & 0x07) + 1));
  let frames = 0;

  const skipSubBlocks = (start) => {
    let cursor = start;
    while (cursor < bytes.length) {
      const size = bytes[cursor];
      cursor += 1;
      if (size === 0) return cursor;
      cursor += size;
      if (cursor > bytes.length) return bytes.length;
    }
    return bytes.length;
  };

  while (offset < bytes.length) {
    const marker = bytes[offset];
    offset += 1;

    if (marker === 0x3b) return false; // GIF trailer
    if (marker === 0x21) { // Extension block
      if (offset >= bytes.length) return false;
      offset += 1; // extension label; all extension payloads are sub-blocks
      offset = skipSubBlocks(offset);
      continue;
    }
    if (marker !== 0x2c) return false; // Unknown / malformed block

    frames += 1;
    if (frames > 1) return true;
    if (offset + 9 > bytes.length) return false;
    const descriptorFlags = bytes[offset + 8];
    offset += 9;
    if (descriptorFlags & 0x80) offset += 3 * (2 ** ((descriptorFlags & 0x07) + 1));
    offset += 1; // LZW minimum code size
    offset = skipSubBlocks(offset);
  }

  return false;
}

function hasAnimatedPngFrames(bytes) {
  if (ascii(bytes, 0, 8) !== "\x89PNG\r\n\x1a\n") return false;
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const chunkLength = readUint32BE(bytes, offset);
    const chunkType = ascii(bytes, offset + 4, 4);
    if (chunkType === "acTL") return true; // APNG animation control chunk
    if (chunkLength > bytes.length || offset + 12 + chunkLength > bytes.length) return false;
    offset += 12 + chunkLength;
    if (chunkType === "IEND") break;
  }
  return false;
}

function hasAnimatedWebpFrames(bytes) {
  if (ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 4) !== "WEBP") return false;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const chunkType = ascii(bytes, offset, 4);
    const chunkLength = readUint32LE(bytes, offset + 4);
    if (chunkType === "ANIM" || chunkType === "ANMF") return true;
    if (chunkType === "VP8X" && offset + 8 < bytes.length && (bytes[offset + 8] & 0x02)) return true;
    if (chunkLength > bytes.length || offset + 8 + chunkLength > bytes.length) return false;
    offset += 8 + chunkLength + (chunkLength % 2);
  }
  return false;
}

function hasAnimatedAvifSequence(bytes) {
  // AVIF image sequences use the "avis" brand in the ISO-BMFF ftyp box.
  if (ascii(bytes, 4, 4) !== "ftyp") return false;
  return ascii(bytes, 8, Math.min(64, bytes.length - 8)).includes("avis");
}

function hasAnimatedSvg(bytes) {
  const text = new TextDecoder().decode(bytes);
  return /<\s*(?:animate|animateTransform|animateMotion|set)\b/i.test(text)
    || /@(?:-webkit-)?keyframes\b/i.test(text)
    || /\banimation(?:-name|-duration|-iteration-count|-timing-function)?\s*:/i.test(text)
    || /<\s*script\b/i.test(text);
}

// Accepts Uint8Array or Buffer. This browser-side preflight is repeated on the server before conversion.
export function isAnimatedImageBytes(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input ?? []);
  if (bytes.length < 6) return false;

  if (hasAnimatedGifFrames(bytes)) return true;
  if (hasAnimatedPngFrames(bytes)) return true;
  if (hasAnimatedWebpFrames(bytes)) return true;
  if (hasAnimatedAvifSequence(bytes)) return true;

  const leadingText = ascii(bytes, 0, Math.min(1024, bytes.length)).trimStart();
  if (leadingText.startsWith("<svg") || leadingText.startsWith("<?xml") || leadingText.includes("<svg")) {
    return hasAnimatedSvg(bytes);
  }
  return false;
}

// AR: نقبل الصور المحلية القديمة وروابط WebP النهائية من مخزن Vercel فقط.
// EN: Accept existing local assets and final WebP URLs from Vercel Blob only.
export function isValidProductImageUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return false;
  if (LOCAL_PRODUCT_IMAGE.test(value)) return true;

  try {
    const url = new URL(value);
    const trustedLegacyPexels = url.protocol === "https:"
      && url.hostname === "images.pexels.com"
      && !url.username
      && !url.password
      && !url.port
      && LEGACY_PEXELS_PRODUCT_IMAGE.test(url.pathname);

    return trustedLegacyPexels || (url.protocol === "https:"
      && !url.username
      && !url.password
      && !url.port
      && url.hostname.endsWith(".public.blob.vercel-storage.com")
      && BLOB_PRODUCT_IMAGE.test(url.pathname)
      && !url.search
      && !url.hash);
  } catch {
    return false;
  }
}
