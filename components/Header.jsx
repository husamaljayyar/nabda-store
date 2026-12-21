// AR: Link من Next يتنقل بين الصفحات دون إعادة تحميل كاملة، ويحمّل الصفحة التالية مسبقاً.
// EN: Next's Link navigates without a full reload and prefetches the next page.
import Image from "next/image";
import Link from "next/link";
import { announcement, nav } from "@/data/site";
import { getProducts, getProductBySlug, searchText } from "@/server/queries/products";
import { formatPrice, kindLabel, linkHref } from "@/lib/format";
import Wordmark from "@/components/Wordmark";
import SearchBox from "@/components/header/SearchBox";
import MobileMenu from "@/components/header/MobileMenu";
import CartLink from "@/components/cart/CartLink";

// AR: Server Component async: يجهّز بيانات البحث وقوائم المنتجات المميزة قبل أن يصل HTML إلى المتصفح.
//     المكوّنان التفاعليان (SearchBox وMobileMenu) فقط هما "use client".
// EN: async Server Component: prepares the search data and featured products before the HTML reaches the browser.
//     Only the two interactive pieces (SearchBox and MobileMenu) are "use client".
export default async function Header() {
  const all = await getProducts();
  const searchItems = all.map((p) => ({ slug: p.slug, name: p.name, image: p.image, price: formatPrice(p.price), kind: kindLabel[p.kind], text: searchText(p) }));

  // AR: نحلّ المنتجات المميزة لكل قائمة كبيرة. EN: Resolve the featured products for each large menu.
  const items = await Promise.all(nav.map(async (item) => ({
    ...item,
    href: linkHref(item),
    featured: item.menu ? (await Promise.all(item.menu.featured.map(getProductBySlug))).filter(Boolean) : [],
  })));

  const mobileItems = items.map((i) => ({
    label: i.label,
    href: i.href,
    children: i.menu ? i.menu.groups.flatMap((g) => g.links).map((l) => ({ label: l.label, href: linkHref(l) })) : [],
  }));

  return (
    <>
    {/* AR: الشريط العلوي خارج <header> فيختفي مع التمرير، بينما يبقى الهيدر نفسه لاصقاً على الشاشات الكبيرة.
        EN: The announcement sits outside <header> so it scrolls away, while the header itself stays sticky on large screens. */}
    <p className="bg-ink px-6 py-2 text-center text-xs text-paper/90">{announcement}</p>
    <header className="relative z-40 bg-paper/95 text-ink backdrop-blur lg:sticky lg:top-0">

      <div className="wrap flex flex-wrap items-center gap-x-4 gap-y-3 py-4 lg:flex-nowrap lg:gap-x-12 lg:py-5">
        <MobileMenu items={mobileItems} />
        <Link href="/" aria-label="Nabda home" className="shrink-0"><Wordmark lineClass="text-pulse" /></Link>
        {/* AR: order-last على الموبايل يضع البحث في سطر مستقل تحت الشعار. EN: order-last on mobile puts search on its own row under the logo. */}
        <div className="order-last w-full lg:order-none lg:flex lg:flex-1 lg:justify-center"><SearchBox items={searchItems} /></div>
        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <Link
            href="/account"
            aria-label="Open your Nabda account"
            title="Your account"
            className="group inline-flex size-11 items-center justify-center rounded-full border border-line bg-white/55 text-ink shadow-[0_1px_2px_rgb(27_29_24/0.04)] transition duration-200 hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-offset-4"
          >
            <svg viewBox="0 0 24 24" className="size-[19px] transition-transform duration-200 group-hover:scale-105" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="3.35" />
              <path d="M5.2 19.4c.8-3.15 3.15-4.8 6.8-4.8s6 1.65 6.8 4.8" />
            </svg>
            <span className="sr-only">Sign in or view your account</span>
          </Link>
          <CartLink />
        </div>
      </div>

      <nav aria-label="Main" className="relative hidden border-y border-line/80 bg-paper/70 lg:block">
        <ul className="wrap flex items-center gap-9 text-[13px] tracking-[0.015em]">
          {items.map((item) => (
            <li key={item.label} className="group">
              <Link href={item.href} className="relative block py-3.5 transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-pulse after:transition-transform after:duration-200 group-hover:text-pulse group-hover:after:scale-x-100 group-focus-within:text-pulse group-focus-within:after:scale-x-100">{item.label}</Link>

              {/* AR: القائمة الكبيرة بـ CSS فقط: تظهر عند المرور أو تركيز لوحة المفاتيح بلا JavaScript. */}
              {/* EN: The large menu is CSS only: it shows on hover or keyboard focus with no JavaScript. */}
              {item.menu && (
                <div className="invisible absolute inset-x-0 top-full border-b border-line bg-paper opacity-0 shadow-xl transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="wrap grid grid-cols-[1fr_1fr_2fr] gap-10 py-8">
                    {item.menu.groups.map((g) => (
                      <div key={g.title}>
                        <p className="text-sm font-medium text-muted">{g.title}</p>
                        <ul className="mt-3 space-y-2">
                          {g.links.map((l) => (
                            <li key={l.label}><Link href={linkHref(l)} className="font-display text-xl transition hover:text-pulse">{l.label}</Link></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <ul className="grid grid-cols-2 gap-4">
                      {item.featured.map((p) => (
                        <li key={p.slug}>
                          <Link href={`/products/${p.slug}`} className="flex items-center gap-4 rounded-md bg-sand/50 p-3 transition hover:bg-sand">
                            <span className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded bg-sand">
                              <Image src={p.image} alt="" fill sizes="80px" className="object-cover" />
                            </span>
                            <span>
                              <span className="block font-display text-lg leading-tight">{p.name}</span>
                              <span className="mt-1 block text-sm text-muted">{formatPrice(p.price)}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
    </>
  );
}
