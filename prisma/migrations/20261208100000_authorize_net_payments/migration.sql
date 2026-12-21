-- Add payment provider and inventory reservation state for card checkout.
CREATE TYPE "PaymentMethod" AS ENUM ('CASH_ON_DELIVERY', 'CARD');
CREATE TYPE "PaymentStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'PAID', 'DECLINED', 'CANCELED', 'REVIEW', 'REFUNDED');
CREATE TYPE "InventoryReservationStatus" AS ENUM ('NONE', 'RESERVED', 'COMMITTED', 'RELEASED');

ALTER TABLE "Order"
  ADD COLUMN "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'CASH_ON_DELIVERY',
  ADD COLUMN "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
  ADD COLUMN "paymentProvider" TEXT,
  ADD COLUMN "paymentTransactionId" TEXT,
  ADD COLUMN "paymentExpiresAt" TIMESTAMP(3),
  ADD COLUMN "inventoryReservation" "InventoryReservationStatus" NOT NULL DEFAULT 'NONE',
  ADD COLUMN "paymentUpdatedAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "Order_paymentTransactionId_key" ON "Order"("paymentTransactionId");
CREATE INDEX "Order_paymentStatus_paymentExpiresAt_idx" ON "Order"("paymentStatus", "paymentExpiresAt");
