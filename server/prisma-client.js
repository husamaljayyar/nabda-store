// AR: يصنع PrismaClient بالمحوّل (adapter) المناسب. في ملف منفصل بلا alias وبلا "server-only"
//     حتى يستورده سكربت الـ seed (Node عادي) وserver/db.js (Next) معاً.
// EN: Builds a PrismaClient with the right adapter. Kept in its own file with no alias and no "server-only"
//     so both the seed script (plain Node) and server/db.js (Next) can import it.
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";

export function createPrismaClient() {
  // Preview deploys use the pooled Neon integration variable; production keeps its explicit DATABASE_URL.
  const connectionString = process.env.DATABASE_URL || process.env.DATABASE_URL_POOLED;
  if (!connectionString) throw new Error("DATABASE_URL is missing. Copy .env.example to .env and fill it in.");

  // AR: Neon يستعمل محوّله الخاص (اتصال عبر WebSocket مناسب للـ serverless)، وأي Postgres آخر (محلي مثلاً) يستعمل pg العادي.
  // EN: Neon uses its own adapter (WebSocket connection suited to serverless); any other Postgres (e.g. local) uses plain pg.
  const adapter = connectionString.includes("neon.tech")
    ? new PrismaNeon({ connectionString })
    : new PrismaPg({ connectionString });

  return new PrismaClient({ adapter });
}
