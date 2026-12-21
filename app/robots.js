import { siteUrl } from "@/lib/site";

export default function robots() {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/cart", "/checkout", "/account", "/admin"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
