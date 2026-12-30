// AR: قواعد معاينة Vercel تبدأ فارغة، بينما بعض الهجرات اللاحقة تتحقق من وجود كتالوج المنتجات.
//     لذلك نطبق هجرات البنية أولاً، نملأ الكتالوج من مصدره الوحيد، ثم نكمل هجرات الأسعار والصور.
// EN: Vercel Preview databases start empty, while later data migrations require the product catalog.
//     Apply schema migrations first, seed the canonical catalog, then apply the data-dependent migrations.
import { cp, copyFile, mkdtemp, readdir, rm } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const migrationsDir = join(root, "prisma", "migrations");
const firstCatalogMigration = "20261227110000_reference_low_stock_prices";
const databaseClientMigration = firstCatalogMigration;

function run(command, args, env = process.env) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(command, args, {
      cwd: root,
      env,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    child.once("error", rejectRun);
    child.once("close", (code) => {
      if (code === 0) resolveRun();
      else rejectRun(new Error(`Command failed: ${command} ${args.join(" ")} (exit ${code})`));
    });
  });
}

const runPrisma = (args, env = process.env) =>
  run(process.platform === "win32" ? "npx.cmd" : "npx", ["prisma", ...args], env);

function isMissingMigrationTable(error) {
  const message = String(error?.message ?? error);
  return /_prisma_migrations/i.test(message) && /(does not exist|not exist|TableDoesNotExist|42P01)/i.test(message);
}

async function findFailedCatalogMigration() {
  const { createPrismaClient } = await import("../server/prisma-client.js");
  const db = createPrismaClient();

  try {
    const rows = await db.$queryRaw`
      SELECT finished_at, rolled_back_at
      FROM "_prisma_migrations"
      WHERE migration_name = ${databaseClientMigration}
      ORDER BY started_at DESC
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) return false;
    return !row.finished_at && !row.rolled_back_at;
  } catch (error) {
    if (isMissingMigrationTable(error)) return false;
    throw error;
  } finally {
    await db.$disconnect();
  }
}

async function migratePreviewDatabase() {
  const failedMigration = await findFailedCatalogMigration();
  if (failedMigration) {
    // The earlier attempt stopped at the guard before it changed any product prices.
    // Resolve only this known failed migration so it can be retried after seeding.
    await runPrisma(["migrate", "resolve", "--rolled-back", databaseClientMigration]);
  }

  const stagingDir = await mkdtemp(join(tmpdir(), "nabda-preview-migrations-"));
  try {
    const directories = (await readdir(migrationsDir, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory() && entry.name.localeCompare(firstCatalogMigration) < 0)
      .sort((a, b) => a.name.localeCompare(b.name));

    if (directories.length === 0) {
      throw new Error("No schema migrations found before the catalog-dependent migration.");
    }

    for (const entry of directories) {
      await cp(join(migrationsDir, entry.name), join(stagingDir, entry.name), { recursive: true });
    }
    await copyFile(join(migrationsDir, "migration_lock.toml"), join(stagingDir, "migration_lock.toml"));

    // Apply only schema migrations; the catalog-dependent migrations wait until after the seed.
    await runPrisma(["migrate", "deploy"], {
      ...process.env,
      PRISMA_MIGRATIONS_PATH: resolve(stagingDir),
    });
  } finally {
    await rm(stagingDir, { recursive: true, force: true });
  }

  await run(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "db:seed"]);
  await runPrisma(["migrate", "deploy"]);
}

if (process.env.VERCEL_ENV === "preview") {
  await migratePreviewDatabase();
} else {
  // Keep the existing production and local migration path unchanged.
  await runPrisma(["migrate", "deploy"]);
}

// AR: تشغيل مزامنة الأسعار مرة واحدة فقط عندما يكون علم الإنتاج المحدد موجوداً.
// EN: Run the one-time production catalog price sync only when its exact production flag is present.
const productionPriceSyncFlag = "RUN_2026_12_30_CATALOG_PRICE_UPDATE_16";
if (
  process.env.VERCEL_ENV === "production" &&
  process.env.NABDA_PRICE_SYNC_ONCE === productionPriceSyncFlag
) {
  console.log("Running the explicitly enabled one-time production catalog price sync.");
  await run(process.execPath, [join(root, "scripts", "update-production-portfolio-prices.mjs")]);
}
