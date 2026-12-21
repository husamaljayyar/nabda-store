// AR: تعريف موحد لأدوار متجر نبضة وصلاحيات كل وظيفة. الخادم يعيد التحقق من كل صلاحية.
// EN: Single source of truth for Nabda Store roles and permissions. The server enforces every permission.

export const ROLES = Object.freeze({
  CUSTOMER: "CUSTOMER",
  CUSTOMER_SERVICE: "CUSTOMER_SERVICE",
  INVENTORY_MANAGER: "INVENTORY_MANAGER",
  SALES_STAFF: "SALES_STAFF",
  SALES_MANAGER: "SALES_MANAGER",
  ADMIN: "ADMIN",
  STORE_OWNER: "STORE_OWNER",
});

// AR: هذه أسماء وظيفية واضحة في لوحة الإدارة، وليست أسماء دخول أو أسماء أشخاص.
// EN: These are clear job titles in the dashboard, not login usernames or people's names.
export const ROLE_LABELS = Object.freeze({
  CUSTOMER: "Customer",
  CUSTOMER_SERVICE: "Customer service",
  INVENTORY_MANAGER: "Catalog & inventory manager",
  SALES_STAFF: "Sales associate",
  SALES_MANAGER: "Sales manager",
  ADMIN: "Store manager",
  STORE_OWNER: "Store owner",
});

export const ROLE_OVERVIEW_ORDER = Object.freeze([
  ROLES.STORE_OWNER,
  ROLES.ADMIN,
  ROLES.SALES_MANAGER,
  ROLES.SALES_STAFF,
  ROLES.INVENTORY_MANAGER,
  ROLES.CUSTOMER_SERVICE,
]);

export const ROLE_DESCRIPTIONS = Object.freeze({
  CUSTOMER: "Shop, manage a personal account, and view personal orders only.",
  CUSTOMER_SERVICE: "View customer and order details to help customers. Cannot edit products, payments, or shipping status.",
  INVENTORY_MANAGER: "Manage the product catalog, product details, prices, stock, and photos. Cannot delete products or manage orders.",
  SALES_STAFF: "View the catalog and process customer orders. Product editing requires separate approval.",
  SALES_MANAGER: "Oversee sales, orders, customers, and sales overview. Product editing requires separate approval.",
  ADMIN: "Run daily store operations: products, orders, customers, and delegated catalog access. Cannot change core roles or ownership.",
  STORE_OWNER: "Full control of the store, staff roles, security settings, and ownership.",
});

export const DELEGATABLE_PRODUCT_ROLES = Object.freeze([
  ROLES.SALES_MANAGER,
  ROLES.SALES_STAFF,
]);

export const ASSIGNABLE_ROLES = Object.freeze([
  ROLES.CUSTOMER,
  ROLES.CUSTOMER_SERVICE,
  ROLES.SALES_STAFF,
  ROLES.SALES_MANAGER,
  ROLES.INVENTORY_MANAGER,
  ROLES.ADMIN,
]);

const allOwnerPermissions = [
  "dashboard.view", "reports.view",
  "products.view", "products.manage", "products.delete",
  "orders.view", "orders.manage",
  "customers.view", "roles.manage", "staff.products.grant", "settings.manage",
];

export const ROLE_PERMISSIONS = Object.freeze({
  STORE_OWNER: Object.freeze([...allOwnerPermissions]),
  ADMIN: Object.freeze([
    "dashboard.view", "reports.view",
    "products.view", "products.manage", "products.delete",
    "orders.view", "orders.manage", "customers.view", "staff.products.grant",
  ]),
  SALES_MANAGER: Object.freeze([
    "dashboard.view", "reports.view", "products.view",
    "orders.view", "orders.manage", "customers.view",
  ]),
  SALES_STAFF: Object.freeze([
    "dashboard.view", "products.view", "orders.view", "orders.manage",
  ]),
  INVENTORY_MANAGER: Object.freeze([
    "dashboard.view", "products.view", "products.manage",
  ]),
  CUSTOMER_SERVICE: Object.freeze([
    "dashboard.view", "orders.view", "customers.view",
  ]),
  CUSTOMER: Object.freeze([]),
});

export function canReceiveDelegatedProductAccess(role) {
  return DELEGATABLE_PRODUCT_ROLES.includes(role);
}

export function hasPermission(role, permission, canManageProducts = false) {
  // AR: التفويض متاح لفريق المبيعات فقط، ولا يمنح حذف المنتجات أو إدارة الأدوار.
  // EN: Delegation is limited to sales roles and never grants product deletion or role administration.
  if (
    canManageProducts
    && canReceiveDelegatedProductAccess(role)
    && (permission === "products.view" || permission === "products.manage")
  ) return true;

  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] ?? "Unknown role";
}
