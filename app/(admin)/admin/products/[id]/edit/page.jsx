import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getAdminProduct } from "@/server/queries/admin";
import { requirePermissionPage } from "@/server/services/admin-access";
export const metadata = { title: "Edit product" };
export default async function EditProductPage({ params }) {
  const user = await requirePermissionPage("products.manage");
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isSafeInteger(productId) || productId < 1) notFound();
  const product = await getAdminProduct(productId);
  if (!product) notFound();
  return <><p className="text-xs uppercase tracking-[.18em] text-muted">Catalog / Edit</p><h1 className="mt-2 mb-6 font-display text-4xl">Edit {product.name}</h1><ProductForm product={product} uploadUserId={user.id} /></>;
}
