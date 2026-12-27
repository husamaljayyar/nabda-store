"use client";
// AR: بحث مباشر. النموذج يعمل بدون JavaScript أيضاً (GET إلى /shop?q=)، والقائمة المنسدلة تحسين فوقه.
//     البيانات (items) تأتي جاهزة من السيرفر بنص بحث صغير الحروف، فلا نحمّل منطق المتجر في المتصفح.
// EN: Live search. The form also works without JavaScript (GET to /shop?q=); the dropdown is an enhancement on top.
//     The data (items) arrives from the server with a lowercase search string, so no store logic ships to the browser.
import { useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { shopHref } from "@/lib/format";

export default function SearchBox({ items }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const input = useRef(null);
  const id = useId();
  const term = q.trim().toLowerCase();

  // AR: useMemo يعيد الحساب فقط عند تغيّر الكلمة. EN: useMemo recomputes only when the term changes.
  const results = useMemo(
    () => (term ? items.filter((i) => term.split(/\s+/).every((w) => i.text.includes(w))) : []),
    [term, items]
  );

  return (
    <div
      ref={box}
      className="relative w-full lg:max-w-[34rem]"
      onBlur={(e) => { if (!box.current.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(event) => {
        // AR: لا نفترض وجود key في كل حدث لوحة مفاتيح (مثل أحداث IME/المتصفح).
        // EN: Do not assume every keyboard event exposes a key (e.g. some IME/browser events).
        if (event?.key === "Escape") { setOpen(false); input.current?.blur(); }
      }}
    >
      <form action="/shop" role="search">
        <label htmlFor={id} className="sr-only">Search products</label>
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          id={id} ref={input} type="search" name="q" value={q} autoComplete="off"
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search watches and fragrances"
          className="field w-full rounded-full py-3 ps-11 pe-4 text-[13px] shadow-[0_1px_10px_rgb(27_29_24/0.035)] placeholder:text-muted/75"
        />
      </form>

      {open && term && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-md border border-line bg-paper shadow-xl" role="status">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-muted">No products match “{q.trim()}”.</p>
          ) : (
            <>
              <ul>
                {results.slice(0, 5).map((r) => (
                  <li key={r.slug}>
                    <Link href={`/products/${r.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2 transition hover:bg-sand/60">
                      <span className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded bg-sand">
                        <Image src={r.image} alt="" fill sizes="48px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-base">{r.name}</span>
                        <span className="block text-xs text-muted">{r.kind}</span>
                      </span>
                      <span className="text-sm">{r.price}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={shopHref({ q: q.trim() })} onClick={() => setOpen(false)} className="block border-t border-line px-4 py-3 text-sm underline-offset-4 hover:underline">
                See all {results.length} {results.length === 1 ? "result" : "results"}
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
