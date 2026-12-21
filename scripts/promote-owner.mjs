import { config as loadEnv } from "dotenv";
import { createPrismaClient } from "../server/prisma-client.js";

// AR: حمّل إعدادات القاعدة ثم الإعدادات المحلية. لا نطبع أي أسرار.
// EN: Load database and local environment settings without printing secrets.
loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

const email = process.env.STORE_OWNER_EMAIL?.trim().toLowerCase();
if (email?.endsWith("@nabda.test") && process.env.DEMO_MODE !== "true") {
  console.error("@nabda.test is reserved for the portfolio demo. Set DEMO_MODE=true or use a real client email.");
  process.exit(1);
}
if (!email) {
  console.error("STORE_OWNER_EMAIL is required. Set the email of an already registered account in .env.local.");
  process.exit(1);
}

const db = createPrismaClient();
try {
  await db.$transaction(async (tx) => {
    const account = await tx.user.findUnique({ where: { email }, select: { id: true, email: true, role: true } });
    if (!account) throw new Error("ACCOUNT_NOT_FOUND");

    const existingOwner = await tx.user.findFirst({ where: { role: "STORE_OWNER" }, select: { id: true, email: true } });
    if (existingOwner && existingOwner.id !== account.id) throw new Error("OWNER_ALREADY_EXISTS");

    await tx.user.update({ where: { id: account.id }, data: { role: "STORE_OWNER" } });
  }, { isolationLevel: "Serializable" });
  console.log("Store owner role granted successfully. Remove STORE_OWNER_EMAIL from .env.local after verifying the account.");
} catch (error) {
  if (error?.message === "ACCOUNT_NOT_FOUND") {
    console.error("No account exists for STORE_OWNER_EMAIL. Register that account first.");
    process.exitCode = 1;
  } else if (error?.message === "OWNER_ALREADY_EXISTS") {
    console.error("A different store owner already exists. Ownership cannot be assigned to a second account.");
    process.exitCode = 1;
  } else {
    throw error;
  }
} finally {
  await db.$disconnect();
}
