import {
  getTransactionDetails,
  hasAuthorizeNetSignatureKey,
  verifyAuthorizeNetWebhookSignature,
} from "@/server/services/payments/authorize-net";
import { applyAuthorizeNetTransaction } from "@/server/services/payments/orders";

export const runtime = "nodejs";

const SUPPORTED_EVENTS = new Set([
  "net.authorize.payment.authcapture.created",
  "net.authorize.payment.fraud.held",
  "net.authorize.payment.fraud.approved",
  "net.authorize.payment.fraud.declined",
]);

export async function POST(request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-anet-signature");

  if (!hasAuthorizeNetSignatureKey()) {
    return Response.json({ error: "Webhook signature key is not configured." }, { status: 503 });
  }
  if (!verifyAuthorizeNetWebhookSignature(rawBody, signature)) {
    return Response.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!SUPPORTED_EVENTS.has(event?.eventType) || event?.payload?.entityName !== "transaction") {
    return Response.json({ received: true, ignored: true });
  }

  const transactionId = String(event.payload.id ?? "");
  if (!/^\d+$/.test(transactionId) || transactionId === "0") {
    return Response.json({ received: true, ignored: true });
  }

  try {
    const transaction = await getTransactionDetails(transactionId);
    if (String(transaction.transId) !== transactionId) {
      return Response.json({ error: "Transaction ID mismatch." }, { status: 400 });
    }

    const invoiceNumber = transaction.order?.invoiceNumber;
    const merchantReferenceId = event.payload.merchantReferenceId;
    if (merchantReferenceId && invoiceNumber && String(merchantReferenceId) !== String(invoiceNumber)) {
      return Response.json({ error: "Merchant reference does not match invoice." }, { status: 400 });
    }

    const result = await applyAuthorizeNetTransaction({ transaction, transactionId });
    if (!result.handled && result.reason !== "ORDER_NOT_FOUND") {
      // A mismatched amount or missing invoice must never mark an order as paid.
      console.error("Authorize.Net webhook was not applied:", result.reason, transactionId);
    }
    return Response.json({ received: true, result: result.reason ?? "IGNORED" });
  } catch (error) {
    // Return a retryable error for transient Authorize.Net API or database failures.
    console.error("Authorize.Net webhook processing failed:", error?.message ?? "Unknown error");
    return Response.json({ error: "Webhook processing failed; retry is safe." }, { status: 500 });
  }
}
