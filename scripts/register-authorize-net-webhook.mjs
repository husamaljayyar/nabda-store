import { config as loadEnv } from "dotenv";
import { createHmac } from "node:crypto";

// Next.js reads .env.local, while plain Node scripts do not. Load local first,
// then .env as a fallback without overwriting already-loaded values.
loadEnv({ path: ".env.local" });
loadEnv();

const apiLoginId = process.env.AUTHORIZE_NET_SANDBOX_API_LOGIN_ID?.trim()
  || process.env.AUTHORIZE_NET_API_LOGIN_ID?.trim();
const transactionKey = process.env.AUTHORIZE_NET_SANDBOX_TRANSACTION_KEY?.trim()
  || process.env.AUTHORIZE_NET_TRANSACTION_KEY?.trim();
const signatureKeyHex = process.env.AUTHORIZE_NET_SANDBOX_SIGNATURE_KEY?.trim()
  || process.env.AUTHORIZE_NET_SIGNATURE_KEY?.trim();
const appUrl = process.env.APP_URL?.trim();
const mode = (process.env.AUTHORIZE_NET_MODE || "sandbox").toLowerCase();

if (mode !== "sandbox") {
  throw new Error("This script is intended for Sandbox only. Set AUTHORIZE_NET_MODE=sandbox.");
}
if (!apiLoginId || !transactionKey || !signatureKeyHex || !appUrl) {
  throw new Error("Set the Sandbox API Login ID, Transaction Key, Signature Key, and APP_URL in .env.local first.");
}
if (!/^[a-f0-9]{128}$/i.test(signatureKeyHex)) {
  throw new Error("The Sandbox Signature Key must be the 128-character hexadecimal key from Authorize.Net.");
}

let parsedAppUrl;
try {
  parsedAppUrl = new URL(appUrl);
} catch {
  throw new Error("APP_URL must be a valid absolute HTTPS URL.");
}
const hostname = parsedAppUrl.hostname.toLowerCase();
if (
  parsedAppUrl.protocol !== "https:"
  || !hostname
  || hostname === "localhost"
  || hostname.endsWith(".localhost")
  || hostname === "127.0.0.1"
  || hostname === "::1"
  || parsedAppUrl.username
  || parsedAppUrl.password
) {
  throw new Error("APP_URL must be a public HTTPS URL so Authorize.Net can reach your webhook.");
}

const webhookUrl = new URL("/api/webhooks/authorize-net", parsedAppUrl);
const probeBody = JSON.stringify({
  eventType: "net.authorize.payment.authcapture.created",
  payload: { entityName: "preflight-probe" },
});
const signature = createHmac("sha512", Buffer.from(signatureKeyHex, "hex"))
  .update(probeBody, "utf8")
  .digest("hex");
let probeResponse;
try {
  probeResponse = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-ANet-Signature": `sha512=${signature}` },
    body: probeBody,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
} catch {
  throw new Error(`The public webhook endpoint is not reachable: ${webhookUrl.origin}${webhookUrl.pathname}`);
}
const probeResult = await probeResponse.json().catch(() => ({}));
if (!probeResponse.ok || probeResult.received !== true || probeResult.ignored !== true) {
  throw new Error(
    `The public webhook endpoint did not accept a correctly signed preflight probe (HTTP ${probeResponse.status}). Check the tunnel and restart the app with the current Sandbox Signature Key.`,
  );
}

const endpoint = "https://apitest.authorize.net/rest/v1/webhooks";
const authorization = `Basic ${Buffer.from(`${apiLoginId}:${transactionKey}`).toString("base64")}`;
const headers = { Authorization: authorization, "Content-Type": "application/json" };
const eventTypes = [
  "net.authorize.payment.authcapture.created",
  "net.authorize.payment.fraud.held",
  "net.authorize.payment.fraud.approved",
  "net.authorize.payment.fraud.declined",
];

const existingResponse = await fetch(endpoint, { headers, cache: "no-store" });
if (!existingResponse.ok) {
  throw new Error(`Could not list existing webhooks (HTTP ${existingResponse.status}). Check the Sandbox API credentials.`);
}
const existing = await existingResponse.json();
const match = Array.isArray(existing) ? existing.find((item) => item.url === webhookUrl) : null;

const response = match
  ? await fetch(`${endpoint}/${match.webhookId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ eventTypes, status: "active", name: "Nabda Store Sandbox Payments" }),
    })
  : await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: "Nabda Store Sandbox Payments",
        url: webhookUrl,
        eventTypes,
        status: "active",
      }),
    });

const result = await response.json().catch(() => ({}));
if (!response.ok) {
  throw new Error(`Webhook registration failed (HTTP ${response.status}): ${result.message || result.title || "Unknown API error"}`);
}

console.log(`Authorize.Net Sandbox webhook is ${match ? "updated" : "created"}.`);
console.log(`Webhook URL: ${webhookUrl.origin}${webhookUrl.pathname}`);
console.log(`Webhook ID: ${result.webhookId || match?.webhookId || "Check the Sandbox dashboard"}`);
