# Authorize.Net Sandbox payments in Nabda Store

> Card checkout uses Authorize.Net Accept Hosted. Sandbox is the default; Production remains disabled until Sandbox tests pass.

This integration uses Authorize.Net **Accept Hosted**. The browser is sent to Authorize.Net's hosted card form; card numbers and CVV never pass through the Nabda Store app.

## 1. Sandbox credentials

1. Sign in to the Sandbox Merchant Interface: <https://sandbox.authorize.net/>.
2. Open **Account → Settings → API Credentials & Keys**.
3. Copy the API Login ID.
4. Generate a **New Transaction Key** and complete the PIN verification.
5. Generate a **New Signature Key**. The webhook endpoint needs this separate key. The dashboard displays it as 128 hexadecimal characters; save the complete value. The app converts it to binary bytes before HMAC verification, as Authorize.Net requires.

Keep all keys server-side. Do not prefix them with `NEXT_PUBLIC_`, commit them, or paste them into chat. Accept Hosted does not need a Public Client Key; the three server-side values above are sufficient for this flow.

## 2. Environment variables

Keep your existing Neon `DATABASE_URL` and `DIRECT_URL`. Add the payment values below to `.env.local` (or your existing ignored `.env` file):

```dotenv
AUTHORIZE_NET_MODE=sandbox
AUTHORIZE_NET_MODE=sandbox
AUTHORIZE_NET_SANDBOX_API_LOGIN_ID=your_sandbox_api_login_id
AUTHORIZE_NET_SANDBOX_TRANSACTION_KEY=your_sandbox_transaction_key
AUTHORIZE_NET_SANDBOX_SIGNATURE_KEY=your_sandbox_signature_key
AUTHORIZE_NET_PRODUCTION_ENABLED=false
APP_URL=https://your-public-https-domain.example
CRON_SECRET=generate-a-long-random-secret  # e.g. openssl rand -hex 32
```

Authorize.Net requires a publicly reachable hostname for Hosted Payment return/cancel URLs. Use a public HTTPS tunnel in `APP_URL` for local tests; `localhost` is rejected by the gateway.

Before changing the database, verify the API Login ID and Transaction Key without creating a payment:

```bash
npm run payments:check-credentials
```

This sends Authorize.Net's `authenticateTestRequest` and does not create a transaction.

## 3. Apply the database migration

```bash
npm install
npx prisma migrate deploy
npx prisma generate
```

Existing orders are migrated as Cash on Delivery with `paymentStatus=NOT_REQUIRED`. The schema adds payment method/status, provider, transaction ID, expiry, and inventory reservation fields.

## 4. Register the Sandbox webhook

After the app is reachable through HTTPS and the environment variables are loaded, run:

```bash
npm run payments:webhook:register
```

The script creates or updates the webhook at `/api/webhooks/authorize-net` for the Authorize.Net Sandbox payment and fraud-review events. It uses the official Sandbox Webhooks REST endpoint and Basic authentication with the API Login ID and Transaction Key.

The endpoint validates `X-ANET-Signature` against the raw request body using HMAC-SHA512, then calls `getTransactionDetails` and checks the invoice number and amount before marking an order paid. A browser redirect or return URL is not treated as proof of payment.

## 5. Run the app and test checkout

```bash
npm run dev
```

Sign in, add products to the cart, go to Checkout, and select **Credit / debit card**. The server calculates the total from database prices, creates a pending order, reserves stock, and requests an Accept Hosted form token. Card numbers and CVV are entered only on Authorize.Net and are never received or logged by the store. The shopping bag remains unchanged while payment is pending; after the webhook verifies success, only cart lines that still match the purchased quantities are removed. Hosted form tokens expire after 15 minutes. Duplicate checkout submissions reuse the same order and token.

Sandbox test cards (use an expiry date in the future and any 3-digit CVV; use 4 digits for American Express):

| Brand | Test number |
|---|---|
| Visa | `4111111111111111` |
| Mastercard | `5424000000000015` |
| American Express | `370000000000002` |
| Discover | `6011000000000012` |

To simulate a general decline, use ZIP/postal code `46282` on the hosted payment form. Authorize.Net's official testing guide lists this as a general bank decline trigger.

A successful hosted form transaction is not reflected as paid until a valid webhook is received and the server verifies the transaction details. The return page explicitly shows a pending state while webhook confirmation is outstanding.

Keep the Sandbox account in its normal transaction-processing mode. Do not enable a separate `Test Mode` switch that suppresses normal transaction records; this flow needs the transaction ID returned by the Sandbox gateway so the webhook handler can verify the order.

## 6. Expire abandoned card reservations

Card checkout reserves inventory for 20 minutes. Canceled sessions release the reservation immediately; the shopping bag remains intact because it is not cleared before successful payment. For abandoned sessions, call the cleanup endpoint on a schedule (e.g. every 5 minutes) using:

```bash
curl -X POST "$APP_URL/api/cron/expire-payments" \
  -H "Authorization: Bearer $CRON_SECRET"
```

The endpoint is disabled until `CRON_SECRET` is configured. It accepts both GET and POST so it can be called by a scheduler or manually. The same cleanup also runs at the start of a new order.

## 7. Switching providers later

The provider-specific API and webhook logic lives under `server/services/payments/` and `app/api/webhooks/authorize-net/`. The order and inventory logic remains in the store backend. To use another provider later, add another provider adapter and webhook route, then route the checkout action through that adapter; do not expose another provider's secret keys to React.

## Important Sandbox limitations

- Sandbox simulates the gateway and card network responses; it does not move real money.
- Sandbox credentials are separate from production credentials.
- Keep `AUTHORIZE_NET_PRODUCTION_ENABLED=false` and `AUTHORIZE_NET_MODE=sandbox` until approved, declined, held, duplicate-submission and webhook Sandbox tests pass.
- Production uses separate credentials and requires merchant approval; only then should its feature flag be enabled.
