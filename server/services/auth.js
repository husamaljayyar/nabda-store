import "server-only";
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { db } from "@/server/db";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

export const SESSION_COOKIE = "nabda_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export class AccountExistsError extends Error {}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, KEY_LENGTH);
  return `${salt}:${key.toString("hex")}`;
}

async function verifyPassword(password, storedHash) {
  const [salt, storedKey] = storedHash.split(":");
  if (!salt || !storedKey || !/^[a-f0-9]+$/i.test(storedKey)) return false;

  const expected = Buffer.from(storedKey, "hex");
  const actual = await scrypt(password, salt, KEY_LENGTH);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

export async function createAccount({ name, email, password }) {
  try {
    return await db.user.create({
      // AR: أي تسجيل عام يبدأ دائماً كعميل؛ لا نقبل الدور من نموذج المتصفح.
      // EN: Public registrations always start as customers; never accept a role from the browser.
      data: { name, email, passwordHash: await hashPassword(password), role: "CUSTOMER" },
      select: { id: true },
    });
  } catch (error) {
    if (error?.code === "P2002") throw new AccountExistsError();
    throw error;
  }
}

// AR: يغيّر المستخدم كلمة مروره بعد التحقق من كلمة المرور الحالية، ويلغي جلساته الأخرى.
// EN: Change the signed-in user's password after verifying the current password, then revoke other sessions.
export async function changeAccountPassword({ userId, currentPassword, newPassword, currentSessionToken }) {
  if (!currentSessionToken) return { ok: false, reason: "SESSION_REQUIRED" };

  const user = await db.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    return { ok: false, reason: "CURRENT_PASSWORD_INVALID" };
  }

  const passwordHash = await hashPassword(newPassword);
  const currentTokenHash = hashToken(currentSessionToken);

  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { passwordHash } });
    await tx.session.deleteMany({
      where: { userId, tokenHash: { not: currentTokenHash } },
    });
    await tx.passwordResetToken.deleteMany({ where: { userId } });
  });

  return { ok: true };
}

export async function authenticateAccount({ email, password }) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) return null;
  return { id: user.id };
}

export async function createSession(userId) {
  const token = randomBytes(32).toString("hex");
  await db.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_MAX_AGE * 1000),
    },
  });
  return token;
}

export async function findSessionUser(token) {
  const session = await db.session.findFirst({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    select: { user: { select: { id: true, name: true, email: true, role: true, canManageProducts: true, createdAt: true } } },
  });
  return session?.user ?? null;
}

export async function deleteSession(token) {
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
}
