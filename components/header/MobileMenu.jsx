"use client";
// AR: قائمة الموبايل: زر يفتح لوحة بكل الأقسام وروابطها الفرعية. useState للفتح، وEscape يغلقها.
//     items تصل من السيرفر جاهزة (label وhref وchildren) فلا يعرف هذا المكوّن شيئاً عن المنتجات.
// EN: Mobile menu: a button opens a panel with every section and its sub-links. useState tracks open/closed; Escape closes it.
//     items arrive from the server ready-made (label, href, children), so this component knows nothing about products.
import { useEffect, useState } from "react";
import Link from "next/link";

export default function MobileMenu({ items }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}
        className="-ms-2 grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-sand/60 focus-visible:outline-offset-2">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      </button>

      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full z-50 max-h-[75vh] overflow-y-auto border-y border-line bg-paper shadow-xl">
          <ul className="wrap divide-y divide-line py-2">
            {items.map((item) => (
              <li key={item.label} className="py-4">
                <Link href={item.href} onClick={() => setOpen(false)} className="font-display text-2xl">{item.label}</Link>
                {item.children.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center rounded-full border border-line px-3 py-2 text-sm text-muted transition hover:border-ink hover:text-ink">{c.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
