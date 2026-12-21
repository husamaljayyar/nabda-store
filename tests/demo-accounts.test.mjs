import test from "node:test";
import assert from "node:assert/strict";
import { DEMO_ACCOUNT_SUGGESTIONS, DEMO_EMAIL_DOMAIN, isDemoEmail, isDemoEmailAllowed } from "../lib/demo-accounts.js";

test("reserved demo addresses are normalized and detected", () => {
  assert.equal(DEMO_EMAIL_DOMAIN, "nabda.test");
  assert.equal(isDemoEmail("owner@nabda.test"), true);
  assert.equal(isDemoEmail("OWNER@NABDA.TEST"), true);
  assert.equal(isDemoEmail("owner@example.com"), false);
});

test("reserved demo addresses are allowed only when demo mode is enabled", () => {
  assert.equal(isDemoEmailAllowed("owner@nabda.test", "true"), true);
  assert.equal(isDemoEmailAllowed("owner@nabda.test", "false"), false);
  assert.equal(isDemoEmailAllowed("owner@example.com", "false"), true);
});

test("demo identities use job-oriented aliases and include one owner only", () => {
  assert.deepEqual(DEMO_ACCOUNT_SUGGESTIONS.map((account) => account.email), [
    "owner@nabda.test", "store.manager@nabda.test", "sales.manager@nabda.test",
    "sales.associate@nabda.test", "inventory.manager@nabda.test", "customer.service@nabda.test", "customer@nabda.test",
  ]);
  assert.equal(DEMO_ACCOUNT_SUGGESTIONS.filter((account) => account.role === "STORE_OWNER").length, 1);
  assert.equal(DEMO_ACCOUNT_SUGGESTIONS.some((account) => ["ORDER_STAFF", "PRODUCT_STAFF", "SUPPORT_STAFF"].includes(account.role)), false);
});
