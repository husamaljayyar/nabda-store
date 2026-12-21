# server/ — the backend layer

Everything here runs only on the server. Pages call these functions; browsers never receive this code.

| File | Role |
|---|---|
| `db.js` | The single Prisma client (`import { db } from "@/server/db"`). Guarded by `server-only`. |
| `prisma-client.js` | Builds the client with the right adapter (Neon or plain Postgres). Has **no** `server-only` guard on purpose, because the seed script (plain Node) imports it. |
| `queries/` | Read functions used by pages (`products.js`, `orders.js`, `auth.js`). |
| `services/` | Business logic for orders, account-owned shopping bags and product-image processing. |
| `actions/` | Server Actions (`"use server"`): the only server files a client component may import. They validate input and call a service. |
| `services/product-images.js` | Validates uploaded Blob metadata, decodes with Sharp, resizes and stores a WebP product image. |
| `actions/product-images.js` | Re-checks `products.manage` before asking the image service to process an uploaded file. |
| `actions/admin.js` | Grants/revokes the narrow product-management permission for eligible sales staff and records every change. |
| `queries/auth.js` | Reads the signed-in user from the HTTP-only session cookie. |
| `services/auth.js` | Password hashing, account creation, and database-backed session management. |
| `services/cart.js` | Reads and changes cart rows owned by a user; product prices and stock always come from Postgres. |
| `validators/` | Zod schemas that check input on the server. |

Rules
1. Every file except `prisma-client.js` and the `actions/` files starts with `import "server-only";` (actions start with `"use server"`).
2. A file marked `"use client"` may import from `server/actions/` only. Importing anything else from `server/` fails the build with a clear error.
3. Never trust the browser: prices, totals and stock are always read and computed on the server.
4. Pages get data by calling a function here, never by touching `db` directly.
5. Product-image upload tokens and image-processing actions must both enforce `products.manage`; never trust the upload button visibility.
6. A delegated product grant must not confer order management, product deletion or role-management permissions; retain an audit record for every grant and revocation.
