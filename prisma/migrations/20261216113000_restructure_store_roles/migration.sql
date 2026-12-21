-- AR: توحيد مسميات الوظائف داخل المتجر مع الحفاظ على المستخدمين وسجلات التدقيق الحالية.
-- EN: Replace generic department roles with business-specific store roles while preserving existing users and audit history.

-- The partial unique index references the old enum type, so recreate it after the type swap.
DROP INDEX IF EXISTS "User_single_store_owner_idx";

CREATE TYPE "UserRole_revised" AS ENUM (
  'CUSTOMER',
  'CUSTOMER_SERVICE',
  'INVENTORY_MANAGER',
  'SALES_STAFF',
  'SALES_MANAGER',
  'ADMIN',
  'STORE_OWNER'
);

ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;

ALTER TABLE "User"
  ALTER COLUMN "role" TYPE "UserRole_revised"
  USING (
    CASE "role"::text
      WHEN 'SUPPORT_STAFF' THEN 'CUSTOMER_SERVICE'
      WHEN 'PRODUCT_STAFF' THEN 'INVENTORY_MANAGER'
      WHEN 'ORDER_STAFF' THEN 'SALES_STAFF'
      ELSE "role"::text
    END
  )::"UserRole_revised";

ALTER TABLE "RoleAuditLog"
  ALTER COLUMN "previousRole" TYPE "UserRole_revised"
  USING (
    CASE "previousRole"::text
      WHEN 'SUPPORT_STAFF' THEN 'CUSTOMER_SERVICE'
      WHEN 'PRODUCT_STAFF' THEN 'INVENTORY_MANAGER'
      WHEN 'ORDER_STAFF' THEN 'SALES_STAFF'
      ELSE "previousRole"::text
    END
  )::"UserRole_revised";

ALTER TABLE "RoleAuditLog"
  ALTER COLUMN "newRole" TYPE "UserRole_revised"
  USING (
    CASE "newRole"::text
      WHEN 'SUPPORT_STAFF' THEN 'CUSTOMER_SERVICE'
      WHEN 'PRODUCT_STAFF' THEN 'INVENTORY_MANAGER'
      WHEN 'ORDER_STAFF' THEN 'SALES_STAFF'
      ELSE "newRole"::text
    END
  )::"UserRole_revised";

DROP TYPE "UserRole";
ALTER TYPE "UserRole_revised" RENAME TO "UserRole";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'CUSTOMER';
CREATE UNIQUE INDEX "User_single_store_owner_idx" ON "User" ("role") WHERE "role" = 'STORE_OWNER';
