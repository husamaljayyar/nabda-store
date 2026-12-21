// AR: قواعد التحقق المركزية لنماذج الإدارة؛ لا نعتمد على قيود HTML وحدها.
// EN: Central validation for admin forms; browser-only HTML constraints are never trusted.
import { z } from "zod";
import { PRODUCT_PRICE_RANGES } from "@/lib/product-pricing";
import { isValidProductImageUrl } from "@/lib/product-image-config";

const attributesText = z.string().trim().min(2, "Enter product specifications as JSON.").max(5000);

export const productSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(80),
  description: z.string().trim().min(10).max(2000),
  kind: z.enum(["WATCH", "PERFUME"]),
  price: z.string().trim().regex(/^\d{1,8}(?:\.\d{1,2})?$/, "Enter a USD price with up to two decimal places.").transform(Number).refine((value) => Number.isFinite(value) && value > 0, "Price must be greater than zero."),
  stock: z.string().trim().regex(/^\d{1,6}$/, "Stock must be a whole number.").transform(Number),
  tag: z.string().trim().transform((value) => value || null).pipe(z.enum(["NEW", "LIMITED"]).nullable()),
  // AR: نقبل الأصول المحلية القديمة أو رابط WebP ناتجاً من مسار الرفع المعتمد فقط.
  // EN: Accept existing local assets or a final WebP URL produced by the authorized upload flow only.
  image: z.string().trim().min(1).max(2048).refine(isValidProductImageUrl, "Upload a product image using the image uploader."),
  attributes: attributesText,
}).superRefine((value, ctx) => {
  let attributes;
  try {
    attributes = JSON.parse(value.attributes);
  } catch {
    ctx.addIssue({ code: "custom", path: ["attributes"], message: "Specifications must be valid JSON." });
    return;
  }

  if (!attributes || typeof attributes !== "object" || Array.isArray(attributes)) {
    ctx.addIssue({ code: "custom", path: ["attributes"], message: "Specifications must be a JSON object." });
    return;
  }

  const priceRange = PRODUCT_PRICE_RANGES[value.kind];
  if (value.price < priceRange.min || value.price > priceRange.max) {
    ctx.addIssue({
      code: "custom",
      path: ["price"],
      message: value.kind === "PERFUME"
        ? `For this catalog, fragrance prices must be between $${priceRange.min} and $${priceRange.max}.`
        : `For this catalog, watch prices must be between $${priceRange.min} and $${priceRange.max}.`,
    });
  }

  if (value.kind === "WATCH") {
    if (!Number.isFinite(Number(attributes.caseMm)) || Number(attributes.caseMm) <= 0) {
      ctx.addIssue({ code: "custom", path: ["attributes"], message: "Watch specifications require a positive caseMm value." });
    }
    for (const key of ["strap", "movement", "waterResistance"]) {
      if (typeof attributes[key] !== "string" || !attributes[key].trim()) {
        ctx.addIssue({ code: "custom", path: ["attributes"], message: `Watch specifications require ${key}.` });
      }
    }
  } else {
    for (const key of ["size", "family"]) {
      if (typeof attributes[key] !== "string" || !attributes[key].trim()) {
        ctx.addIssue({ code: "custom", path: ["attributes"], message: `Fragrance specifications require ${key}.` });
      }
    }
    if (!attributes.notes || !["top", "heart", "base"].every((key) => Array.isArray(attributes.notes[key]))) {
      ctx.addIssue({ code: "custom", path: ["attributes"], message: "Fragrance notes must contain top, heart and base arrays." });
    }
  }
});

export function parseProductForm(formData) {
  const raw = Object.fromEntries([
    "slug", "name", "brand", "description", "kind", "price", "stock", "tag", "image", "attributes",
  ].map((key) => [key, String(formData.get(key) ?? "")]));
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return { success: false, fieldErrors: parsed.error.flatten().fieldErrors };

  const { attributes, ...data } = parsed.data;
  return { success: true, data: { ...data, attributes: JSON.parse(attributes) } };
}
