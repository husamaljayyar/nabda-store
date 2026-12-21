// AR: تقرير قراءة فقط لترحيل صور Product المحلية إلى Blob مستقبلاً؛ لا يرفع ولا يحدّث أي سجل.
// EN: Read-only report for a future local-to-Blob migration; it never uploads files or updates database rows.
import { config as loadEnv } from "dotenv";
import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { createPrismaClient } from "../server/prisma-client.js";

loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

if (process.argv.includes("--execute")) {
  console.error("This planner is intentionally read-only. A separate approved migration executor will be added after the dry-run report is reviewed.");
  process.exit(1);
}

const root = process.cwd();
const publicRoot = path.resolve(root, "public");
const db = createPrismaClient();

try {
  const products = await db.product.findMany({
    orderBy: { id: "asc" },
    select: { id: true, slug: true, name: true, image: true },
  });

  const rows = [];
  const uniqueLocalFiles = new Map();

  for (const product of products) {
    if (!product.image.startsWith("/images/products/")) {
      rows.push({
        productId: product.id,
        slug: product.slug,
        product: product.name,
        oldPath: product.image,
        status: /^https:\/\/.+\.public\.blob\.vercel-storage\.com\/products\//i.test(product.image)
          ? "ALREADY_BLOB"
          : "NOT_A_LOCAL_PRODUCT_IMAGE",
      });
      continue;
    }

    const absolutePath = path.resolve(publicRoot, `.${product.image}`);
    if (!absolutePath.startsWith(`${publicRoot}${path.sep}`)) {
      rows.push({ productId: product.id, slug: product.slug, product: product.name, oldPath: product.image, status: "REJECTED_UNSAFE_PATH" });
      continue;
    }

    try {
      const fileInfo = await stat(absolutePath);
      if (!fileInfo.isFile()) throw new Error("Not a regular file.");
      const bytes = await readFile(absolutePath);
      const sha256 = createHash("sha256").update(bytes).digest("hex");
      const existing = uniqueLocalFiles.get(product.image) ?? { oldPath: product.image, absolutePath, sizeBytes: fileInfo.size, sha256, products: [] };
      existing.products.push({ id: product.id, slug: product.slug, name: product.name });
      uniqueLocalFiles.set(product.image, existing);
      rows.push({
        productId: product.id,
        slug: product.slug,
        product: product.name,
        oldPath: product.image,
        fileExists: true,
        sizeBytes: fileInfo.size,
        sha256,
        status: "READY_FOR_REVIEW",
      });
    } catch (error) {
      rows.push({
        productId: product.id,
        slug: product.slug,
        product: product.name,
        oldPath: product.image,
        status: "MISSING_OR_UNREADABLE_FILE",
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    mode: "DRY_RUN_ONLY",
    databaseProductCount: products.length,
    localProductReferences: rows.filter((row) => row.status === "READY_FOR_REVIEW" || row.status === "MISSING_OR_UNREADABLE_FILE" || row.status === "REJECTED_UNSAFE_PATH").length,
    uniqueLocalFiles: uniqueLocalFiles.size,
    alreadyBlob: rows.filter((row) => row.status === "ALREADY_BLOB").length,
    missingOrUnreadable: rows.filter((row) => row.status === "MISSING_OR_UNREADABLE_FILE").length,
    uniqueFiles: [...uniqueLocalFiles.values()].map(({ oldPath, sizeBytes, sha256, products: linkedProducts }) => ({ oldPath, sizeBytes, sha256, products: linkedProducts })),
    products: rows,
    note: "No files were uploaded and no database values were changed. Product names, prices, stock, descriptions and order records were not modified.",
  };

  const reportsDir = path.join(root, "reports");
  await mkdir(reportsDir, { recursive: true });
  const filename = `product-image-migration-dry-run-${new Date().toISOString().replaceAll(":", "-")}.json`;
  const reportPath = path.join(reportsDir, filename);
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log(JSON.stringify({
    mode: report.mode,
    databaseProductCount: report.databaseProductCount,
    localProductReferences: report.localProductReferences,
    uniqueLocalFiles: report.uniqueLocalFiles,
    alreadyBlob: report.alreadyBlob,
    missingOrUnreadable: report.missingOrUnreadable,
    reportPath,
  }, null, 2));
} finally {
  await db.$disconnect();
}
