import ProductForm from "@/components/admin/ProductForm";
import { requirePermissionPage } from "@/server/services/admin-access";
export const metadata = { title: "Add product" };
export default async function NewProductPage() {
  const user = await requirePermissionPage("products.manage");
  return <><p className="text-xs uppercase tracking-[.18em] text-muted">Catalog / New</p><h1 className="mt-2 mb-6 font-display text-4xl">Add product</h1><ProductForm uploadUserId={user.id} /></>;
}
