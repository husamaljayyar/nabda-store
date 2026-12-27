import "server-only";

import { randomUUID } from "node:crypto";
import { del, head, put } from "@vercel/blob";
import { db } from "@/server/db";
import { parseManagedProductImageBlobUrl } from "@/lib/product-image-lifecycle";
import { markStagingImageForCleanup, removeStagingImageRecord, reportCleanupFailure } from "@/server/services/product-image-lifecycle";
import sharp from "sharp";
import {
  MAX_PRODUCT_IMAGE_PIXELS,
  MAX_PRODUCT_IMAGE_UPLOAD_BYTES,
  PRODUCT_IMAGE_MAX_HEIGHT,
  PRODUCT_IMAGE_MAX_WIDTH,
  PRODUCT_IMAGE_MIN_HEIGHT,
  PRODUCT_IMAGE_MIN_WIDTH,
  isAnimatedImageBytes,
  isImageMimeType,
} from "@/lib/product-image-config";

const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

function assertStagingBlobUrl(rawUrl, userId) {
  if (typeof rawUrl !== "string" || rawUrl.length > 2048) {
    throw new Error("Invalid uploaded image reference.");
  }

  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("Invalid uploaded image reference.");
  }

  if (url.protocol !== "https:" || !url.hostname.endsWith(BLOB_HOST_SUFFIX) || url.port || url.username || url.password || url.search || url.hash) {
    throw new Error("The uploaded image must come from the configured public image store.");
  }

  const parsed = parseManagedProductImageBlobUrl(url.toString());
  if (parsed?.kind !== "STAGING" || parsed.ownerId !== Number(userId)) {
    throw new Error("This uploaded image does not belong to your upload session.");
  }

  return parsed.url;
}

async function fetchSourceImage(url) {
  const response = await fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error("Could not read the uploaded image from storage.");

  const contentLength = Number(response.headers.get("content-length") ?? 0);
  if (contentLength > MAX_PRODUCT_IMAGE_UPLOAD_BYTES) {
    throw new Error("The image is larger than the 20 MB upload limit.");
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length || bytes.length > MAX_PRODUCT_IMAGE_UPLOAD_BYTES) {
    throw new Error("The image is empty or larger than the 20 MB upload limit.");
  }
  return bytes;
}

async function convertToWebp(inputBuffer) {
  if (isAnimatedImageBytes(inputBuffer)) {
    throw new Error("Animated images are not accepted. Choose a still image instead.");
  }

  // `animated: true` exposes frame/page count in metadata so multi-frame GIF, WebP,
  // TIFF and HEIF inputs are rejected instead of silently saving only their first frame.
  const source = sharp(inputBuffer, {
    // Inspect at most two frames/pages: enough to reject animation without decoding every frame.
    pages: 2,
    failOn: "error",
    limitInputPixels: MAX_PRODUCT_IMAGE_PIXELS,
  });
  const metadata = await source.metadata();
  const inputSupport = metadata.format ? sharp.format?.[metadata.format]?.input?.buffer : false;

  if (!metadata.width || !metadata.height || !metadata.format || !inputSupport) {
    throw new Error("This image format is not supported by the image processor. Choose another still image format.");
  }

  if ((metadata.pages ?? 1) > 1 || metadata.loop !== undefined) {
    throw new Error("Animated or multi-frame images are not accepted. Choose a single-frame still image.");
  }

  if (metadata.width * metadata.height > MAX_PRODUCT_IMAGE_PIXELS) {
    throw new Error("The image dimensions are too large. Maximum supported dimensions are 50 megapixels.");
  }

  // Respect EXIF orientation when checking source dimensions. We never upscale a small
  // upload: require enough real pixels before producing the exact catalogue crop.
  const swapsDimensions = [5, 6, 7, 8].includes(metadata.orientation);
  const orientedWidth = swapsDimensions ? metadata.height : metadata.width;
  const orientedHeight = swapsDimensions ? metadata.width : metadata.height;
  if (orientedWidth < PRODUCT_IMAGE_MIN_WIDTH || orientedHeight < PRODUCT_IMAGE_MIN_HEIGHT) {
    throw new Error("Product photos must be at least 1200 × 1500 pixels before cropping.");
  }

  const { data, info } = await source
    .rotate() // Apply EXIF orientation before cropping.
    .flatten({ background: "#e9e1d5" })
    .modulate({ brightness: 1.025, saturation: 0.96 })
    .resize({
      width: PRODUCT_IMAGE_MAX_WIDTH,
      height: PRODUCT_IMAGE_MAX_HEIGHT,
      fit: "cover",
      position: sharp.strategy.attention,
      withoutEnlargement: true,
    })
    .webp({ quality: 80, effort: 5, smartSubsample: true })
    .toBuffer({ resolveWithObject: true });

  return { data, width: info.width, height: info.height };
}

// AR: يحوّل الملف المؤقت إلى WebP ثم يحذف الأصل المؤقت. لا نقبل رابطاً عاماً عشوائياً.
// EN: Converts a temporary upload to WebP and deletes the temporary original. Arbitrary public URLs are rejected.
export async function optimizeUploadedProductImage(rawUrl, userId) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Image storage is not configured. Add BLOB_READ_WRITE_TOKEN to your environment variables.");
  }

  const stagingUrl = assertStagingBlobUrl(rawUrl, userId);
  let finalBlob = null;
  let stagingRegistered = false;

  try {
    const claimedStagingUpload = await db.productImageAsset.updateMany({
      where: {
        url: stagingUrl,
        status: "STAGING",
        uploadedByUserId: Number(userId),
      },
      data: { status: "PROCESSING" },
    });
    if (!claimedStagingUpload.count) {
      throw new Error("The temporary upload could not be verified or is already being processed. Please upload the image again.");
    }
    stagingRegistered = true;

    const metadata = await head(stagingUrl);
    if (!metadata.pathname.startsWith(`product-image-staging/${userId}/`)) {
      throw new Error("This uploaded image does not belong to your upload session.");
    }
    if (metadata.size > MAX_PRODUCT_IMAGE_UPLOAD_BYTES) {
      throw new Error("The image is larger than the 20 MB upload limit.");
    }
    if (!isImageMimeType(metadata.contentType)) {
      throw new Error("Only image files are accepted. Choose a still image file.");
    }

    const inputBuffer = await fetchSourceImage(stagingUrl);
    const optimized = await convertToWebp(inputBuffer);
    finalBlob = await put(`products/${randomUUID()}.webp`, optimized.data, {
      access: "public",
      addRandomSuffix: false,
      contentType: "image/webp",
      cacheControlMaxAge: 31_536_000,
    });

    try {
      await db.productImageAsset.create({
        data: {
          url: finalBlob.url,
          status: "PENDING",
          uploadedByUserId: Number(userId),
        },
      });
    } catch (registrationError) {
      // AR: لا نعيد رابطاً نهائياً قبل تسجيله؛ نتجنب حذف رابط مسجل مسبقاً ونحاول حفظ فشل التنظيف لإعادة المحاولة.
      // EN: Never return an unregistered final URL; never delete a pre-existing registered URL, and queue failed cleanup when possible.
      let existingAsset = null;
      try {
        existingAsset = await db.productImageAsset.findUnique({ where: { url: finalBlob.url } });
      } catch (lookupError) {
        reportCleanupFailure(lookupError, finalBlob.url);
      }

      if (!existingAsset) {
        try {
          await del(finalBlob.url);
        } catch (cleanupError) {
          reportCleanupFailure(cleanupError, finalBlob.url);
          try {
            await db.productImageAsset.create({
              data: {
                url: finalBlob.url,
                status: "DELETE_PENDING",
                uploadedByUserId: Number(userId),
              },
            });
          } catch (registryError) {
            reportCleanupFailure(registryError, finalBlob.url);
          }
        }
      }
      throw new Error("The optimized image could not be registered. Please try uploading it again.");
    }

    return {
      url: finalBlob.url,
      width: optimized.width,
      height: optimized.height,
      size: optimized.data.length,
      format: "webp",
    };
  } finally {
    // AR: نحذف الأصل المؤقت بعد المعالجة. عند فشل الحذف نحتفظ بسجله لإعادة المحاولة لاحقاً.
    // EN: Delete the staging original after processing. If deletion fails, retain its registry row for retry.
    if (stagingRegistered) {
      try {
        await del(stagingUrl);
        await removeStagingImageRecord(stagingUrl, Number(userId));
      } catch (cleanupError) {
        reportCleanupFailure(cleanupError, stagingUrl);
        try {
          await markStagingImageForCleanup(stagingUrl, Number(userId));
        } catch (registryError) {
          reportCleanupFailure(registryError, stagingUrl);
        }
      }
    }
  }
}
