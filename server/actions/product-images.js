"use server";

import { requirePermissionAction } from "@/server/services/admin-access";
import { optimizeUploadedProductImage } from "@/server/services/product-images";
import { discardPendingProductImage as discardPendingProductImageAsset } from "@/server/services/product-image-lifecycle";

// AR: نعيد التحقق من صلاحية إدارة المنتجات قبل معالجة الصورة أو التخلص من رفع غير محفوظ.
// EN: Re-check catalog permission before processing an upload or discarding an uncommitted image.
export async function processUploadedProductImage(url) {
  const user = await requirePermissionAction("products.manage");

  try {
    const image = await optimizeUploadedProductImage(url, user.id);
    return { ok: true, image };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Image processing failed.",
    };
  }
}

export async function discardPendingProductImage(url) {
  const user = await requirePermissionAction("products.manage");
  try {
    return await discardPendingProductImageAsset(url, user.id);
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Image cleanup failed.",
    };
  }
}
