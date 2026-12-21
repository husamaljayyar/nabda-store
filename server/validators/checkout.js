// AR: التحقق من بيانات الدفع على السيرفر. التحقق في المتصفح (required) للراحة فقط، ويمكن لأي شخص تجاوزه، فهذا هو الحارس الحقيقي.
//     Zod مكتبة تصف شكل البيانات الصحيح مرة واحدة، ثم safeParse يرجع { success, data } أو { success: false, error } دون رمي استثناء.
// EN: Server-side validation of the checkout data. Browser checks (required) are only a convenience anyone can bypass, so this is the real gate.
//     Zod describes the correct shape of the data once; safeParse then returns { success, data } or { success: false, error } without throwing.
import { z } from "zod";

// AR: حقل نصي مطلوب: trim يحذف المسافات الزائدة قبل أي فحص. EN: A required text field: trim removes stray spaces before any check.
const text = (label, max = 80) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Email is required").pipe(z.email("Enter a valid email address")),
  firstName: text("First name", 60),
  lastName: text("Last name", 60),
  address: text("Address", 160),
  city: text("City", 80),
  postal: text("Postal code", 20),
  country: text("Country", 80),
  phone: z.string().trim().regex(/^[+()\d\s-]{6,30}$/, "Enter a valid phone number"),
});

export const CHECKOUT_FIELDS = ["email", "firstName", "lastName", "address", "city", "postal", "country", "phone"];
