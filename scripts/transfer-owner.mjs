import { config as loadEnv } from "dotenv";
import { createPrismaClient } from "../server/prisma-client.js";

// AR: نقل ملكية تأسيسي لمرة واحدة عند تسليم المتجر. يتطلب حساباً حقيقياً موجوداً وتأكيداً صريحاً.
// EN: One-time ownership handover. Requires an existing real-email account and explicit confirmation.
loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

const targetEmail = process.env.TRANSFER_TO_EMAIL?.trim().toLowerCase();
const confirmation = process.env.TRANSFER_OWNER_CONFIRM;

if (process.env.DEMO_MODE === "true") {
  console.error("Set DEMO_MODE=false before transferring the store to a real buyer.");
  process.exit(1);
}
if (!targetEmail || targetEmail.endsWith("@nabda.test")) {
  console.error("TRANSFER_TO_EMAIL must be a real buyer email, not an @nabda.test demo address.");
  process.exit(1);
}
if (confirmation !== "YES_TRANSFER_STORE_OWNER") {
  console.error("Set TRANSFER_OWNER_CONFIRM=YES_TRANSFER_STORE_OWNER to confirm this irreversible handover.");
  process.exit(1);
}

const db = createPrismaClient();
try {
  await db.$transaction(async (tx) => {
    const currentOwner = await tx.user.findFirst({
      where: { role: "STORE_OWNER" },
      select: { id: true, email: true, role: true },
    });
    if (!currentOwner) throw new Error("CURRENT_OWNER_NOT_FOUND");

    const nextOwner = await tx.user.findUnique({
      where: { email: targetEmail },
      select: { id: true, email: true, role: true },
    });
    if (!nextOwner) throw new Error("TARGET_ACCOUNT_NOT_FOUND");
    if (nextOwner.id === currentOwner.id) throw new Error("SAME_OWNER");

    // Drop the old owner's role first so the partial unique index is never violated.
    await tx.user.update({ where: { id: currentOwner.id }, data: { role: "CUSTOMER" } });
    await tx.roleAuditLog.create({
      data: {
        actorId: currentOwner.id,
        targetUserId: currentOwner.id,
        previousRole: "STORE_OWNER",
        newRole: "CUSTOMER",
      },
    });

    await tx.user.update({ where: { id: nextOwner.id }, data: { role: "STORE_OWNER" } });
    await tx.roleAuditLog.create({
      data: {
        actorId: currentOwner.id,
        targetUserId: nextOwner.id,
        previousRole: nextOwner.role,
        newRole: "STORE_OWNER",
      },
    });

    // AR: عطّل جميع هويات العرض بعد التسليم: أعد الأدوار إلى CUSTOMER واسحب كل الجلسات.
    // EN: Disable demo identities after handover: demote remaining demo staff and revoke their sessions.
    const demoUsers = await tx.user.findMany({
      where: { email: { endsWith: "@nabda.test" } },
      select: { id: true, role: true },
    });
    for (const demoUser of demoUsers) {
      if (demoUser.role !== "CUSTOMER") {
        await tx.user.update({ where: { id: demoUser.id }, data: { role: "CUSTOMER" } });
        await tx.roleAuditLog.create({
          data: {
            actorId: currentOwner.id,
            targetUserId: demoUser.id,
            previousRole: demoUser.role,
            newRole: "CUSTOMER",
          },
        });
      }
      await tx.session.deleteMany({ where: { userId: demoUser.id } });
    }
  }, { isolationLevel: "Serializable" });

  console.log(`Store ownership transferred to ${targetEmail}. The previous owner's sessions were revoked.`);
} catch (error) {
  const messages = {
    CURRENT_OWNER_NOT_FOUND: "No current STORE_OWNER exists.",
    TARGET_ACCOUNT_NOT_FOUND: "The buyer account does not exist. Have the buyer register first.",
    SAME_OWNER: "The target account is already the store owner.",
  };
  if (messages[error?.message]) {
    console.error(messages[error.message]);
    process.exitCode = 1;
  } else {
    throw error;
  }
} finally {
  await db.$disconnect();
}
