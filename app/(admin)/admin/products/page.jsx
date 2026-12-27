import Link from "next/link";
import Image from "next/image";
import { getProducts } from "@/server/queries/products";
import { formatPrice, kindLabel, tagLabel } from "@/lib/format";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import { requirePermissionPage } from "@/server/services/admin-access";
import { hasPermission } from "@/lib/rbac";

export const metadata = { title: "Products" };

export default async function AdminProducts() {
  const user = await requirePermissionPage("products.view");
  const products = await getProducts();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs uppercase tracking-[.18em] text-muted">Catalog</p><h1 className="mt-2 font-display text-4xl">Products</h1><p className="mt-1 text-sm text-muted">{products.length} products</p></div>
        {hasPermission(user.role, "products.manage", user.canManageProducts) && <Link href="/admin/products/new" className="btn btn-dark">Add product</Link>}
      </div>
      <div className="mt-6 overflow-x-auto rounded-md border border-line bg-white">
        <table className="w-full min-w-[760px] text-start text-sm">
          <thead className="border-b border-line text-muted"><tr>{["Product", "Type", "Price (USD)", "Stock", "Tag", "Actions"].map((label) => <th key={label} className="px-4 py-3 text-start font-medium">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-3"><div className="flex items-center gap-3"><span className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded bg-sand"><Image src={product.image} alt="" fill sizes="48px" className="object-cover" /></span><span><strong className="block font-medium">{product.name}</strong><span className="text-xs text-muted">{product.slug}</span></span></div></td>
                <td className="px-4 py-3">{kindLabel[product.kind]}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(product.price)}</td>
                <td className="px-4 py-3"><span className={product.stock <= 5 ? "text-pulse" : ""}>{product.stock}</span></td>
                <td className="px-4 py-3">{product.tag ? tagLabel[product.tag] : "—"}</td>
                <td className="px-4 py-3"><div className="flex items-center gap-3">{hasPermission(user.role, "products.manage", user.canManageProducts) && <Link href={`/admin/products/${product.id}/edit`} className="text-xs underline underline-offset-4">Edit</Link>}{hasPermission(user.role, "products.delete") && <DeleteProductButton productId={product.id}/>}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
