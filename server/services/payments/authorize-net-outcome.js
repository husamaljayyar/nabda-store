export function classifyAuthorizeNetTransaction({ transaction, order, transactionId }) {
  const invoiceNumber = transaction?.order?.invoiceNumber;
  if (invoiceNumber !== order.ref) return { status: null, reason: "INVOICE_MISMATCH" };
  if (transaction.transId && String(transaction.transId) !== String(transactionId)) {
    return { status: null, reason: "TRANSACTION_ID_MISMATCH" };
  }
  if (transaction.transactionType !== "authCaptureTransaction") {
    return { status: null, reason: "UNSUPPORTED_TRANSACTION_TYPE" };
  }

  const responseCode = String(transaction.responseCode ?? "");
  if (responseCode === "1") {
    const amount = Number(transaction.authAmount ?? transaction.settleAmount);
    if (!Number.isFinite(amount)) return { status: null, reason: "INVALID_AMOUNT" };
    if (Math.round(amount * 100) !== Math.round(Number(order.total) * 100)) {
      return { status: null, reason: "AMOUNT_MISMATCH" };
    }
    return { status: "PAID", reason: "APPROVED" };
  }
  if (responseCode === "4") return { status: "REVIEW", reason: "HELD" };
  if (responseCode === "2" || responseCode === "3") return { status: "DECLINED", reason: "DECLINED" };
  return { status: null, reason: "UNSUPPORTED_RESPONSE" };
}
