"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { requirePermissionAction } from "@/server/services/admin-access";
import { ASSIGNABLE_ROLES, canReceiveDelegatedProductAccess, ROLES } from "@/lib/rbac";
import { parseProductForm } from "@/server/validators/admin";
import { assertProductImageCanBeAttached, deleteMarkedProductImageAsset, ensureExistingProductImageAssetRegistered, markProductImageForCleanup } from "@/server/services/product-image-lifecycle";

// AR: بعد أي تغيير في المنتجات أو الطلبات نعيد تحديث المسارات المتأثرة حتى لا تعرض صفحات مخبأة بيانات قديمة.
// EN: Revalidate affected storefront and admin paths after mutations so cached pages do not show stale data.
function refreshAdminAndStore() {
  for (const path of ["/", "/shop", "/collections", "/admin", "/admin/products", "/admin/orders", "/admin/customers", "/admin/role-audit", "/sitemap.xml"]) {
    revalidatePath(path);
  }
}

// AR: الإنشاء والتعديل والحذف كلها محمية داخل الخادم؛ إخفاء عناصر الواجهة ليس بديلاً عن الصلاحيات.
// EN: Every mutation is guarded on the server; hiding UI controls is never an authorization boundary.
async function finishProductImageCleanup(cleanup) {
  if (cleanup?.status !== "delete-pending" || !cleanup.url) return;
  try {
    await deleteMarkedProductImageAsset(cleanup.url);
  } catch (error) {
    // The DB row stays DELETE_PENDING; the cleanup script retries without breaking the successful product mutation.
    console.error("[product-images] Deferred cleanup after product mutation.", {
      url: cleanup.url,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function createProduct(_previousState, formData) {
  const actor = await requirePermissionAction("products.manage");
  const parsed = parseProductForm(formData);
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: parsed.fieldErrors };

  try {
    await db.$transaction(async (tx) => {
      await assertProductImageCanBeAttached(tx, parsed.data.image, actor.id);
      await tx.product.create({ data: parsed.data });
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error?.code === "P2002") return { ok: false, message: "A product already uses this slug." };
    if (error?.code === "P2034") return { ok: false, message: "The product or image changed at the same time. Refresh and try again." };
    if (error?.code === "PRODUCT_IMAGE_NOT_ATTACHABLE") {
      return { ok: false, message: error.message };
    }
    throw error;
  }

  refreshAdminAndStore();
  return { ok: true, message: "Product created successfully." };
}

export async function updateProduct(id, _previousState, formData) {
  const actor = await requirePermissionAction("products.manage");
  const productId = Number(id);
  if (!Number.isSafeInteger(productId) || productId < 1) return { ok: false, message: "Invalid product." };

  const parsed = parseProductForm(formData);
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: parsed.fieldErrors };

  let cleanup = null;
  try {
    cleanup = await db.$transaction(async (tx) => {
      const current = await tx.product.findUnique({ where: { id: productId }, select: { image: true } });
      if (!current) throw Object.assign(new Error("PRODUCT_NOT_FOUND"), { code: "PRODUCT_NOT_FOUND" });

      await ensureExistingProductImageAssetRegistered(tx, current.image);
      await assertProductImageCanBeAttached(tx, parsed.data.image, actor.id);
      await tx.product.update({ where: { id: productId }, data: parsed.data });

      if (current.image !== parsed.data.image) {
        return markProductImageForCleanup(tx, current.image);
      }
      return null;
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error?.code === "P2002") return { ok: false, message: "Another product already uses this slug." };
    if (error?.code === "P2025" || error?.code === "PRODUCT_NOT_FOUND") return { ok: false, message: "Product not found." };
    if (error?.code === "P2034") return { ok: false, message: "The product or image changed at the same time. Refresh and try again." };
    if (error?.code === "PRODUCT_IMAGE_NOT_ATTACHABLE") {
      return { ok: false, message: error.message };
    }
    throw error;
  }

  await finishProductImageCleanup(cleanup);
  refreshAdminAndStore();
  return { ok: true, message: "Product updated successfully." };
}

export async function deleteProduct(id, _previousState, _formData) {
  await requirePermissionAction("products.delete");
  const productId = Number(id);
  if (!Number.isSafeInteger(productId) || productId < 1) return { ok: false, message: "Invalid product." };

  let outcome;
  try {
    outcome = await db.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: productId }, select: { image: true } });
      if (!product) return { status: "not-found" };

      const historyCount = await tx.orderItem.count({ where: { productId } });
      if (historyCount > 0) return { status: "has-order-history" };

      await ensureExistingProductImageAssetRegistered(tx, product.image);
      await tx.product.delete({ where: { id: productId } });
      const cleanup = await markProductImageForCleanup(tx, product.image);
      return { status: "deleted", cleanup };
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error?.code === "P2025") return { ok: false, message: "Product not found." };
    if (error?.code === "P2003") return { ok: false, message: "This product is part of order history. Set its stock to zero instead of deleting it." };
    if (error?.code === "P2034") return { ok: false, message: "An order or product update happened at the same time. Refresh and try again." };
    throw error;
  }

  if (outcome.status === "not-found") return { ok: false, message: "Product not found." };
  if (outcome.status === "has-order-history") {
    return { ok: false, message: "This product is part of order history. Set its stock to zero instead of deleting it." };
  }

  await finishProductImageCleanup(outcome.cleanup);
  refreshAdminAndStore();
  return { ok: true, message: "Product deleted." };
}

export async function markCashOrderPaid(ref, _previousState, _formData) {
  await requirePermissionAction("orders.manage");
  if (typeof ref !== "string" || !ref.startsWith("NB-")) return { ok: false, message: "Invalid order." };

  const result = await db.order.updateMany({
    where: { ref, paymentMethod: "CASH_ON_DELIVERY", status: "PENDING", paymentStatus: "NOT_REQUIRED" },
    data: { status: "PAID", paymentStatus: "PAID", paymentUpdatedAt: new Date() },
  });
  refreshAdminAndStore();
  return result.count ? { ok: true, message: "Cash collection recorded." } : { ok: false, message: "Only pending cash-on-delivery orders can be marked as collected." };
}

export async function markOrderShipped(ref, _previousState, _formData) {
  await requirePermissionAction("orders.manage");
  if (typeof ref !== "string" || !ref.startsWith("NB-")) return { ok: false, message: "Invalid order." };

  const result = await db.order.updateMany({
    where: { ref, status: "PAID", paymentStatus: "PAID" },
    data: { status: "SHIPPED" },
  });
  refreshAdminAndStore();
  return result.count ? { ok: true, message: "Order marked as shipped." } : { ok: false, message: "Only paid orders can be marked as shipped." };
}

// AR: إلغاء ذري للطلب المعلّق: نغيّر الحالة أولاً داخل المعاملة ثم نعيد المخزون مرة واحدة فقط.
// EN: Atomically cancel a pending order, then restore stock exactly once inside the same transaction.
export async function cancelPendingOrder(ref, _previousState, _formData) {
  await requirePermissionAction("orders.manage");
  if (typeof ref !== "string" || !ref.startsWith("NB-")) return { ok: false, message: "Invalid order." };

  const result = await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { ref }, include: { items: true } });
    if (!order || order.status !== "PENDING") return false;
    if (order.paymentMethod === "CARD" && (order.inventoryReservation !== "RESERVED" || !["PENDING", "DECLINED", "REVIEW"].includes(order.paymentStatus))) return false;

    const updated = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: {
        status: "CANCELLED",
        paymentStatus: order.paymentMethod === "CARD" ? "CANCELED" : "NOT_REQUIRED",
        inventoryReservation: order.paymentMethod === "CARD" ? "RELEASED" : "NONE",
        paymentExpiresAt: null,
        paymentUpdatedAt: new Date(),
      },
    });
    if (!updated.count) return false;

    // Stock was deducted when the pending order was created; return it exactly once.
    for (const item of order.items) {
      await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
    }
    return true;
  });

  refreshAdminAndStore();
  return result ? { ok: true, message: "Order canceled and stock restored." } : { ok: false, message: "This order can no longer be canceled." };
}



// AR: يسمح للمدير بتفويض إدارة المنتجات لمدير المبيعات أو موظف المبيعات دون تغيير دوره الأساسي.
// EN: Let an administrator delegate catalog editing to a sales manager or sales associate without changing their core role.
export async function setProductManagementAccess(userId, _previousState, formData) {
  const actor = await requirePermissionAction("staff.products.grant");
  const targetId = Number(userId);
  const rawValue = String(formData.get("enabled") ?? "");
  if (!Number.isSafeInteger(targetId) || targetId < 1 || !["true", "false"].includes(rawValue)) {
    return { ok: false, message: "Invalid account or access setting." };
  }
  if (targetId === actor.id) return { ok: false, message: "You cannot change your own delegated access." };

  const enabled = rawValue === "true";
  try {
    await db.$transaction(async (tx) => {
      const target = await tx.user.findUnique({
        where: { id: targetId },
        select: { id: true, role: true, canManageProducts: true },
      });
      if (!target) throw new Error("TARGET_NOT_FOUND");
      if (!canReceiveDelegatedProductAccess(target.role)) throw new Error("TARGET_NOT_ELIGIBLE");
      if (target.canManageProducts === enabled) return;

      await tx.user.update({ where: { id: targetId }, data: { canManageProducts: enabled } });
      await tx.productAccessAuditLog.create({
        data: { actorId: actor.id, targetUserId: targetId, previousValue: target.canManageProducts, newValue: enabled },
      });
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error?.message === "TARGET_NOT_FOUND") return { ok: false, message: "Employee account not found." };
    if (error?.message === "TARGET_NOT_ELIGIBLE") return { ok: false, message: "Only sales managers and sales associates can receive this delegated permission." };
    if (error?.code === "P2034") return { ok: false, message: "Another access update happened at the same time. Refresh and try again." };
    throw error;
  }

  refreshAdminAndStore();
  revalidatePath("/admin/role-audit");
  return { ok: true, message: enabled ? "Product management access granted." : "Product management access revoked." };
}

// AR: المالك وحده يدير الأدوار؛ كل تغيير يُسجل في سجل تدقيق داخل المعاملة نفسها.
// EN: Only the store owner manages roles; every change is recorded in the same database transaction.
export async function updateCustomerRole(userId, _previousState, formData) {
  const owner = await requirePermissionAction("roles.manage");
  const id = Number(userId);
  const role = String(formData.get("role") ?? "");
  if (!Number.isSafeInteger(id) || id < 1 || !ASSIGNABLE_ROLES.includes(role)) {
    return { ok: false, message: "Invalid user or role." };
  }
  if (id === owner.id) return { ok: false, message: "You cannot change your own store-owner role here." };

  try {
    // Serializable isolation prevents conflicting primary-role updates from racing.
    await db.$transaction(async (tx) => {
      const target = await tx.user.findUnique({ where: { id }, select: { id: true, role: true, canManageProducts: true } });
      if (!target) throw new Error("CUSTOMER_NOT_FOUND");
      if (target.role === ROLES.STORE_OWNER) throw new Error("OWNER_IMMUTABLE");
      if (target.role === role) return;
      const revokeProductGrant = target.canManageProducts && !canReceiveDelegatedProductAccess(role);
      await tx.user.update({ where: { id }, data: { role, ...(revokeProductGrant ? { canManageProducts: false } : {}) } });
      await tx.roleAuditLog.create({
        data: { actorId: owner.id, targetUserId: id, previousRole: target.role, newRole: role },
      });
      if (revokeProductGrant) {
        await tx.productAccessAuditLog.create({
          data: { actorId: owner.id, targetUserId: id, previousValue: true, newValue: false },
        });
      }
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error?.message === "CUSTOMER_NOT_FOUND") return { ok: false, message: "Customer not found." };
    if (error?.message === "OWNER_IMMUTABLE") return { ok: false, message: "The store owner role cannot be changed here." };
    if (error?.code === "P2034") return { ok: false, message: "Another role update happened at the same time. Refresh and try again." };
    throw error;
  }

  refreshAdminAndStore();
  return { ok: true, message: "User role updated and recorded in the audit log." };
}
