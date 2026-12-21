// AR: عنوان الموقع الأساسي، يُستعمل في sitemap وrobots والبيانات المنظمة. غيّره بمتغير NEXT_PUBLIC_SITE_URL عند النشر.
// EN: The site's base URL, used by the sitemap, robots and structured data. Set it with NEXT_PUBLIC_SITE_URL when you deploy.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
