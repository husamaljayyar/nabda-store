"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { changePasswordSchema, forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema } from "@/server/validators/auth";
import {
  AccountExistsError,
  authenticateAccount,
  createAccount,
  changeAccountPassword,
  createSession,
  deleteSession,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  findSessionUser,
} from "@/server/services/auth";
import { requestPasswordReset, completePasswordReset } from "@/server/services/password-reset";
import { isDemoEmailAllowed } from "@/lib/demo-accounts";

const getValues = (formData, fields) =>
  Object.fromEntries(fields.map((field) => [field, String(formData.get(field) ?? "")]));

function invalidForm(error, values) {
  const { fieldErrors } = z.flattenError(error);
  return { message: "Please check the highlighted fields.", fieldErrors, values };
}

async function startSession(userId) {
  const token = await createSession(userId);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function signUp(_previousState, formData) {
  const values = getValues(formData, ["name", "email", "password"]);
  const parsed = signUpSchema.safeParse(values);
  if (!parsed.success) {
    return invalidForm(parsed.error, { name: values.name, email: values.email });
  }
  if (!isDemoEmailAllowed(parsed.data.email)) {
    return { message: "Demo addresses ending in @nabda.test are available only while DEMO_MODE=true.", values: { name: values.name, email: values.email } };
  }

  let user;
  try {
    user = await createAccount(parsed.data);
  } catch (error) {
    if (error instanceof AccountExistsError) {
      return { message: "An account with this email already exists.", values: { name: values.name, email: values.email } };
    }
    throw error;
  }

  await startSession(user.id);
  return { success: true };
}

export async function signIn(_previousState, formData) {
  const values = getValues(formData, ["email", "password"]);
  const parsed = signInSchema.safeParse(values);
  if (!parsed.success) {
    return invalidForm(parsed.error, { email: values.email });
  }
  // AR: نتحقق من بيانات الحساب أولاً، ثم نمنع حسابات العرض في الإنتاج.
  // EN: Verify credentials first, then reject demo identities outside demo mode.
  // Return the same generic error for both cases to avoid exposing account/demo status.
  const user = await authenticateAccount(parsed.data);
  if (!user || !isDemoEmailAllowed(parsed.data.email)) {
    return { message: "Email or password is incorrect.", values: { email: values.email } };
  }
  await startSession(user.id);
  return { success: true };
}

export async function signOut() {
  const cookieStore = await cookies();
  await deleteSession(cookieStore.get(SESSION_COOKIE)?.value);
  cookieStore.delete(SESSION_COOKIE);
  return { success: true };
}


// AR: لا نكشف للمستخدم إن كان البريد مسجلاً؛ الاستجابة واحدة للحالتين لتقليل تعداد الحسابات.
// EN: Do not reveal whether an email exists; the response is identical in both cases to reduce account enumeration.
export async function forgotPassword(_previousState, formData) {
  const values = getValues(formData, ["email"]);
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return invalidForm(parsed.error, { email: values.email });

  let delivery = "queued";
  try {
    const result = await requestPasswordReset(parsed.data.email);
    delivery = result?.delivery ?? delivery;
  } catch (error) {
    // Keep the public response generic; server logs retain the operational detail.
    console.error("Password reset request failed:", error?.message || error);
    delivery = "failed";
  }

  const developmentFallback = process.env.NODE_ENV !== "production"
    && (!process.env.RESEND_API_KEY?.trim() || !process.env.MAIL_FROM?.trim());

  let message = "If an account exists for this email, a password reset link will be sent shortly.";
  if (delivery === "demo-address") {
    message = "This demo email ends in @nabda.test and cannot receive email. For the online demo, ask the store owner to update it to a real address.";
  } else if (delivery === "demo-address-local") {
    message = "Demo addresses ending in @nabda.test cannot receive email. If the account exists, the reset link is printed in the local server terminal.";
  } else if (delivery === "not-configured") {
    message = "Password recovery email is not configured on this demo deployment yet. Please contact the store owner.";
  } else if (developmentFallback) {
    message = "If an account exists, the reset link is printed in the server terminal during local development. Configure Resend with a verified sender for real email delivery.";
  }

  return { success: true, message };
}

export async function resetPassword(_previousState, formData) {
  const values = getValues(formData, ["token", "password", "confirmPassword"]);
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) return invalidForm(parsed.error, {});

  const changed = await completePasswordReset({ token: parsed.data.token, password: parsed.data.password });
  if (!changed) {
    return { success: false, message: "This reset link is invalid, expired, or has already been used." };
  }

  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  return { success: true, message: "Your password has been updated. Please sign in with your new password." };
}


// AR: تغيير كلمة مرور الحساب المسجل. نُبقي الجلسة الحالية ونلغي الجلسات الأخرى.
// EN: Change the signed-in account password, preserve this session and revoke every other session.
export async function changePassword(_previousState, formData) {
  const values = getValues(formData, ["currentPassword", "password", "confirmPassword"]);
  const parsed = changePasswordSchema.safeParse(values);
  if (!parsed.success) return invalidForm(parsed.error, {});

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE)?.value;
  const user = sessionToken ? await findSessionUser(sessionToken) : null;
  if (!user) return { success: false, message: "Please sign in again before changing your password." };

  const result = await changeAccountPassword({
    userId: user.id,
    currentPassword: parsed.data.currentPassword,
    newPassword: parsed.data.password,
    currentSessionToken: sessionToken,
  });

  if (!result.ok && result.reason === "CURRENT_PASSWORD_INVALID") {
    return { success: false, message: "Your current password is incorrect." };
  }
  if (!result.ok) return { success: false, message: "Your session has expired. Please sign in again." };

  return { success: true, message: "Your password has been updated. Other active sessions have been signed out." };
}
