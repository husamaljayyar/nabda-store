-- Create an explicit lifecycle registry for staging, pending and active product-image Blob objects.
-- URLs remain plain text on Product and OrderItem to preserve existing records and order snapshots.
CREATE TYPE "ProductImageAssetStatus" AS ENUM ('STAGING', 'PROCESSING', 'PENDING', 'ACTIVE', 'DELETE_PENDING');

CREATE TABLE "ProductImageAsset" (
    "id" SERIAL NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "status" "ProductImageAssetStatus" NOT NULL DEFAULT 'STAGING',
    "uploadedByUserId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductImageAsset_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProductImageAsset_url_key" ON "ProductImageAsset"("url");
CREATE INDEX "ProductImageAsset_status_updatedAt_idx" ON "ProductImageAsset"("status", "updatedAt");
CREATE INDEX "ProductImageAsset_uploadedByUserId_status_idx" ON "ProductImageAsset"("uploadedByUserId", "status");

ALTER TABLE "ProductImageAsset"
ADD CONSTRAINT "ProductImageAsset_uploadedByUserId_fkey"
FOREIGN KEY ("uploadedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
