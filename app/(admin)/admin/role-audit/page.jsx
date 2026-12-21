import { requirePermissionPage } from "@/server/services/admin-access";
import { getRoleAuditLogs, getProductAccessAuditLogs } from "@/server/queries/admin";
import { getRoleLabel } from "@/lib/rbac";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Access audit" };

// AR: سجل تدقيق للمالك فقط؛ يساعد على تتبع من غيّر صلاحيات كل حساب ومتى.
// EN: Owner-only audit history showing who changed an account role and when.
export default async function RoleAuditPage() {
  await requirePermissionPage("roles.manage");
  const [entries, productAccessEntries] = await Promise.all([getRoleAuditLogs(), getProductAccessAuditLogs()]);

  return (
    <>
      <p className="text-xs uppercase tracking-[.18em] text-muted">Security / Access</p>
      <h1 className="mt-2 font-display text-4xl">Access audit log</h1>
      <p className="mt-2 text-sm text-muted">A history of staff and customer role changes. Only the store owner can access this page.</p>
      <h2 className="mt-8 font-display text-2xl">Role changes</h2>
      <div className="mt-4 overflow-x-auto rounded-md border border-line bg-white">
        <table className="w-full min-w-[820px] text-start text-sm">
          <thead className="border-b border-line text-muted"><tr>{["Date", "Changed by", "Account", "Previous role", "New role"].map((label) => <th key={label} className="px-4 py-3 text-start font-medium">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className="px-4 py-3">{formatDate(entry.createdAt)}</td>
                <td className="px-4 py-3"><strong className="block font-medium">{entry.actor.name}</strong><span className="text-xs text-muted">{entry.actor.email}</span></td>
                <td className="px-4 py-3"><strong className="block font-medium">{entry.target.name}</strong><span className="text-xs text-muted">{entry.target.email}</span></td>
                <td className="px-4 py-3">{getRoleLabel(entry.previousRole)}</td>
                <td className="px-4 py-3 font-medium">{getRoleLabel(entry.newRole)}</td>
              </tr>
            ))}
            {!entries.length && <tr><td colSpan={5} className="p-6 text-sm text-muted">No role changes have been recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 font-display text-2xl">Product-access delegation</h2>
      <p className="mt-2 text-sm text-muted">Grants and revocations made for sales staff, including the manager who performed the change.</p>
      <div className="mt-4 overflow-x-auto rounded-md border border-line bg-white">
        <table className="w-full min-w-[820px] text-start text-sm">
          <thead className="border-b border-line text-muted"><tr>{["Date", "Changed by", "Employee", "Previous", "New access"].map((label) => <th key={label} className="px-4 py-3 text-start font-medium">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {productAccessEntries.map((entry) => (
              <tr key={entry.id}>
                <td className="px-4 py-3">{formatDate(entry.createdAt)}</td>
                <td className="px-4 py-3"><strong className="block font-medium">{entry.actor.name}</strong><span className="text-xs text-muted">{entry.actor.email}</span></td>
                <td className="px-4 py-3"><strong className="block font-medium">{entry.target.name}</strong><span className="text-xs text-muted">{entry.target.email}</span></td>
                <td className="px-4 py-3">{entry.previousValue ? "Allowed" : "Not allowed"}</td>
                <td className="px-4 py-3 font-medium">{entry.newValue ? "Allowed" : "Not allowed"}</td>
              </tr>
            ))}
            {!productAccessEntries.length && <tr><td colSpan={5} className="p-6 text-sm text-muted">No product-access changes have been recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
