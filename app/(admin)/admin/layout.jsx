import Link from "next/link";
import Wordmark from "@/components/Wordmark";
import AdminNav from "@/components/admin/AdminNav";
import { requirePermissionPage } from "@/server/services/admin-access";
import { getRoleLabel } from "@/lib/rbac";
import { signOut } from "@/server/actions/auth";

// AR: كل صفحات /admin تمر بهذا التخطيط، لذلك نتحقق من الجلسة والدور على الخادم قبل عرض أي بيانات.
// EN: Every /admin route passes through this layout, so the session and role are checked on the server before data is rendered.
export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Admin", template: "%s | Nabda Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }) {
  const admin = await requirePermissionPage("dashboard.view");

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[14rem_1fr]">
      <aside className="flex min-w-0 flex-col gap-4 bg-ink p-4 text-paper sm:p-5 lg:sticky lg:top-0 lg:h-screen lg:items-stretch lg:justify-start lg:p-6">
        <div>
          <Link href="/admin" aria-label="Nabda admin"><Wordmark className="items-start" /></Link>
          <p className="mt-2 text-xs text-paper/50">Store management</p>
        </div>
        <AdminNav role={admin.role} canManageProducts={admin.canManageProducts} />
        <div className="mt-0 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-paper/15 pt-3 lg:mt-auto lg:block lg:space-y-3 lg:pt-4">
          <p className="hidden text-xs text-paper/65 lg:block">Signed in as</p>
          <p className="max-w-full break-all text-sm lg:text-sm">{admin.name}</p>
          <p className="text-xs text-paper/70 lg:text-paper/60">{getRoleLabel(admin.role)}</p>
          <form action={signOut}>
            <button className="inline-flex min-h-11 items-center text-sm text-paper/80 underline underline-offset-4 hover:text-paper" type="submit">Sign out</button>
          </form>
          <Link href="/" className="inline-flex min-h-11 items-center text-sm text-paper/75 transition hover:text-paper lg:block">← View store</Link>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-5 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}
