import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createPaymentReturnState } from "./return-state.js";

const API_ENDPOINTS = {
  sandbox: "https://apitest.authorize.net/xml/v1/request.api",
  production: "https://api.authorize.net/xml/v1/request.api",
};

const HOSTED_PAYMENT_URLS = {
  sandbox: "https://test.authorize.net/payment/payment",
  production: "https://accept.authorize.net/payment/payment",
};

export class AuthorizeNetError extends Error {
  constructor(message, code = "AUTHORIZE_NET_ERROR") {
    super(message);
    this.name = "AuthorizeNetError";
    this.code = code;
  }
}

export function getAuthorizeNetMode() {
  const mode = (process.env.AUTHORIZE_NET_MODE || "sandbox").toLowerCase();
  if (mode !== "sandbox" && mode !== "production") {
    throw new AuthorizeNetError("AUTHORIZE_NET_MODE must be sandbox or production.", "CONFIG_ERROR");
  }
  if (mode === "production" && process.env.AUTHORIZE_NET_PRODUCTION_ENABLED !== "true") return "sandbox";
  return mode;
}

export function getHostedPaymentPostUrl() {
  return HOSTED_PAYMENT_URLS[getAuthorizeNetMode()];
}

function getCredentials(mode = getAuthorizeNetMode()) {
  const prefix = mode === "sandbox" ? "AUTHORIZE_NET_SANDBOX" : "AUTHORIZE_NET_PRODUCTION";
  const apiLoginId = process.env[`${prefix}_API_LOGIN_ID`]?.trim()
    || (mode === "sandbox" ? process.env.AUTHORIZE_NET_API_LOGIN_ID?.trim() : "");
  const transactionKey = process.env[`${prefix}_TRANSACTION_KEY`]?.trim()
    || (mode === "sandbox" ? process.env.AUTHORIZE_NET_TRANSACTION_KEY?.trim() : "");
  if (!apiLoginId || !transactionKey) {
    throw new AuthorizeNetError(
      "Authorize.Net credentials are missing. Add API Login ID and Transaction Key to the server environment.",
      "CONFIG_ERROR",
    );
  }
  return { apiLoginId, transactionKey };
}

export function getAppUrl() {
  const configured = process.env.APP_URL?.trim();
  if (!configured) {
    throw new AuthorizeNetError("APP_URL is required for Authorize.Net return URLs.", "CONFIG_ERROR");
  }
  if (!/^https?:\/\//i.test(configured)) {
    throw new AuthorizeNetError("APP_URL must begin with http:// or https://.", "CONFIG_ERROR");
  }
  let parsed;
  try {
    parsed = new URL(configured);
  } catch {
    throw new AuthorizeNetError("APP_URL must be a valid absolute URL.", "CONFIG_ERROR");
  }
  if ((parsed.protocol !== "http:" && parsed.protocol !== "https:") || !parsed.hostname) {
    throw new AuthorizeNetError("APP_URL must begin with http:// or https://.", "CONFIG_ERROR");
  }
  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    hostname === "localhost"
    || hostname.endsWith(".localhost")
    || hostname === "::1"
    || hostname === "0.0.0.0"
    || /^127(?:\.\d{1,3}){3}$/.test(hostname)
  ) {
    throw new AuthorizeNetError(
      "APP_URL must use a publicly reachable hostname. Use an HTTPS tunnel URL for local card-payment tests.",
      "CONFIG_ERROR",
    );
  }
  if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
    throw new AuthorizeNetError("APP_URL must use HTTPS in production.", "CONFIG_ERROR");
  }
  return parsed.origin;
}

export function buildHostedPaymentReturnOptions(order, appUrl = getAppUrl()) {
  if (!order || typeof order.ref !== "string" || !order.ref.trim() || typeof order.token !== "string" || !order.token.trim()) {
    throw new AuthorizeNetError("Order reference and return token are required for hosted payment.", "CONFIG_ERROR");
  }

  let baseUrl;
  try {
    baseUrl = new URL(appUrl);
  } catch {
    throw new AuthorizeNetError("APP_URL must be a valid absolute URL.", "CONFIG_ERROR");
  }
  if (!["http:", "https:"].includes(baseUrl.protocol) || !baseUrl.hostname) {
    throw new AuthorizeNetError("APP_URL must use HTTP or HTTPS.", "CONFIG_ERROR");
  }

  const state = createPaymentReturnState(order);
  const query = new URLSearchParams({ state });
  const returnUrl = new URL(`/checkout/payment/return?${query.toString()}`, baseUrl);
  const cancelUrl = new URL(`/api/payments/authorize-net/cancel?${query.toString()}`, baseUrl);
  if (![returnUrl, cancelUrl].every((url) => ["http:", "https:"].includes(url.protocol))) {
    throw new AuthorizeNetError("Authorize.Net return and cancel URLs must use HTTP or HTTPS.", "CONFIG_ERROR");
  }
  return {
    // Embedded Accept Hosted forms send their transaction response through
    // the iframe communicator instead of showing Authorize.Net's receipt page.
    showReceipt: false,
    url: returnUrl.toString(),
    urlText: "Return to store",
    cancelUrl: cancelUrl.toString(),
    cancelUrlText: "Cancel",
  };
}

export function buildHostedPaymentIFrameCommunicatorUrl(appUrl = getAppUrl()) {
  let baseUrl;
  try {
    baseUrl = new URL(appUrl);
  } catch {
    throw new AuthorizeNetError("APP_URL must be a valid absolute URL.", "CONFIG_ERROR");
  }
  if (baseUrl.protocol !== "https:" || !baseUrl.hostname) {
    throw new AuthorizeNetError(
      "The Authorize.Net iframe communicator must use a public HTTPS APP_URL.",
      "CONFIG_ERROR",
    );
  }
  return new URL("/authorize-net-iframe-communicator.html", baseUrl).toString();
}

function logSanitizedReturnUrls(returnOptions) {
  if (process.env.AUTHORIZE_NET_DEBUG !== "true") return;
  const sanitize = (value) => {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`;
  };
  console.info("Authorize.Net hosted return URLs:", {
    returnUrl: sanitize(returnOptions.url),
    cancelUrl: sanitize(returnOptions.cancelUrl),
  });
}

async function postApi(body) {
  const mode = getAuthorizeNetMode();
  let response;
  try {
    response = await fetch(API_ENDPOINTS[mode], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    throw new AuthorizeNetError(
      error?.name === "TimeoutError"
        ? "The payment gateway did not respond in time. Please try again."
        : "Could not connect to Authorize.Net. Please try again.",
      "NETWORK_ERROR",
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new AuthorizeNetError("Authorize.Net returned an unreadable response.");
  }

  if (!response.ok) {
    throw new AuthorizeNetError(`Authorize.Net API returned HTTP ${response.status}.`);
  }
  return data;
}

function readApiError(data) {
  const messages = data?.messages?.message;
  const first = Array.isArray(messages) ? messages[0] : messages;
  return first?.text || "Authorize.Net could not process the payment request.";
}

export async function createHostedPaymentSession(order) {
  const mode = getAuthorizeNetMode();
  const { apiLoginId, transactionKey } = getCredentials(mode);
  const appUrl = getAppUrl();
  const returnOptions = buildHostedPaymentReturnOptions(order, appUrl);
  const communicatorUrl = buildHostedPaymentIFrameCommunicatorUrl(appUrl);
  logSanitizedReturnUrls(returnOptions);

  const request = {
    getHostedPaymentPageRequest: {
      merchantAuthentication: { name: apiLoginId, transactionKey },
      refId: order.ref,
      transactionRequest: {
        transactionType: "authCaptureTransaction",
        amount: Number(order.total).toFixed(2),
        order: {
          invoiceNumber: order.ref,
          description: `Nabda Store order ${order.ref}`,
        },
        customer: { email: order.email },
        billTo: {
          firstName: order.firstName,
          lastName: order.lastName,
          address: order.address,
          city: order.city,
          zip: order.postal,
          country: order.country,
          phoneNumber: order.phone,
        },
        transactionSettings: {
          setting: [{ settingName: "duplicateWindow", settingValue: "120" }],
        },
      },
      hostedPaymentSettings: {
        setting: [
          {
            settingName: "hostedPaymentReturnOptions",
            settingValue: JSON.stringify(returnOptions),
          },
          {
            settingName: "hostedPaymentPaymentOptions",
            settingValue: JSON.stringify({
              cardCodeRequired: true,
              showCreditCard: true,
              showBankAccount: false,
            }),
          },
          {
            settingName: "hostedPaymentButtonOptions",
            settingValue: JSON.stringify({ text: "Pay Now" }),
          },
          {
            settingName: "hostedPaymentStyleOptions",
            settingValue: JSON.stringify({ bgColor: "#5e6647" }),
          },
          {
            settingName: "hostedPaymentIFrameCommunicatorUrl",
            settingValue: JSON.stringify({ url: communicatorUrl }),
          },
        ],
      },
    },
  };

  const data = await postApi(request);
  if (data?.messages?.resultCode !== "Ok" || typeof data.token !== "string" || !data.token) {
    throw new AuthorizeNetError(readApiError(data));
  }
  return data.token;
}

export async function getTransactionDetails(transId) {
  const mode = getAuthorizeNetMode();
  const { apiLoginId, transactionKey } = getCredentials(mode);
  if (!/^\d+$/.test(String(transId))) throw new AuthorizeNetError("Invalid transaction ID.", "INVALID_TRANSACTION_ID");

  const data = await postApi({
    getTransactionDetailsRequest: {
      merchantAuthentication: { name: apiLoginId, transactionKey },
      transId: String(transId),
    },
  });

  if (data?.messages?.resultCode !== "Ok" || !data.transaction) {
    throw new AuthorizeNetError(readApiError(data));
  }
  return data.transaction;
}

export function verifyAuthorizeNetWebhookSignature(rawBody, signatureHeader) {
  const mode = getAuthorizeNetMode();
  const prefix = mode === "sandbox" ? "AUTHORIZE_NET_SANDBOX" : "AUTHORIZE_NET_PRODUCTION";
  const signatureKeyHex = process.env[`${prefix}_SIGNATURE_KEY`]?.trim()
    || (mode === "sandbox" ? process.env.AUTHORIZE_NET_SIGNATURE_KEY?.trim() : "");
  if (!signatureKeyHex || typeof rawBody !== "string" || !signatureHeader) return false;
  if (!/^[a-f0-9]{128}$/i.test(signatureKeyHex)) return false;

  const match = /^sha512=([a-f0-9]{128})$/i.exec(signatureHeader.trim());
  if (!match) return false;

  // Authorize.Net displays the 128-character Signature Key as hex; its binary
  // value, not the ASCII hex characters, is the HMAC key.
  // Sign the exact raw JSON body before parsing it.
  const signatureKey = Buffer.from(signatureKeyHex, "hex");
  const expected = createHmac("sha512", signatureKey).update(rawBody, "utf8").digest();
  const received = Buffer.from(match[1], "hex");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export function hasAuthorizeNetSignatureKey() {
  const mode = getAuthorizeNetMode();
  const prefix = mode === "sandbox" ? "AUTHORIZE_NET_SANDBOX" : "AUTHORIZE_NET_PRODUCTION";
  return Boolean(
    process.env[`${prefix}_SIGNATURE_KEY`]?.trim()
    || (mode === "sandbox" && process.env.AUTHORIZE_NET_SIGNATURE_KEY?.trim()),
  );
}
