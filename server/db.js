// AR: نقطة الدخول الوحيدة للقاعدة داخل التطبيق: كل الملفات تستورد { db } من هنا.
// EN: The app's single entry point to the database: every file imports { db } from here.
//
// AR: "server-only" حزمة صغيرة من React/Next: إن استورد أي Client Component هذا الملف (ولو بالخطأ)
//     يفشل البناء بخطأ واضح، فلا يصل رمز القاعدة ولا كلمة سرها إلى المتصفح أبداً.
// EN: "server-only" is a tiny package: if any Client Component imports this file (even by mistake) the build
//     fails with a clear error, so database code and credentials can never reach the browser.
import "server-only";
import { createPrismaClient } from "@/server/prisma-client";

// AR: في وضع التطوير يعيد Next تحميل الملفات عند كل تعديل (Hot Reload) فيُنشأ PrismaClient جديد بكل مرة
//     ويفتح اتصالات جديدة حتى تمتلئ القاعدة. نخزّنه في globalThis (كائن عام يبقى بين إعادات التحميل) ليبقى نسخة واحدة.
// EN: In dev, Next re-evaluates modules on every edit (Hot Reload), so a new PrismaClient would open new
//     connections each time until the database runs out. We keep it on globalThis (a global object that
//     survives reloads) so there is only ever one instance.
const globalForPrisma = globalThis;

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
