import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db } from "@/server/db";
import { hashPassword } from "@/server/services/auth";
import { sendPasswordResetEmail } from "@/server/services/email";
import { isDemoEmail } from "@/lib/demo-accounts";

const TOKEN_TTL_MS = 30 * 60 * 1000;
const REQUEST_COOLDOWN_MS = 60 * 1000;
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

function getAppOrigin() {
  const configured = process.env.APP_URL?.trim();
  const value = configured || (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("APP_URL must be a valid absolute URL.");
  }
  if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
    throw new Error("APP_URL must use HTTPS in production.");
  }
  return parsed.origin;
}

// AR: ينشئ رمزاً عشوائياً ويرسل رابطاً عاماً لا يكشف إن كان البريد مسجلاً أم لا.
// EN: Create a random token and send a generic response that does not reveal whether the email is registered.
export async function requestPasswordReset(email) {
  // AR: نطاق .test محجوز للاختبار ولا يستقبل رسائل حقيقية؛ لا ننشئ رمزاً ميتاً على الإنتاج.
  // EN: The reserved .test domain cannot receive real mail; do not create an unusable token in production.
  if (process.env.NODE_ENV === "production" && isDemoEmail(email)) {
    return { requested: true, delivery: "demo-address" };
  }

  // AR: لا ننشئ رموز استعادة إذا لم تُضبط خدمة البريد في الإنتاج.
  // EN: Do not create reset tokens when production email delivery is not configured.
  if (process.env.NODE_ENV === "production" && (!process.env.RESEND_API_KEY?.trim() || !process.env.MAIL_FROM?.trim())) {
    return { requested: true, delivery: "not-configured" };
  }

  const user = await db.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true },
  });
  if (!user) return { requested: true };

  const cooldownSince = new Date(Date.now() - REQUEST_COOLDOWN_MS);
  const recentToken = await db.passwordResetToken.findFirst({
    where: { userId: user.id, createdAt: { gt: cooldownSince } },
    select: { id: true },
  });
  if (recentToken) return { requested: true };

  await db.passwordResetToken.deleteMany({ where: { expiresAt: { lte: new Date() } } });
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

  await db.$transaction(async (tx) => {
    await tx.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await tx.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });
  });

  const resetUrl = `${getAppOrigin()}/account/reset-password?token=${encodeURIComponent(token)}`;
  const delivery = await sendPasswordResetEmail({ to: user.email, name: user.name, resetUrl });
  return { requested: true, delivery: delivery?.demoAddress ? "demo-address-local" : delivery?.delivered ? "sent" : "not-delivered" };
}

// AR: يستهلك الرمز مرة واحدة، يغيّر كلمة المرور، ثم يلغي كل الجلسات المفتوحة.
// EN: Consume the token once, change the password, and revoke all active sessions.
export async function completePasswordReset({ token, password }) {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) return false;

  const tokenHash = hashToken(token);
  const now = new Date();
  const existing = await db.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, expiresAt: true },
  });
  if (!existing || existing.expiresAt <= now) return false;

  // Run the expensive password hash only after confirming that the reset token exists and is fresh.
  const passwordHash = await hashPassword(password);

  return db.$transaction(async (tx) => {
    // Re-check the clock after password hashing so a token cannot expire during the expensive hash operation.
    // AR: نعيد فحص الوقت بعد تشفير كلمة المرور حتى لا يُقبل رمز انتهت صلاحيته أثناء عملية التشفير.
    const consumedAt = new Date();
    const resetRecord = await tx.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expiresAt: true },
    });
    if (!resetRecord || resetRecord.expiresAt <= consumedAt) {
      if (resetRecord) await tx.passwordResetToken.delete({ where: { id: resetRecord.id } });
      return false;
    }

    // Deleting the row first makes the token single-use even when two requests race.
    const consumed = await tx.passwordResetToken.deleteMany({
      where: { id: resetRecord.id, tokenHash, expiresAt: { gt: consumedAt } },
    });
    if (!consumed.count) return false;

    await tx.user.update({ where: { id: resetRecord.userId }, data: { passwordHash } });
    await tx.session.deleteMany({ where: { userId: resetRecord.userId } });
    await tx.passwordResetToken.deleteMany({ where: { userId: resetRecord.userId } });
    return true;
  });
}
