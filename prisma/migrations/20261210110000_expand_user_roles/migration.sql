-- AR: توسيع أدوار الحسابات لتغطية المالك والمدير وموظفي الأقسام.
-- EN: Expand account roles for the store owner, administrator and department staff.
-- Values are ordered to match the Prisma enum declaration.
ALTER TYPE "UserRole" ADD VALUE 'SUPPORT_STAFF' AFTER 'CUSTOMER';
ALTER TYPE "UserRole" ADD VALUE 'PRODUCT_STAFF' AFTER 'SUPPORT_STAFF';
ALTER TYPE "UserRole" ADD VALUE 'ORDER_STAFF' AFTER 'PRODUCT_STAFF';
ALTER TYPE "UserRole" ADD VALUE 'STORE_OWNER' AFTER 'ADMIN';
