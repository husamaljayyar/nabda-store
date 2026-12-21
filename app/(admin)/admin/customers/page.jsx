import { getAdminCustomers } from "@/server/queries/admin";
import { formatDate } from "@/lib/format";
import RoleSelect from "@/components/admin/RoleSelect";
import ProductAccessControl from "@/components/admin/ProductAccessControl";
import { requirePermissionPage } from "@/server/services/admin-access";
import { hasPermission, getRoleLabel, ROLE_DESCRIPTIONS, ROLE_LABELS, ROLE_OVERVIEW_ORDER, DELEGATABLE_PRODUCT_ROLES } from "@/lib/rbac";

export const metadata = { title: "Accounts & permissions" };

export default async function AdminCustomersPage() {
  const currentUser = await requirePermissionPage("customers.view");
  const canManageRoles = hasPermission(currentUser.role, "roles.manage", currentUser.canManageProducts);
  const canGrantProductAccess = hasPermission(currentUser.role, "staff.products.grant", currentUser.canManageProducts);
  const canViewTeamAccounts = ["STORE_OWNER", "ADMIN"].includes(currentUser.role);
  const customers = await getAdminCustomers({ customersOnly: !canViewTeamAccounts });

  return (
    <>
      <p className="text-xs uppercase tracking-[.18em] text-muted">Team & customers</p>
      <h1 className="mt-2 font-display text-4xl">Accounts & permissions</h1>
      <p className="mt-2 text-sm text-muted">
        {canManageRoles
          ? "Manage account roles and review access to the product catalog."
          : canGrantProductAccess
            ? "Grant catalog editing to sales managers or sales associates without changing their job role."
            : "View customer records. Role and catalog-access changes are restricted to authorized managers."}
      </p>
      <div className="mt-6 overflow-x-auto rounded-md border border-line bg-white">
        <table className="w-full min-w-[900px] text-start text-sm">
          <thead className="border-b border-line text-muted">
            <tr>{["Account", "Joined", "Orders", "Assigned role", ...(canGrantProductAccess ? ["Catalog editing"] : []), ...(canManageRoles ? ["Change role"] : [])].map((label) => <th key={label} className="px-4 py-3 text-start font-medium">{label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td className="px-4 py-4"><strong className="block font-medium">{customer.name}</strong><span className="text-xs text-muted">{customer.email}</span></td>
                <td className="px-4 py-4">{formatDate(customer.createdAt)}</td>
                <td className="px-4 py-4">{customer._count.orders}</td>
                <td className="px-4 py-4">{getRoleLabel(customer.role)}</td>
                {canGrantProductAccess && <td className="px-4 py-4">
                  {DELEGATABLE_PRODUCT_ROLES.includes(customer.role)
                    ? <ProductAccessControl userId={customer.id} enabled={customer.canManageProducts}/>
                    : ["INVENTORY_MANAGER", "ADMIN", "STORE_OWNER"].includes(customer.role)
                      ? <span className="text-xs text-olive">Included in role</span>
                      : <span className="text-xs text-muted">Assign a sales role first</span>}
                </td>}
                {canManageRoles && <td className="px-4 py-4">{customer.role === "STORE_OWNER" ? <span className="text-xs font-medium text-olive">Protected owner account</span> : <RoleSelect userId={customer.id} role={customer.role}/>}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!customers.length && <p className="p-6 text-sm text-muted">No registered customers yet.</p>}
      </div>
      <p className="mt-3 max-w-3xl text-xs leading-5 text-muted">
        Catalog editing can be granted separately to a sales manager or sales associate. The employee keeps their sales permissions and cannot delete products. Only the store owner can change primary account roles; the store manager can grant or revoke catalog editing.
      </p>

      <section className="mt-9" aria-labelledby="role-guide-heading">
        <p className="text-xs uppercase tracking-[.18em] text-muted">Access model</p>
        <h2 id="role-guide-heading" className="mt-2 font-display text-2xl">Team role guide</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {ROLE_OVERVIEW_ORDER.map((role) => (
            <article key={role} className="rounded-md border border-line bg-white p-4">
              <h3 className="text-sm font-medium text-ink">{ROLE_LABELS[role]}</h3>
              <p className="mt-2 text-xs leading-5 text-muted">{ROLE_DESCRIPTIONS[role]}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
