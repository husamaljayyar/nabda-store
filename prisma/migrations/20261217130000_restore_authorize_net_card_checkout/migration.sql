ALTER TABLE "Order"
  ADD COLUMN "checkoutRequestId" TEXT,
  ADD COLUMN "hostedPaymentToken" TEXT,
  ADD COLUMN "hostedPaymentTokenExpiresAt" TIMESTAMP(3),
  ADD COLUMN "hostedPaymentTokenCreatingAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "Order_checkoutRequestId_key" ON "Order"("checkoutRequestId");

CREATE UNIQUE INDEX "Order_one_active_card_payment_per_user_key"
  ON "Order"("userId")
  WHERE "userId" IS NOT NULL
    AND "paymentMethod" = 'CARD'
    AND "paymentStatus" IN ('PENDING', 'DECLINED', 'REVIEW')
    AND "inventoryReservation" = 'RESERVED';
