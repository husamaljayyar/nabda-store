import { NextResponse } from "next/server";
import { handleUpload } from "@vercel/blob/client";
import { MAX_PRODUCT_IMAGE_UPLOAD_BYTES } from "@/lib/product-image-config";
import { requirePermissionAction } from "@/server/services/admin-access";
import { db } from "@/server/db";
import { parseManagedProductImageBlobUrl } from "@/lib/product-image-lifecycle";

export const runtime = "nodejs";

// AR: يصدر رمز رفع مؤقتاً بعد التحقق من جلسة المستخدم وصلاحية إدارة المنتجات.
// EN: Issue a short-lived upload token only after checking the user's session and product-management permission.
export async function POST(request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "Image storage is not configured. Add BLOB_READ_WRITE_TOKEN." },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const user = await requirePermissionAction("products.manage");
        const expectedPath = new RegExp(`^product-image-staging/${user.id}/[0-9a-f-]{36}$`, "i");
        if (typeof pathname !== "string" || !expectedPath.test(pathname)) {
          throw new Error("Invalid product-image upload destination.");
        }

        return {
          allowedContentTypes: ["image/*"],
          maximumSizeInBytes: MAX_PRODUCT_IMAGE_UPLOAD_BYTES,
          addRandomSuffix: false,
          tokenPayload: JSON.stringify({ userId: user.id }),
          // The final byte-size and decoded-pixel checks also run on the server after upload.
          // The browser's direct upload avoids the 4.5 MB Vercel Function request-body limit.
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        let payload;
        try {
          payload = JSON.parse(tokenPayload ?? "{}");
        } catch {
          throw new Error("The upload session could not be verified.");
        }

        const ownerId = Number(payload.userId);
        const managedBlob = parseManagedProductImageBlobUrl(blob?.url);
        if (!Number.isSafeInteger(ownerId) || ownerId < 1 || managedBlob?.kind !== "STAGING" || managedBlob.ownerId !== ownerId) {
          throw new Error("The completed upload does not match its authorized session.");
        }

        // AR: نسجل الملف المؤقت فور اكتمال الرفع حتى يمكن تنظيفه إذا أُغلقت الصفحة أو تعطلت المعالجة.
        // EN: Register every completed staging upload so abandoned files can be cleaned after the grace period.
        await db.productImageAsset.upsert({
          where: { url: managedBlob.url },
          create: {
            url: managedBlob.url,
            status: "STAGING",
            uploadedByUserId: ownerId,
          },
          update: {},
        });
      },
    });

    return NextResponse.json(response);
  } catch (error) {
    const forbidden = error?.code === "FORBIDDEN";
    return NextResponse.json(
      { error: forbidden ? "You are not authorized to upload product images." : (error?.message ?? "Upload could not be started.") },
      { status: forbidden ? 403 : 400 },
    );
  }
}
