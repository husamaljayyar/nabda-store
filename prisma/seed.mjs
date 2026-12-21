// AR: يملأ القاعدة من data/products.js (المصدر الوحيد للكتالوج التجريبي)، والأسعار فيه بالدولار.
// EN: Seed prices are read as USD amounts from data/products.js (the single demo-catalog source).
//     upsert = حدّث المنتج إن وُجد slug مطابق وإلا أنشئه، فيمكن تشغيل الأمر أكثر من مرة بأمان.
//     لا نمرّر id عمداً: لو فرضناه يدوياً لا يتقدم عدّاد الـ autoincrement وتتعارض المنتجات الجديدة لاحقاً.
// EN: Fills the database from data/products.js (the single source of the demo catalog), so data isn't duplicated.
//     upsert = update the product if a matching slug exists, otherwise create it, so the command is safe to run repeatedly.
//     We deliberately don't pass id: forcing it by hand doesn't advance the autoincrement counter and new products would collide later.
import "dotenv/config";
import { createPrismaClient } from "../server/prisma-client.js";
import { products } from "../data/products.js";

const db = createPrismaClient();

try {
  for (const { id, createdAt, ...p } of products) {
    const data = { ...p, createdAt: new Date(createdAt) };
    await db.product.upsert({ where: { slug: p.slug }, update: data, create: data });
  }
  console.log(`Seeded ${products.length} Nabda products / تمت تعبئة ${products.length} منتجاً`);
} finally {
  await db.$disconnect(); // AR: أغلق الاتصال وإلا لا ينتهي سكربت Node. EN: close the connection or the Node script never exits.
}
