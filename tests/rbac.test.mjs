import test from "node:test";
import assert from "node:assert/strict";
import {
  ASSIGNABLE_ROLES,
  DELEGATABLE_PRODUCT_ROLES,
  hasPermission,
  ROLE_PERMISSIONS,
  ROLES,
} from "../lib/rbac.js";

test("store owner has all platform permissions and remains unassignable", () => {
  for (const permission of ROLE_PERMISSIONS.STORE_OWNER) {
    assert.equal(hasPermission(ROLES.STORE_OWNER, permission), true);
  }
  assert.equal(ASSIGNABLE_ROLES.includes(ROLES.STORE_OWNER), false);
});

test("store manager handles daily operations but cannot change core roles or ownership", () => {
  assert.equal(hasPermission(ROLES.ADMIN, "products.manage"), true);
  assert.equal(hasPermission(ROLES.ADMIN, "products.delete"), true);
  assert.equal(hasPermission(ROLES.ADMIN, "orders.manage"), true);
  assert.equal(hasPermission(ROLES.ADMIN, "customers.view"), true);
  assert.equal(hasPermission(ROLES.ADMIN, "staff.products.grant"), true);
  assert.equal(hasPermission(ROLES.ADMIN, "roles.manage"), false);
  assert.equal(hasPermission(ROLES.ADMIN, "settings.manage"), false);
});

test("sales manager and sales associate have clear sales permissions", () => {
  assert.equal(hasPermission(ROLES.SALES_MANAGER, "reports.view"), true);
  assert.equal(hasPermission(ROLES.SALES_MANAGER, "orders.manage"), true);
  assert.equal(hasPermission(ROLES.SALES_MANAGER, "customers.view"), true);
  assert.equal(hasPermission(ROLES.SALES_MANAGER, "products.view"), true);
  assert.equal(hasPermission(ROLES.SALES_MANAGER, "products.manage"), false);

  assert.equal(hasPermission(ROLES.SALES_STAFF, "orders.manage"), true);
  assert.equal(hasPermission(ROLES.SALES_STAFF, "products.view"), true);
  assert.equal(hasPermission(ROLES.SALES_STAFF, "reports.view"), false);
  assert.equal(hasPermission(ROLES.SALES_STAFF, "products.manage"), false);
});

test("inventory manager can manage catalog and stock but cannot delete or manage orders", () => {
  assert.equal(hasPermission(ROLES.INVENTORY_MANAGER, "products.view"), true);
  assert.equal(hasPermission(ROLES.INVENTORY_MANAGER, "products.manage"), true);
  assert.equal(hasPermission(ROLES.INVENTORY_MANAGER, "products.delete"), false);
  assert.equal(hasPermission(ROLES.INVENTORY_MANAGER, "orders.manage"), false);
});

test("customer service can view information but cannot change orders or products", () => {
  assert.equal(hasPermission(ROLES.CUSTOMER_SERVICE, "customers.view"), true);
  assert.equal(hasPermission(ROLES.CUSTOMER_SERVICE, "orders.view"), true);
  assert.equal(hasPermission(ROLES.CUSTOMER_SERVICE, "orders.manage"), false);
  assert.equal(hasPermission(ROLES.CUSTOMER_SERVICE, "products.manage"), false);
});

test("catalog access can be delegated to sales roles without granting deletion or admin permissions", () => {
  for (const role of DELEGATABLE_PRODUCT_ROLES) {
    assert.equal(hasPermission(role, "products.view", true), true);
    assert.equal(hasPermission(role, "products.manage", true), true);
    assert.equal(hasPermission(role, "orders.manage", true), role === ROLES.SALES_MANAGER || role === ROLES.SALES_STAFF);
    assert.equal(hasPermission(role, "products.delete", true), false);
    assert.equal(hasPermission(role, "roles.manage", true), false);
  }

  assert.equal(hasPermission(ROLES.CUSTOMER_SERVICE, "products.manage", true), false);
  assert.equal(hasPermission(ROLES.CUSTOMER, "products.manage", true), false);
});

test("public customers do not receive dashboard access", () => {
  assert.deepEqual(ROLE_PERMISSIONS.CUSTOMER, []);
  assert.equal(ASSIGNABLE_ROLES.includes(ROLES.ADMIN), true);
});
