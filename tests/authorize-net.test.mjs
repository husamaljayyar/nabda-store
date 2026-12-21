import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  AuthorizeNetError,
  buildHostedPaymentIFrameCommunicatorUrl,
  buildHostedPaymentReturnOptions,
  createHostedPaymentSession,
  getAppUrl,
  getAuthorizeNetMode,
  verifyAuthorizeNetWebhookSignature,
} from "../server/services/payments/authorize-net.js";
import { createPaymentReturnState, readPaymentReturnParams, readPaymentReturnState } from "../server/services/payments/return-state.js";

const ENV_KEYS = [
  "APP_URL",
  "NODE_ENV",
  "AUTHORIZE_NET_MODE",
  "AUTHORIZE_NET_PRODUCTION_ENABLED",
  "AUTHORIZE_NET_API_LOGIN_ID",
  "AUTHORIZE_NET_TRANSACTION_KEY",
  "AUTHORIZE_NET_SANDBOX_API_LOGIN_ID",
  "AUTHORIZE_NET_SANDBOX_TRANSACTION_KEY",
  "AUTHORIZE_NET_SANDBOX_SIGNATURE_KEY",
  "AUTHORIZE_NET_PRODUCTION_API_LOGIN_ID",
  "AUTHORIZE_NET_PRODUCTION_TRANSACTION_KEY",
  "AUTHORIZE_NET_DEBUG",
];

async function withEnv(values, callback) {
  const previous = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
  for (const key of ENV_KEYS) {
    if (Object.hasOwn(values, key)) process.env[key] = values[key];
    else delete process.env[key];
  }
  try {
    return await callback();
  } finally {
    for (const key of ENV_KEYS) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}


test("payment return state round-trips order identity in one query parameter", () => {
  const order = { ref: "NB-553473", token: "order-secret-token" };
  const state = createPaymentReturnState(order);
  assert.deepEqual(readPaymentReturnState(state), order);
  assert.deepEqual(readPaymentReturnParams(new URLSearchParams({ state })), order);
  assert.equal(readPaymentReturnState("not-valid-state!"), null);
  assert.equal(readPaymentReturnState(Buffer.from("{}", "utf8").toString("base64url")), null);
});

test("payment return parameter reader supports existing internal ref/key links", () => {
  assert.deepEqual(
    readPaymentReturnParams(new URLSearchParams({ ref: "NB-553473", key: "order-secret-token" })),
    { ref: "NB-553473", token: "order-secret-token" },
  );
});

test("getAppUrl rejects missing, scheme-less localhost, and malformed values", async () => {
  await withEnv({ NODE_ENV: "development" }, () => {
    assert.throws(() => getAppUrl(), /APP_URL is required/);
  });

  await withEnv({ APP_URL: "localhost:3000", NODE_ENV: "development" }, () => {
    assert.throws(() => getAppUrl(), /must begin with http:\/\/ or https:\/\//);
  });

  await withEnv({ APP_URL: "http://localhost:3000", NODE_ENV: "development" }, () => {
    assert.throws(() => getAppUrl(), /publicly reachable hostname/);
  });

  await withEnv({ APP_URL: "https://[broken", NODE_ENV: "development" }, () => {
    assert.throws(() => getAppUrl(), /valid absolute URL/);
  });
});

test("getAppUrl trims and validates explicit HTTP(S) origins", async () => {
  await withEnv({ APP_URL: "  http://shop.example/path  ", NODE_ENV: "development" }, () => {
    assert.equal(getAppUrl(), "http://shop.example");
  });
  await withEnv({ APP_URL: "https://shop.example", NODE_ENV: "production" }, () => {
    assert.equal(getAppUrl(), "https://shop.example");
  });
});

test("hosted payment return options contain absolute URLs for HTTP and HTTPS", async () => {
  const order = { ref: "order-123", token: "order-secret" };
  for (const appUrl of ["http://shop.example", "https://shop.example"]) {
    const options = buildHostedPaymentReturnOptions(order, appUrl);
    assert.deepEqual(Object.keys(options), ["showReceipt", "url", "urlText", "cancelUrl", "cancelUrlText"]);
    assert.equal(options.showReceipt, false);
    assert.equal(options.urlText, "Return to store");
    assert.equal(options.cancelUrlText, "Cancel");
    const returnUrl = new URL(options.url);
    const cancelUrl = new URL(options.cancelUrl);
    assert.equal(returnUrl.origin, appUrl);
    assert.equal(returnUrl.pathname, "/checkout/payment/return");
    assert.equal(cancelUrl.origin, appUrl);
    assert.equal(cancelUrl.pathname, "/api/payments/authorize-net/cancel");
    assert.equal(returnUrl.searchParams.size, 1);
    assert.equal(cancelUrl.searchParams.size, 1);
    const returnState = JSON.parse(Buffer.from(returnUrl.searchParams.get("state"), "base64url").toString("utf8"));
    const cancelState = JSON.parse(Buffer.from(cancelUrl.searchParams.get("state"), "base64url").toString("utf8"));
    assert.deepEqual(returnState, { ref: order.ref, token: order.token });
    assert.deepEqual(cancelState, { ref: order.ref, token: order.token });
    assert.ok(["http:", "https:"].includes(returnUrl.protocol));
    assert.ok(["http:", "https:"].includes(cancelUrl.protocol));
  }
});

test("hosted payment return options reject missing order data and invalid base URLs", () => {
  assert.throws(() => buildHostedPaymentReturnOptions({ ref: "order-123" }, "https://shop.example"), /reference and return token/);
  assert.throws(() => buildHostedPaymentReturnOptions({ ref: "order-123", token: "key" }, "/relative"), /valid absolute URL/);
  assert.throws(() => buildHostedPaymentReturnOptions({ ref: "order-123", token: "key" }, "ftp://shop.example"), /HTTP or HTTPS/);
});

test("iframe communicator URL is same-origin and requires HTTPS", () => {
  assert.equal(
    buildHostedPaymentIFrameCommunicatorUrl("https://shop.example"),
    "https://shop.example/authorize-net-iframe-communicator.html",
  );
  assert.throws(
    () => buildHostedPaymentIFrameCommunicatorUrl("http://shop.example"),
    /public HTTPS APP_URL/,
  );
});

test("hosted request serializes the expected settings and uses the server order total", async () => {
  const previousFetch = globalThis.fetch;
  const logs = [];
  const previousInfo = console.info;
  let requestUrl;
  let requestBody;
  await withEnv({
    APP_URL: "https://shop.example",
    NODE_ENV: "development",
    AUTHORIZE_NET_MODE: "sandbox",
    AUTHORIZE_NET_SANDBOX_API_LOGIN_ID: "sandbox-login-secret",
    AUTHORIZE_NET_SANDBOX_TRANSACTION_KEY: "sandbox-transaction-secret",
    AUTHORIZE_NET_DEBUG: "true",
  }, async () => {
    console.info = (...args) => logs.push(args);
    globalThis.fetch = async (url, options) => {
      requestUrl = url;
      requestBody = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({ messages: { resultCode: "Ok" }, token: "hosted-token" }),
      };
    };

    try {
      assert.equal(await createHostedPaymentSession({
        ref: "order-123",
        token: "order-secret",
        total: 865,
        email: "customer@example.test",
        firstName: "Test",
        lastName: "Customer",
        address: "1 Test Street",
        city: "Test City",
        postal: "12345",
        country: "US",
        phone: "5551234567",
      }), "hosted-token");
    } finally {
      globalThis.fetch = previousFetch;
      console.info = previousInfo;
    }
  });

  assert.equal(requestUrl, "https://apitest.authorize.net/xml/v1/request.api");
  const hostedRequest = requestBody.getHostedPaymentPageRequest;
  assert.deepEqual(hostedRequest.transactionRequest.amount, "865.00");
  assert.equal(hostedRequest.transactionRequest.transactionType, "authCaptureTransaction");
  assert.deepEqual(hostedRequest.hostedPaymentSettings.setting.map(({ settingName }) => settingName), [
    "hostedPaymentReturnOptions",
    "hostedPaymentPaymentOptions",
    "hostedPaymentButtonOptions",
    "hostedPaymentStyleOptions",
    "hostedPaymentIFrameCommunicatorUrl",
  ]);
  const returnSetting = hostedRequest.hostedPaymentSettings.setting[0];
  assert.equal(typeof returnSetting.settingValue, "string");
  const returnOptions = JSON.parse(returnSetting.settingValue);
  const expectedOptions = buildHostedPaymentReturnOptions({ ref: "order-123", token: "order-secret" }, "https://shop.example");
  assert.deepEqual(returnOptions, expectedOptions);
  assert.deepEqual(Object.keys(returnOptions), ["showReceipt", "url", "urlText", "cancelUrl", "cancelUrlText"]);
  assert.equal(returnOptions.showReceipt, false);
  assert.equal(returnOptions.urlText, "Return to store");
  assert.equal(returnOptions.cancelUrlText, "Cancel");
  assert.ok(["http:", "https:"].includes(new URL(returnOptions.url).protocol));
  assert.ok(["http:", "https:"].includes(new URL(returnOptions.cancelUrl).protocol));
  const styleSetting = hostedRequest.hostedPaymentSettings.setting.find(({ settingName }) => settingName === "hostedPaymentStyleOptions");
  assert.deepEqual(JSON.parse(styleSetting.settingValue), { bgColor: "#5e6647" });
  const communicatorSetting = hostedRequest.hostedPaymentSettings.setting.find(({ settingName }) => settingName === "hostedPaymentIFrameCommunicatorUrl");
  assert.deepEqual(JSON.parse(communicatorSetting.settingValue), {
    url: "https://shop.example/authorize-net-iframe-communicator.html",
  });
  assert.deepEqual(hostedRequest.transactionRequest.transactionSettings.setting, [
    { settingName: "duplicateWindow", settingValue: "120" },
  ]);
  const loggedText = JSON.stringify(logs);
  assert.doesNotMatch(loggedText, /sandbox-login-secret|sandbox-transaction-secret|order-secret/);
  assert.match(loggedText, /https:\/\/shop\.example\/checkout\/payment\/return/);
});

test("Authorize.Net webhook signatures are verified using the decoded signature key", async () => {
  const signatureKey = "a".repeat(128);
  const body = JSON.stringify({ eventType: "preflight", payload: { entityName: "probe" } });
  const signature = `sha512=${createHmac("sha512", Buffer.from(signatureKey, "hex")).update(body, "utf8").digest("hex")}`;

  await withEnv({ AUTHORIZE_NET_MODE: "sandbox", AUTHORIZE_NET_SANDBOX_SIGNATURE_KEY: signatureKey }, () => {
    assert.equal(verifyAuthorizeNetWebhookSignature(body, signature), true);
    assert.equal(verifyAuthorizeNetWebhookSignature(`${body} `, signature), false);
    assert.equal(verifyAuthorizeNetWebhookSignature(body, "sha512=" + "0".repeat(128)), false);
  });
});

test("Production remains routed to Sandbox until explicitly enabled", async () => {
  await withEnv({
    AUTHORIZE_NET_MODE: "production",
    AUTHORIZE_NET_PRODUCTION_ENABLED: "false",
  }, () => assert.equal(getAuthorizeNetMode(), "sandbox"));
  await withEnv({
    AUTHORIZE_NET_MODE: "production",
    AUTHORIZE_NET_PRODUCTION_ENABLED: "true",
  }, () => assert.equal(getAuthorizeNetMode(), "production"));
});
