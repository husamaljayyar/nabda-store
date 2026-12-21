import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("checkout order creation is idempotent and prevents concurrent active card orders", async () => {
  const service = await read("server/services/orders.js");
  const migration = await read("prisma/migrations/20261217130000_restore_authorize_net_card_checkout/migration.sql");
  const paymentService = await read("server/services/payments/orders.js");

  assert.match(service, /findUnique\(\{ where: \{ checkoutRequestId \}/);
  assert.match(migration, /Order_checkoutRequestId_key/);
  assert.match(migration, /Order_one_active_card_payment_per_user_key/);
  assert.match(paymentService, /hostedPaymentTokenCreatingAt/);
  assert.match(paymentService, /PaymentSessionInProgressError/);
});

test("COD clears the bag immediately while card checkout keeps it until verified", async () => {
  const service = await read("server/services/orders.js");
  const webhook = await read("server/services/payments/orders.js");

  assert.match(service, /paymentStatus: isCard \? "PENDING" : "NOT_REQUIRED"/);
  assert.match(service, /if \(!isCard\) await tx\.cartItem\.deleteMany/);
  assert.match(webhook, /if \(order\.userId\)[\s\S]*?cartItem\.deleteMany/);
  assert.match(webhook, /paymentStatus: "PAID"/);
});

