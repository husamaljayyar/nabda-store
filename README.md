# Nabda Store — Developer Guide / دليل المطور

> A full-stack portfolio e-commerce storefront for watches and fragrances. Built with Next.js App Router, React 19, Tailwind CSS, Prisma 7 and PostgreSQL (Neon).
>
> متجر إلكتروني متكامل للساعات والعطور، مبني باستخدام Next.js App Router وReact 19 وTailwind CSS وPrisma 7 وقاعدة PostgreSQL على Neon.

---

## 1. Project status / حالة المشروع

### Implemented / المنفذ

- Responsive storefront, catalog, product pages, collections, cart, checkout, account, journal, contact, about and help pages.
- قاعدة بيانات للمستخدمين والمنتجات والسلة والطلبات والجلسات.
- Password hashing with Node.js `scrypt` and HTTP-only session cookies.
- USD pricing stored in PostgreSQL as `DECIMAL(12,2)`. Portfolio catalog prices are illustrative: fragrances are currently around $35–$89 and watches around $129–$399. Confirm real costs and margins before accepting live sales.
- Server-calculated cart totals, stock checks and order snapshots.
- Cash on delivery and Authorize.Net Accept Hosted card checkout. Sandbox is the default; Production remains disabled until Sandbox testing is complete.
- Admin dashboard with product CRUD, order operations, customer accounts and role-based staff access.
- Product-image uploads through Vercel Blob with server-side Sharp validation, resizing and automatic WebP conversion.
- Server-side job-based RBAC for store owner, store manager, sales manager, sales associate, catalog/inventory manager, customer service and customer roles.
- One-time password-reset links: SHA-256 token hashes, 30-minute expiry, one-use validation and session revocation.
- واجهات الإدارة، إدارة المنتجات والطلبات والعملاء، ونظام استعادة كلمة المرور بالبريد.

### Still required before accepting real customers / ما يلزم قبل استقبال عملاء حقيقيين

- Configure a verified email sender domain and Resend API key; test password-reset email delivery end-to-end.
- Configure and verify Authorize.Net Sandbox, including approval, decline, held, duplicate-submission and webhook cases, before enabling Production with its separate credentials.
- Add and verify the real store's legal policies, shipping destinations, tax rules, returns/refunds process, inventory and customer-service contacts.
- Finish the production security review: admin MFA, rate limiting, monitoring, backups, restore drills, error tracking and dependency audit.
- Replace demo product descriptions, imagery, prices and sample contact details with the actual client's approved store data.
- The contact and newsletter forms are currently presentation-only; connect them to a mail/CRM service before a public commercial launch.

**This is a functional portfolio implementation, not proof of commercial operation or a completed client handoff.** A real launch still depends on the owner's merchant approval, email domain, shipping and legal configuration, production testing and credentials.

---

## 2. Requirements / المتطلبات

- Node.js `22.12` or newer.
- PostgreSQL database. The project is configured for Neon.
- npm.

## 3. Environment files / ملفات البيئة

The project intentionally separates database CLI settings from local application secrets:

| File | Purpose |
|---|---|
| `.env` | `DATABASE_URL` (pooled) and `DIRECT_URL` (direct), used by Prisma CLI. |
| `.env.local` | Local secrets and runtime settings: payment keys, mail provider, app URL, admin email and cron secret. |
| `.env.example` | Safe template containing variable names only. It contains no real keys. |

Next.js loads `.env.local` with priority. Prisma 7 reads `DIRECT_URL` from `prisma.config.mjs`; the Prisma config uses `dotenv/config` so `.env` is loaded for CLI commands.

### Setup

1. Copy `.env.example` to `.env` and set the Neon `DATABASE_URL` (pooled endpoint) and `DIRECT_URL` (direct endpoint).
2. Create `.env.local` and copy the runtime variables from `.env.example` into it. Fill only the values that apply to your environment.
3. Never commit `.env`, `.env.local`, real API keys, tokens or database URLs.
4. In Vercel, configure the same variables under **Project → Settings → Environment Variables**, then redeploy.

### Required runtime variables

```env
AUTHORIZE_NET_MODE=sandbox
AUTHORIZE_NET_SANDBOX_API_LOGIN_ID=
AUTHORIZE_NET_SANDBOX_TRANSACTION_KEY=
AUTHORIZE_NET_SANDBOX_SIGNATURE_KEY=
AUTHORIZE_NET_PRODUCTION_ENABLED=false
AUTHORIZE_NET_PRODUCTION_API_LOGIN_ID=
AUTHORIZE_NET_PRODUCTION_TRANSACTION_KEY=
AUTHORIZE_NET_PRODUCTION_SIGNATURE_KEY=
APP_URL=https://your-real-domain.com
CRON_SECRET=
BLOB_READ_WRITE_TOKEN=
PRODUCT_IMAGE_BLOB_HOSTNAME=your-store-id.public.blob.vercel-storage.com
RESEND_API_KEY=
MAIL_FROM="Nabda Store <no-reply@your-verified-domain.com>"
DEMO_MODE=true
STORE_OWNER_EMAIL=owner@nabda.test
```

- `BLOB_READ_WRITE_TOKEN` is created automatically when you connect a **public Vercel Blob store** to the Vercel project. For local development, pull it into `.env.local` with `vercel env pull`.
- `APP_URL` is the base URL for absolute links, payment returns and webhooks. Authorize.Net requires a publicly reachable hostname for Hosted Payment return/cancel URLs; use a public HTTPS tunnel for local card-payment tests.
- `CRON_SECRET` is a random server-only value used to protect the reservation-expiry endpoint. Generate it with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `RESEND_API_KEY` and `MAIL_FROM` are required for production password-reset emails. Verify the sender domain in Resend first.
- `DEMO_MODE=true` allows reserved `@nabda.test` demo accounts. Set it to `false` when handing the store to a real client.
- `STORE_OWNER_EMAIL` is a one-time bootstrap address. Register that account first; for the portfolio demo use `owner@nabda.test`, then remove the variable after promotion.
- The `.test` domain is reserved and cannot receive email. Use real email addresses for accounts that need password recovery.

## 4. Install and run / التثبيت والتشغيل

```bash
npm install
# The upload feature uses the Vercel Blob SDK and Sharp (already declared in package.json).
# npm install refreshes package-lock.json for this source archive; do this once before committing or deploying the updated dependencies.
npm run db:deploy
npx prisma generate
npm run dev
```

Open `http://localhost:3000`.

### Updating an existing database / تحديث قاعدة بيانات موجودة

This source archive includes the role and permission migrations below:

- `20261216113000_restructure_store_roles` replaces the old generic staff roles with store owner, store manager, sales manager, sales associate, catalog/inventory manager, and customer service. Existing user roles and role-audit history are mapped to the new names.
- `20261216120000_product_access_delegation` adds the independent catalog-editing grant for sales managers/associates and its audit table.

Apply all pending migrations and regenerate the Prisma client from the current schema:

```bash
npm run db:deploy
npx prisma generate
```

Back up the database or create a Neon restore point before applying migrations. Do not run `npm run db:reset` on a database containing data you need. It drops and recreates the schema.

## 5. USD pricing / الأسعار بالدولار

- PostgreSQL stores `Product.price`, `OrderItem.price`, `Order.subtotal`, `Order.shipping` and `Order.total` as `DECIMAL(12,2)` in USD.
- Forms and product data use USD amounts such as `89.00`, not integer cents such as `8900`.
- `formatPrice()` accepts USD and displays two decimal places.
- `cartTotals()` uses integer cents only temporarily for exact arithmetic, then returns dollar amounts. It does **not** store cents in the database.
- The migration converts the existing cents-based history and products, so old orders remain readable in dollars.
- Admin product validation enforces the current portfolio ranges: fragrances $15–$500 and watches $50–$5,000. These are guardrails for the demo catalog, not universal market pricing.
- To update only the seeded portfolio product prices in an existing database without changing stock or descriptions, run `npm run db:update-portfolio-prices -- --apply`. Do not use it for a real merchant catalog.

## 6. Admin dashboard and permissions / لوحة التحكم والصلاحيات

Admin pages are under `/admin`:

- **Overview** — revenue, orders, customer count and low-stock items.
- **Products** — create, edit, update stock and delete products that have no order history. Choose an image in the product form; the browser uploads it directly to Vercel Blob and the server validates, resizes and converts it to WebP (up to 1200 × 1600 px). Existing local product-image paths continue to work. Products referenced by orders cannot be deleted; set stock to zero instead.
- **Orders** — view delivery/payment details, record cash collection for COD orders, mark paid orders as shipped, and cancel eligible pending orders with stock restoration.
- **Accounts & permissions** — view accounts; only the store owner assigns primary roles, while the store manager or owner can grant/revoke catalog editing for sales managers and sales associates.
- **Role audit** — owner-only history of role changes and product-access grants/revocations.

### Product image storage / تخزين صور المنتجات

1. In Vercel, open **Project → Storage → Create Database → Blob** and create a **Public** store connected to this project.
2. Confirm that `BLOB_READ_WRITE_TOKEN` is present in the Vercel environment variables. Locally, run `vercel env pull .env.local` or add the token to `.env.local`.
3. Inventory managers, store managers, and sales managers or associates explicitly granted `products.manage` can upload images. Upload tokens are issued only after a server-side permission check; the image-processing action checks the permission again.
4. Accepted inputs: still-image formats supported by Sharp (including JPEG, PNG, WebP, AVIF, HEIC, TIFF and SVG). Animated GIF, APNG, animated WebP/AVIF, SVG animation, and multi-frame images are rejected in the browser and verified again on the server. Each source file is capped at 20 MB and 50 megapixels. The server corrects EXIF orientation, resizes to fit within 1200 × 1600 px, converts to WebP and stores only the optimized result as the product image.
5. The original is uploaded directly from the browser to Blob, so it does not pass through a Vercel Function request body (which has a 4.5 MB limit). The temporary source object is deleted after processing.
6. Set `PRODUCT_IMAGE_BLOB_HOSTNAME` to the exact hostname of the connected public Blob store. The image lifecycle cleanup refuses to delete files if this exact host is missing or does not match.
7. The lifecycle registry migration and safe cleanup/backfill commands are documented in [docs/PRODUCT_IMAGE_LIFECYCLE_AR.md](docs/PRODUCT_IMAGE_LIFECYCLE_AR.md). Review its migration and database-backup instructions before deploying this version.

### Role-based access control (RBAC)

The platform uses seven job-oriented roles: `STORE_OWNER`, `ADMIN` (Store Manager), `SALES_MANAGER`, `SALES_STAFF`, `INVENTORY_MANAGER` (Catalog & inventory manager), `CUSTOMER_SERVICE`, and `CUSTOMER`. Every page and Server Action enforces a named permission on the server. The UI only hides unavailable links; it is not the security boundary. Only the store owner can assign primary staff roles. `ADMIN` and `STORE_OWNER` can delegate product access to sales managers or sales associates; grants and revocations are recorded in `ProductAccessAuditLog`, while primary role changes are recorded in `RoleAuditLog`. A partial unique database index ensures there is only one store owner. See [docs/RBAC_AR.md](docs/RBAC_AR.md) for the full Arabic matrix and setup instructions.

### Create the first store owner

1. Register the demo owner account through `/account` using `owner@nabda.test` while `DEMO_MODE=true`.
2. Temporarily set `STORE_OWNER_EMAIL=owner@nabda.test` in `.env.local`.
3. Run `npm run owner:promote`.
4. Remove `STORE_OWNER_EMAIL` after success, then sign out and sign in again.
5. Register the remaining demo identities from `docs/DEMO_ACCOUNTS_AR.md`; the owner assigns each role from `/admin/customers`.

The command promotes an existing account only and refuses to create a second owner. The owner then assigns staff roles from `/admin/customers`. An administrator can grant product-management access to a `SALES_MANAGER` or `SALES_STAFF` account in the same area without changing that employee's order permissions. For demo addresses and buyer handover, see [docs/DEMO_ACCOUNTS_AR.md](docs/DEMO_ACCOUNTS_AR.md).


## Account experience / تجربة الحسابات

- Public registration accepts only `name`, `email`, and `password`; the full name is the dashboard display name, the email is the login ID (there is no separate username field), and the server explicitly creates every new account with role `CUSTOMER`. A role field sent by a browser is ignored. Demo mode does not require email verification; add a verified-email flow before a high-risk commercial launch if the buyer requires it.
- Signed-in users can review their own recent orders, open the full `/account/orders` history, and change their password after confirming the current password.
- Changing a password revokes all the user's other sessions while keeping the current session active. A password reset revokes every active session.
- New and reset passwords require at least 12 characters. Existing passwords remain valid for sign-in until the user changes them. Email verification is not currently enforced, so the portfolio demo should be labelled as a demo until the production email-verification policy is configured.
- Demo identities are listed in `docs/DEMO_ACCOUNTS_AR.md`. `.test` addresses are for demonstration only and cannot receive messages.

## 7. Password reset by email / استعادة كلمة المرور بالبريد

The account page provides **Forgot your password?** and links to `/account/forgot-password`.

Security behaviour:

- The response is generic whether or not the email exists (reduces account enumeration).
- A cryptographically random 256-bit token is emailed; only its SHA-256 hash is stored in PostgreSQL.
- Reset tokens expire after 30 minutes, are single-use and repeat requests are throttled per account.
- A successful reset changes the password and revokes every existing session for that user.
- In local development only, when Resend is not configured, the reset URL is printed to the server terminal. This fallback is not enabled in production.

Demo email addresses ending in `@nabda.test` are reserved and cannot receive messages. During local development, password-reset links for existing demo accounts are printed in the server terminal. Production/demo deployments should use real mailbox addresses for recoverable accounts.

Production email setup:

```env
RESEND_API_KEY=re_...
MAIL_FROM="Nabda Store <no-reply@your-verified-domain.com>"
APP_URL=https://your-real-domain.com
```

Verify the sender domain in Resend and use an address from that verified domain. Test receipt, expiry, single use and the session logout behaviour before launch.

## 8. Authorize.Net integration status / حالة تكامل الدفع

Card payments use Accept Hosted. Sandbox is the default, and Production requests route to Sandbox unless the explicit production flag is enabled. Keep production disabled until the documented Sandbox scenarios pass and separate production credentials are configured.

## 9. Useful scripts / أوامر مفيدة

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm test` | Run built-in tests for USD formatting, cart totals, catalog price bounds and payment flows |
| `npm run start` | Start production build |
| `npm run db:deploy` | Apply checked-in migrations |
| `npm run db:migrate -- --name name` | Create a new migration during schema development |
| `npm run db:seed` | Seed/update the demo catalog (resets demo product fields and stock; use only intentionally) |
| `npm run db:update-portfolio-prices -- --apply` | Update only the 12 demo product prices; preserves stock and product details; disabled in production |
| `npm run db:studio` | Open Prisma Studio |
| `npm run payments:check-credentials` | Verify Sandbox credentials without creating a transaction |
| `npm run payments:webhook:register` | Create or update the Sandbox webhook endpoint |
| `npm run owner:promote` | Promote the one existing account in `STORE_OWNER_EMAIL` to `STORE_OWNER` |
| `npm run owner:transfer` | Transfer ownership to an existing buyer account after explicit confirmation and disabling demo mode |

## 10. Main structure / بنية المشروع

```text
app/          Next.js routes, storefront, admin pages and API/webhook routes
components/   React UI components, including admin and account forms
server/       server-only queries, services, validators and Server Actions
lib/          shared formatting and USD/cart calculation helpers
data/         demo catalog, site content and navigation
prisma/       schema, migrations and seed script
scripts/      credential checks, webhook setup, admin promotion and safe portfolio-price update
docs/         setup, Arabic delivery checklist, security and learning guides
tests/        built-in Node tests for pricing, cart totals, payment selection and keyboard shortcut guards
```

### Code conventions / أسلوب الكود

- New security-sensitive code lives under `server/` and imports `server-only` where appropriate.
- Server Actions validate inputs on the server; UI validation is only a convenience.
- Client Components do not import Prisma clients, database URLs or secret keys.
- New critical modules include paired Arabic and English comments (`AR` / `EN`) to explain both intent and implementation.
- Prices are calculated from database values on the server; browser-supplied totals are never trusted.

## 11. Arabic setup and learning guides / أدلة عربية

- `docs/FINAL_SETUP_AR.md` — migration, first-admin, Resend and cash-on-delivery checkout setup.
- `docs/ADMIN_AND_ACCOUNT_SECURITY_AR.md` — admin roles and password reset security.
- `docs/LEARNING.md` — React/Next hooks actually used, their Arabic pronunciation, and hooks not used yet.

## 12. Before handoff / قائمة ما قبل التسليم

- [ ] Add the client's real store content, products, stock, legal details and images.
- [ ] Configure production Neon environment variables and apply migrations.
- [ ] Create a verified Resend sender and test password-reset emails.
- [ ] Create and verify the admin account; use a unique strong password and MFA where available.
- [ ] Run a cash-on-delivery test order.
- [ ] Keep Authorize.Net in Sandbox until approval, decline, held, duplicate-submission and webhook tests pass.
- [ ] Apply the Authorize.Net checkout migration with `npx prisma migrate deploy` before deploying this change.
- [ ] Run `npm run build` and resolve all warnings/errors.
- [ ] Review `npm audit`; update dependencies without blindly running `npm audit fix --force`.
- [ ] Configure backups, monitoring, log retention, rate limits and incident recovery.
- [ ] Obtain merchant Live approval and Live credentials before collecting real payments.


## Visual polish (December 15, 2026)

- The Hero watch animation is preserved. Do not replace `components/home/Hero.jsx` or `public/animations/hero-watch.svg` when changing the storefront photography.
- Four unbranded/neutral Pexels photos are mapped in `data/images.js` for Citrus Veil, Heritage Automatic, the gift banner, and the fragrance journal. Source pages and direct links are documented in `IMAGE_LINKS.md`.
- The Account destination now has a visible label at desktop widths, while retaining its accessible name at mobile widths.
- The trust strip appears closer to shopping content, and product cards use product-specific image positioning and descriptive alt text.
- Pexels is already allowlisted in `next.config.mjs`; no new image host configuration is needed.

The product photographs are portfolio imagery only. A real seller must replace them with photographs of the exact products supplied and validate product specifications, warranty and return claims.


## Visual polish and product photography / اللمسات البصرية والصور

- The account action in the header is intentionally icon-only and accessible; its accessible name is provided with `aria-label`.
- Product cards include a quick-add control and keep product details as separate semantic links.
- Product images are read from PostgreSQL (`Product.image`), not only from `data/images.js`. To sync the two demo image updates to the portfolio database, set `DEMO_MODE=true`, preview with `npm run db:sync-portfolio-images`, then explicitly apply with `npm run db:sync-portfolio-images -- --apply`.
- The sync script updates only the `image` field of `citrus-veil` and `heritage-automatic`; it does not change prices, stock, descriptions or orders.
- The animated Hero watch files are intentionally preserved.

## الصور التجريبية / Demo image sources

- Citrus Veil: https://www.pexels.com/photo/close-up-shot-of-a-perfume-bottle-on-the-sand-8361544/
- Heritage Automatic: https://www.pexels.com/photo/close-up-of-wristwatch-25482574/
- Gift banner: https://www.pexels.com/photo/presents-on-a-beige-background-5485173/
- Journal fragrance: https://www.pexels.com/photo/a-close-up-shot-of-a-person-holding-a-bottle-of-perfume-6801188/
## Product image lifecycle

The current image lifecycle registry, safe Blob cleanup workflow, and read-only local-image migration report are documented in [docs/PRODUCT_IMAGE_LIFECYCLE_AR.md](docs/PRODUCT_IMAGE_LIFECYCLE_AR.md). Apply the accompanying Prisma migration before running the updated upload flow.

