// AR: عناوين .test مخصصة لبيئة العرض والاختبار فقط؛ لا يمكنها استقبال البريد.
// EN: .test addresses are reserved for demo/testing only and cannot receive email.
export const DEMO_EMAIL_DOMAIN = "nabda.test";

export const DEMO_ACCOUNT_SUGGESTIONS = Object.freeze([
  { email: "owner@nabda.test", role: "STORE_OWNER", label: "Store owner" },
  { email: "store.manager@nabda.test", role: "ADMIN", label: "Store manager" },
  { email: "sales.manager@nabda.test", role: "SALES_MANAGER", label: "Sales manager" },
  { email: "sales.associate@nabda.test", role: "SALES_STAFF", label: "Sales associate" },
  { email: "inventory.manager@nabda.test", role: "INVENTORY_MANAGER", label: "Catalog & inventory manager" },
  { email: "customer.service@nabda.test", role: "CUSTOMER_SERVICE", label: "Customer service" },
  { email: "customer@nabda.test", role: "CUSTOMER", label: "Demo customer" },
]);

export function isDemoEmail(email) {
  return typeof email === "string" && email.trim().toLowerCase().endsWith(`@${DEMO_EMAIL_DOMAIN}`);
}

export function isDemoEmailAllowed(email, demoMode = process.env.DEMO_MODE) {
  return !isDemoEmail(email) || demoMode === "true";
}
