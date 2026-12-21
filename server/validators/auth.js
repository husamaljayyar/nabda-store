import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
const password = z.string().min(12, "Use at least 12 characters").max(128, "Password is too long");
const currentPassword = z.string().min(1, "Enter your current password").max(128, "Password is too long");

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
  email,
  password,
});

export const signInSchema = z.object({ email, password: z.string().min(1, "Password is required").max(128, "Password is too long") });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i, "This reset link is invalid or expired."),
  password: password,
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});


export const changePasswordSchema = z.object({
  currentPassword,
  password,
  confirmPassword: z.string(),
}).refine((values) => values.password !== values.currentPassword, {
  message: "Choose a password different from your current password.",
  path: ["password"],
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});
