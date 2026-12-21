import { getProductSlugs } from "@/server/queries/products";
import { helpPages } from "@/data/pages";
import { articles } from "@/data/journal";
import { siteUrl } from "@/lib/site";

// AR: Next يحوّل هذا الملف إلى /sitemap.xml تلقائياً، فتجد محركات البحث كل صفحات المنتجات.
// EN: Next turns this file into /sitemap.xml automatically, so search engines find every product page.
export default async function sitemap() {
  const slugs = await getProductSlugs();
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/shop`, changeFrequency: "weekly", priority: 0.8 },
    ...["/about", "/contact", "/collections", "/journal", ...Object.keys(helpPages).map((k) => `/help/${k}`)].map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "yearly", priority: 0.4 })),
    ...articles.map((article) => ({ url: `${siteUrl}/journal/${article.slug}`, changeFrequency: "monthly", priority: 0.5 })),
    ...slugs.map((slug) => ({ url: `${siteUrl}/products/${slug}`, changeFrequency: "monthly", priority: 0.6 })),
  ];
}
