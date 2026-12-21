-- AR: السماح بتفويض إدارة المنتجات لموظف المبيعات دون تغيير دوره الأساسي.
-- EN: Allow product-management delegation to sales staff without changing their primary role.
ALTER TABLE "User" ADD COLUMN "canManageProducts" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "ProductAccessAuditLog" (
  "id" SERIAL NOT NULL,
  "actorId" INTEGER NOT NULL,
  "targetUserId" INTEGER NOT NULL,
  "previousValue" BOOLEAN NOT NULL,
  "newValue" BOOLEAN NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProductAccessAuditLog_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ProductAccessAuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "ProductAccessAuditLog_targetUserId_fkey" FOREIGN KEY ("targetUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "ProductAccessAuditLog_actorId_createdAt_idx" ON "ProductAccessAuditLog"("actorId", "createdAt");
CREATE INDEX "ProductAccessAuditLog_targetUserId_createdAt_idx" ON "ProductAccessAuditLog"("targetUserId", "createdAt");
