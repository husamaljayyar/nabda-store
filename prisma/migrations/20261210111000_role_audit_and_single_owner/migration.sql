-- AR: سجل تدقيق لتغييرات الأدوار، وفهرس يضمن وجود مالك متجر واحد فقط.
-- EN: Audit trail for role changes and a database constraint allowing only one store owner.
CREATE TABLE "RoleAuditLog" (
  "id" SERIAL NOT NULL,
  "actorId" INTEGER NOT NULL,
  "targetUserId" INTEGER NOT NULL,
  "previousRole" "UserRole" NOT NULL,
  "newRole" "UserRole" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RoleAuditLog_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "RoleAuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "RoleAuditLog_targetUserId_fkey" FOREIGN KEY ("targetUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "RoleAuditLog_actorId_createdAt_idx" ON "RoleAuditLog"("actorId", "createdAt");
CREATE INDEX "RoleAuditLog_targetUserId_createdAt_idx" ON "RoleAuditLog"("targetUserId", "createdAt");
CREATE UNIQUE INDEX "User_single_store_owner_idx" ON "User" ("role") WHERE "role" = 'STORE_OWNER';
