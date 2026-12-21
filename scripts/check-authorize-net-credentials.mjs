import { config as loadEnv } from "dotenv";

// Next.js reads .env.local, while plain Node scripts do not.
loadEnv({ path: ".env.local" });
loadEnv();

const apiLoginId = process.env.AUTHORIZE_NET_SANDBOX_API_LOGIN_ID?.trim()
  || process.env.AUTHORIZE_NET_API_LOGIN_ID?.trim();
const transactionKey = process.env.AUTHORIZE_NET_SANDBOX_TRANSACTION_KEY?.trim()
  || process.env.AUTHORIZE_NET_TRANSACTION_KEY?.trim();
const mode = (process.env.AUTHORIZE_NET_MODE || "sandbox").toLowerCase();

if (mode !== "sandbox") {
  throw new Error("This credential check is for Sandbox only. Set AUTHORIZE_NET_MODE=sandbox.");
}
if (!apiLoginId || !transactionKey) {
  throw new Error("Set AUTHORIZE_NET_SANDBOX_API_LOGIN_ID and AUTHORIZE_NET_SANDBOX_TRANSACTION_KEY in .env.local or .env first.");
}

const response = await fetch("https://apitest.authorize.net/xml/v1/request.api", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    authenticateTestRequest: {
      merchantAuthentication: {
        name: apiLoginId,
        transactionKey,
      },
    },
  }),
  signal: AbortSignal.timeout(20_000),
  cache: "no-store",
});

const result = await response.json().catch(() => null);
if (!response.ok || result?.messages?.resultCode !== "Ok") {
  const messages = result?.messages?.message;
  const first = Array.isArray(messages) ? messages[0] : messages;
  throw new Error(`Authorize.Net Sandbox credential check failed${first?.text ? `: ${first.text}` : ` (HTTP ${response.status})`}.`);
}

console.log("Authorize.Net Sandbox API credentials are valid.");
console.log("No payment or charge was created by this test.");
