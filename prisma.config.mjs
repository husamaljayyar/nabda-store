// AR: إعداد Prisma 7. الاتصال هنا (للأوامر: migrate وstudio) وليس داخل schema.prisma.
//     نستعمل DIRECT_URL (الاتصال المباشر بـ Neon) لأن الهجرات لا تعمل عبر الـ pooler.
//     process.env بدل env() عمداً: env() يرمي خطأ إن غاب المتغير، وهذا يكسر postinstall قبل إنشاء .env.
// EN: Prisma 7 config. The connection lives here (for migrate and studio), not in schema.prisma.
//     We use DIRECT_URL (Neon's direct connection) because migrations don't work through the pooler.
//     process.env instead of env() on purpose: env() throws when missing, which would break postinstall before .env exists.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: { url: process.env.DIRECT_URL || process.env.PRISMA_DATABASE_URL || process.env.DATABASE_URL },
});
