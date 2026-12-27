"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminNav } from "@/data/admin";
import { hasPermission } from "@/lib/rbac";

// AR: روابط اللوحة مع إبراز الصفحة الحالية. usePathname يجعله مكوّن عميل. "/admin" يطابق نفسه فقط.
// EN: The admin links with the current page highlighted. usePathname makes it a client component. "/admin" matches only itself.
export default function AdminNav({ role, canManageProducts = false }) {
  const pathname = usePathname();
  const visibleLinks = adminNav.filter((item) => hasPermission(role, item.permission, canManageProducts));
  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-1 lg:flex-col lg:flex-nowrap">
      {visibleLinks.map((l) => {
        const active = l.href === "/admin" ? pathname === l.href : pathname.startsWith(l.href);
        return <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}
          className={`inline-flex min-h-11 shrink-0 items-center rounded-md px-3 py-2 text-sm transition ${active ? "bg-paper/10 text-paper" : "text-paper/75 hover:text-paper"}`}>{l.label}</Link>;
      })}
    </nav>
  );
}
