-- Nabda Store: migrate all monetary columns from integer cents to USD decimals.
-- متجر نبضة: تحويل أعمدة الأموال من السنت الصحيح إلى الدولار العشري بدقة منزلتين.
BEGIN;

ALTER TABLE "Product"
  ALTER COLUMN "price" TYPE DECIMAL(12,2) USING ("price"::numeric / 100.0);

ALTER TABLE "Order"
  ALTER COLUMN "subtotal" TYPE DECIMAL(12,2) USING ("subtotal"::numeric / 100.0),
  ALTER COLUMN "shipping" TYPE DECIMAL(12,2) USING ("shipping"::numeric / 100.0),
  ALTER COLUMN "total" TYPE DECIMAL(12,2) USING ("total"::numeric / 100.0);

ALTER TABLE "OrderItem"
  ALTER COLUMN "price" TYPE DECIMAL(12,2) USING ("price"::numeric / 100.0);

-- New accounts are customers by default. Only an existing trusted account is promoted by the admin script.
-- كل حساب جديد يأخذ صلاحية عميل افتراضياً، ولا يُرقّى إلى مدير إلا عبر سكربت إداري موثوق.
-- The new enum value is not used by this migration itself; application writes begin after COMMIT.
-- القيمة الجديدة لا تُستخدم داخل هذه الهجرة؛ تبدأ كتابتها من التطبيق بعد COMMIT.
ALTER TYPE "OrderStatus" ADD VALUE 'CANCELLED';

CREATE TYPE "UserRole" AS ENUM ('CUSTOMER', 'ADMIN');
ALTER TABLE "User" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'CUSTOMER';

-- Only a SHA-256 token hash is stored; the plain reset token is emailed once and never saved.
-- نخزّن بصمة SHA-256 فقط، أما الرمز الأصلي فيرسل بالبريد مرة واحدة ولا يُحفظ في القاعدة.
CREATE TABLE "PasswordResetToken" (
  "id" SERIAL NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");
CREATE INDEX "PasswordResetToken_userId_expiresAt_idx" ON "PasswordResetToken"("userId", "expiresAt");
CREATE INDEX "PasswordResetToken_expiresAt_idx" ON "PasswordResetToken"("expiresAt");

COMMIT;
