import test from "node:test";
import assert from "node:assert/strict";
import { classifyAuthorizeNetTransaction } from "../server/services/payments/authorize-net-outcome.js";

const order = { ref: "NB-123456", total: 865 };
const transaction = (responseCode, overrides = {}) => ({
  transId: "987654321",
  transactionType: "authCaptureTransaction",
  responseCode,
  authAmount: 865,
  order: { invoiceNumber: order.ref },
  ...overrides,
});

test("only a verified Authorize.Net approval with matching invoice and amount is payable", () => {
  assert.deepEqual(classifyAuthorizeNetTransaction({
    transaction: transaction("1"),
    order,
    transactionId: "987654321",
  }), { status: "PAID", reason: "APPROVED" });

  assert.equal(classifyAuthorizeNetTransaction({
    transaction: transaction("1", { authAmount: 864 }),
    order,
    transactionId: "987654321",
  }).status, null);
});

test("declined and held gateway responses remain separate and never mark an order paid", () => {
  const declined = classifyAuthorizeNetTransaction({
    transaction: transaction("2"),
    order,
    transactionId: "987654321",
  });
  const held = classifyAuthorizeNetTransaction({
    transaction: transaction("4"),
    order,
    transactionId: "987654321",
  });
  assert.deepEqual(declined, { status: "DECLINED", reason: "DECLINED" });
  assert.deepEqual(held, { status: "REVIEW", reason: "HELD" });
  assert.notEqual(declined.status, "PAID");
  assert.notEqual(held.status, "PAID");
});

test("unmatched invoice, transaction ID, and transaction type cannot approve an order", () => {
  for (const invalid of [
    transaction("1", { order: { invoiceNumber: "NB-654321" } }),
    transaction("1", { transId: "123" }),
    transaction("1", { transactionType: "authOnlyTransaction" }),
  ]) {
    assert.equal(classifyAuthorizeNetTransaction({
      transaction: invalid,
      order,
      transactionId: "987654321",
    }).status, null);
  }
});
