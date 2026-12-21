Nabda Store — Authorize.Net embedded payment update

This update keeps the existing Authorize.Net Accept Hosted integration and
places its hosted card form inside the Nabda checkout page using the official
embedded iframe flow. It does not create or store card-number/CVV inputs.

Files included:
- server/services/payments/authorize-net.js
- app/(store)/checkout/pay/page.jsx
- components/checkout/HostedPaymentFrame.jsx (new)
- public/authorize-net-iframe-communicator.html (new)
- tests/authorize-net.test.mjs

Apply by merging these paths into the project root. Do not delete the rest of
an existing public/ directory; copy only the new communicator HTML file into it.
Keep .env, .env.local, node_modules, .next, and existing public assets unchanged.

Important environment requirement:
APP_URL must be a public HTTPS origin, and the browser must open the store using
that exact same origin. For local development, point your HTTPS tunnel to the
Next.js development server, set APP_URL to that tunnel URL, restart the server,
and open the store through the tunnel URL — not http://localhost:3000.
The communicator must be hosted on the same origin as the page embedding the
Authorize.Net iframe.

Payment status remains server-verified. The iframe message only returns the
customer to Nabda; it does not mark an order as paid. The existing signed
Authorize.Net webhook remains responsible for applying the transaction result.

Run:
  npm test
  npm run build

The focused payment test group passed in the preparation environment. A live
Sandbox card transaction still needs to be completed using the merchant's
own Sandbox credentials and public HTTPS tunnel.
