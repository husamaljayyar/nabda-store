import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/queries/auth";
import { hasPermission } from "@/lib/rbac";

// AR: يتحقق من صلاحية محددة قبل عرض الصفحة.
// EN: Require a specific permission before rendering an admin page.
export async function requirePermissionPage(permission) {
  const user = await getCurrentUser();
  if (!user) redirect("/account?next=%2Fadmin");
  if (!hasPermission(user.role, permission, user.canManageProducts)) redirect("/");
  return user;
}

// AR: يتحقق من صلاحية محددة داخل كل Server Action؛ لا نثق في إخفاء الأزرار بالواجهة.
// EN: Enforce permissions in every Server Action; client-side hiding is never an authorization boundary.
export async function requirePermissionAction(permission) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, permission, user.canManageProducts)) {
    const error = new Error("You are not authorized to perform this action.");
    error.code = "FORBIDDEN";
    throw error;
  }
  return user;
}

