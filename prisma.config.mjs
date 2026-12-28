// AR: إعداد Prisma 7. الاتصال هنا (للأوامر: migrate وstudio) وليس داخل schema.prisma.
//     DIRECT_URL هو الرابط المباشر المحلي/Production، وPRISMA_DATABASE_URL هو الرابط المباشر لقاعدة Vercel Preview.
//     DATABASE_URL يبقى احتياطياً للتطوير المحلي. نستخدم process.env كي لا يفشل postinstall عند غياب متغير اتصال.
// EN: DIRECT_URL is the local/Production direct URL; PRISMA_DATABASE_URL is the direct URL for Vercel Preview databases.
//     DATABASE_URL is a fallback for local development. process.env avoids breaking postinstall when no URL is configured.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: process.env.PRISMA_MIGRATIONS_PATH || "prisma/migrations" },
  datasource: { url: process.env.DIRECT_URL || process.env.PRISMA_DATABASE_URL || process.env.DATABASE_URL },
});
